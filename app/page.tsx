"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { CalendarDays, Cpu, Gauge, Loader2, Plus, Target, TrendingDown, TrendingUp, Zap } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/hooks/use-auth"
import apiClient from "@/lib/api"
import { cn } from "@/lib/utils"
import type { Goal, Reading } from "@/types"

// What the devices API actually returns (the shared Device type describes more).
type DeviceSummary = { id: string; name: string; type: string; location?: string | null; status: string }

const DAY_MS = 24 * 60 * 60 * 1000

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

function sumBetween(readings: Reading[], from: Date, to: Date) {
  return readings.reduce((sum, r) => {
    const t = new Date(r.timestamp)
    return t >= from && t < to ? sum + r.value : sum
  }, 0)
}

// Percentage change, or null when there is nothing to compare against.
function change(current: number, previous: number) {
  return previous > 0 ? ((current - previous) / previous) * 100 : null
}

function formatKwh(value: number) {
  return `${value.toLocaleString(undefined, { maximumFractionDigits: value >= 100 ? 0 : 1 })} kWh`
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

const tooltipStyle = {
  backgroundColor: "hsl(var(--popover))",
  color: "hsl(var(--popover-foreground))",
  border: "1px solid hsl(var(--border))",
  borderRadius: "8px",
  fontSize: 12,
}

export default function Dashboard() {
  const { user } = useAuth()
  const [readings, setReadings] = useState<Reading[]>([])
  const [devices, setDevices] = useState<DeviceSummary[]>([])
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [range, setRange] = useState<"7" | "30">("30")

  // One "now" per load, so every number on the page agrees.
  const [now, setNow] = useState(() => new Date())
  const today = startOfDay(now)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

  const load = useCallback(async () => {
    setLoading(true)
    const current = new Date()
    const day = startOfDay(current)
    // Enough history for the 30-day chart, both weeks and month to date.
    const from = new Date(
      Math.min(addDays(day, -34).getTime(), new Date(current.getFullYear(), current.getMonth(), 1).getTime()),
    )
    try {
      const [r, d, g] = await Promise.all([
        apiClient.getReadings(from.toISOString()),
        apiClient.getDevices() as unknown as Promise<DeviceSummary[]>,
        apiClient.getGoals(),
      ])
      setReadings(r)
      setDevices(d)
      setGoals(g)
      setNow(current)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load your data")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const stats = useMemo(() => {
    const tomorrow = addDays(today, 1)
    const todayKwh = sumBetween(readings, today, tomorrow)
    const yesterdayKwh = sumBetween(readings, addDays(today, -1), today)
    const weekKwh = sumBetween(readings, addDays(today, -6), tomorrow)
    const prevWeekKwh = sumBetween(readings, addDays(today, -13), addDays(today, -6))
    const monthKwh = sumBetween(readings, monthStart, tomorrow)
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
    const projectedKwh = (monthKwh / now.getDate()) * daysInMonth
    return { todayKwh, yesterdayKwh, weekKwh, prevWeekKwh, monthKwh, projectedKwh }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readings, now])

  const chartData = useMemo(() => {
    const totals = new Map<string, number>()
    for (const r of readings) {
      const key = dayKey(new Date(r.timestamp))
      totals.set(key, (totals.get(key) || 0) + r.value)
    }
    const days = Number(range)
    return Array.from({ length: days }, (_, i) => {
      const date = addDays(today, i - days + 1)
      return {
        label: date.toLocaleDateString(undefined, days === 7 ? { weekday: "short" } : { month: "short", day: "numeric" }),
        full: date.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" }),
        kwh: Math.round((totals.get(dayKey(date)) || 0) * 10) / 10,
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readings, range, now])

  const activeGoal = goals.find((g) => new Date(g.startDate) <= now && now <= new Date(g.endDate))
  const onlineDevices = devices.filter((d) => d.status === "online").length
  const firstName = user?.name?.split(" ")[0]

  if (loading && !readings.length && !error) {
    return (
      <div className="flex h-64 items-center justify-center" role="status">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <span className="sr-only">Loading your dashboard</span>
      </div>
    )
  }

  const nothingYet = !readings.length && !devices.length && !goals.length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {greeting()}
            {firstName ? `, ${firstName}` : ""}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/readings">
            <Plus className="mr-1.5 h-4 w-4" />
            Add reading
          </Link>
        </Button>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">
          <span className="text-destructive">{error}</span>
          <Button variant="outline" size="sm" onClick={load}>
            Try again
          </Button>
        </div>
      )}

      {nothingYet && !error ? (
        <GetStarted />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            <StatCard
              title="Today"
              icon={Zap}
              value={formatKwh(stats.todayKwh)}
              trend={change(stats.todayKwh, stats.yesterdayKwh)}
              trendLabel="vs yesterday"
            />
            <StatCard
              title="Last 7 days"
              icon={CalendarDays}
              value={formatKwh(stats.weekKwh)}
              trend={change(stats.weekKwh, stats.prevWeekKwh)}
              trendLabel="vs the 7 days before"
            />
            <StatCard
              title="This month"
              icon={Gauge}
              value={formatKwh(stats.monthKwh)}
              note={stats.monthKwh > 0 ? `On pace for ${formatKwh(stats.projectedKwh)}` : "No readings this month"}
            />
            <StatCard
              title="Devices online"
              icon={Cpu}
              value={devices.length ? `${onlineDevices} of ${devices.length}` : "None"}
              note={devices.length ? `${devices.length - onlineDevices} offline` : "Add your first device"}
              href="/devices"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div>
                  <CardTitle>Daily usage</CardTitle>
                  <CardDescription className="mt-1">Total kWh from your readings each day</CardDescription>
                </div>
                <Tabs value={range} onValueChange={(v) => setRange(v as "7" | "30")}>
                  <TabsList className="h-8">
                    <TabsTrigger value="7" className="px-2.5 text-xs">
                      7 days
                    </TabsTrigger>
                    <TabsTrigger value="30" className="px-2.5 text-xs">
                      30 days
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardHeader>
              <CardContent>
                {chartData.some((d) => d.kwh > 0) ? (
                  <div className="h-[260px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ left: -16, right: 4 }}>
                        <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
                        <XAxis
                          dataKey="label"
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          interval="preserveStartEnd"
                          minTickGap={20}
                        />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip
                          cursor={{ fill: "hsl(var(--muted))", opacity: 0.4 }}
                          contentStyle={tooltipStyle}
                          labelFormatter={(_, payload) => payload?.[0]?.payload?.full ?? ""}
                          formatter={(value: number) => [`${value} kWh`, "Usage"]}
                        />
                        <Bar dataKey="kwh" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} maxBarSize={36} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">
                    No readings in the last {range} days.
                  </p>
                )}
              </CardContent>
            </Card>

            <GoalCard goal={activeGoal} now={now} />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle>Recent readings</CardTitle>
                <Button asChild variant="ghost" size="sm" className="h-8 text-muted-foreground">
                  <Link href="/readings">View all</Link>
                </Button>
              </CardHeader>
              <CardContent>
                {readings.length ? (
                  <ul className="divide-y divide-border">
                    {readings.slice(0, 5).map((r) => (
                      <li key={r.id} className="flex items-center justify-between py-2.5 text-sm">
                        <span className="text-muted-foreground">
                          {new Date(r.timestamp).toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </span>
                        <span className="font-medium tabular-nums">{formatKwh(r.value)}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="py-6 text-center text-sm text-muted-foreground">No readings in the last month.</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle>Devices</CardTitle>
                <Button asChild variant="ghost" size="sm" className="h-8 text-muted-foreground">
                  <Link href="/devices">Manage</Link>
                </Button>
              </CardHeader>
              <CardContent>
                {devices.length ? (
                  <ul className="divide-y divide-border">
                    {devices.slice(0, 5).map((d) => (
                      <li key={d.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                        <div className="min-w-0">
                          <p className="truncate font-medium">{d.name}</p>
                          <p className="truncate text-xs capitalize text-muted-foreground">
                            {[d.type, d.location].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                        <span className="flex shrink-0 items-center gap-1.5 text-xs capitalize text-muted-foreground">
                          <span
                            className={cn(
                              "h-2 w-2 rounded-full",
                              d.status === "online"
                                ? "bg-success"
                                : d.status === "maintenance"
                                  ? "bg-warning"
                                  : "bg-muted-foreground/50",
                            )}
                          />
                          {d.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="py-6 text-center text-sm text-muted-foreground">No devices yet.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

function StatCard({
  title,
  icon: Icon,
  value,
  trend,
  trendLabel,
  note,
  href,
}: {
  title: string
  icon: React.ComponentType<{ className?: string }>
  value: string
  trend?: number | null
  trendLabel?: string
  note?: string
  href?: string
}) {
  const body = (
    <Card className={cn("h-full", href && "transition-colors hover:border-primary/40")}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-xl font-semibold tabular-nums sm:text-2xl">{value}</div>
        <p className="mt-2 flex items-center text-xs text-muted-foreground">
          {trend !== undefined ? (
            trend === null ? (
              "Nothing to compare yet"
            ) : (
              <>
                {trend <= 0 ? (
                  <TrendingDown className="mr-1 h-3 w-3 text-success" />
                ) : (
                  <TrendingUp className="mr-1 h-3 w-3" />
                )}
                <span className={cn("tabular-nums", trend <= 0 && "text-success")}>
                  {trend > 0 ? "+" : ""}
                  {trend.toFixed(0)}%
                </span>
                <span className="ml-1 hidden truncate xl:inline">{trendLabel}</span>
              </>
            )
          ) : (
            note
          )}
        </p>
      </CardContent>
    </Card>
  )
  return href ? <Link href={href}>{body}</Link> : body
}

function GoalCard({ goal, now }: { goal?: Goal; now: Date }) {
  if (!goal) {
    return (
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>Goal</CardTitle>
          <CardDescription className="mt-1">Set a kWh limit for a period and track it here.</CardDescription>
        </CardHeader>
        <CardContent className="mt-auto">
          <Button asChild variant="outline" className="w-full">
            <Link href="/goals">
              <Target className="mr-1.5 h-4 w-4" />
              Set a goal
            </Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  const start = new Date(goal.startDate).getTime()
  const end = new Date(goal.endDate).getTime()
  const elapsed = Math.min(1, Math.max(0, (now.getTime() - start) / (end - start)))
  const usedShare = goal.usedKwh / goal.targetKwh
  const daysLeft = Math.max(0, Math.ceil((end - now.getTime()) / DAY_MS))
  const status = usedShare > 1 ? "over" : usedShare > elapsed + 0.05 ? "ahead" : "on-track"

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle>Current goal</CardTitle>
          <CardDescription className="mt-1">
            {new Date(goal.startDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })} –{" "}
            {new Date(goal.endDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
          </CardDescription>
        </div>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-xs font-medium",
            status === "on-track" && "bg-success/15 text-success",
            status === "ahead" && "bg-warning/15 text-warning",
            status === "over" && "bg-destructive/15 text-destructive",
          )}
        >
          {status === "on-track" ? "On track" : status === "ahead" ? "Using fast" : "Over limit"}
        </span>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="text-2xl font-semibold tabular-nums">{formatKwh(goal.usedKwh)}</div>
          <p className="text-sm text-muted-foreground">of {formatKwh(goal.targetKwh)} limit</p>
        </div>
        <div className="space-y-1.5">
          <Progress value={Math.min(100, usedShare * 100)} className="h-2" />
          <div className="flex flex-wrap justify-between gap-x-3 text-xs text-muted-foreground">
            <span className="tabular-nums">{Math.round(usedShare * 100)}% used</span>
            <span className="tabular-nums">{Math.round(elapsed * 100)}% of time passed</span>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          {daysLeft} {daysLeft === 1 ? "day" : "days"} left ·{" "}
          <span className="tabular-nums">{formatKwh(Math.max(0, goal.targetKwh - goal.usedKwh))}</span> remaining
        </p>
      </CardContent>
    </Card>
  )
}

function GetStarted() {
  const steps = [
    { href: "/readings", icon: Gauge, title: "Add a meter reading", text: "Log the kWh you used. Charts and totals build from these." },
    { href: "/devices", icon: Cpu, title: "Add your devices", text: "List what's plugged in so you can see what's online." },
    { href: "/goals", icon: Target, title: "Set a goal", text: "Pick a kWh limit for a period and track your progress." },
  ]
  return (
    <Card>
      <CardHeader>
        <CardTitle>Get started</CardTitle>
        <CardDescription className="mt-1">Your dashboard fills in as you add data.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-3">
        {steps.map(({ href, icon: Icon, title, text }) => (
          <Link
            key={href}
            href={href}
            className="rounded-lg border border-border p-4 transition-colors hover:border-primary/40 hover:bg-muted/30"
          >
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-secondary">
              <Icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">{title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
          </Link>
        ))}
      </CardContent>
    </Card>
  )
}
