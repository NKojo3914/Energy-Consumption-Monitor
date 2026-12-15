"use client"

import { useCallback, useEffect, useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Target, Trash2 } from "lucide-react"
import apiClient from "@/lib/api"
import type { Goal } from "@/types"

function toDateInput(date: Date) {
  return date.toISOString().slice(0, 10)
}

function goalStatus(goal: Goal) {
  const now = new Date()
  const pct = goal.targetKwh > 0 ? (goal.usedKwh / goal.targetKwh) * 100 : 0
  if (pct > 100) return { label: "Over budget", className: "bg-red-500/20 text-red-300 border-red-500/40" }
  if (new Date(goal.endDate) < now) return { label: "Met", className: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" }
  if (new Date(goal.startDate) > now) return { label: "Upcoming", className: "bg-slate-500/20 text-slate-300 border-slate-500/40" }
  if (pct > 80) return { label: "Close to limit", className: "bg-amber-500/20 text-amber-300 border-amber-500/40" }
  return { label: "On track", className: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40" }
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const today = new Date()
  const [targetKwh, setTargetKwh] = useState("")
  const [startDate, setStartDate] = useState(toDateInput(today))
  const [endDate, setEndDate] = useState(toDateInput(new Date(today.getTime() + 30 * 86400000)))

  const loadGoals = useCallback(async () => {
    try {
      setGoals(await apiClient.getGoals())
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadGoals()
  }, [loadGoals])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      // End date is inclusive: count readings up to the end of that day.
      await apiClient.createGoal({
        targetKwh: Number(targetKwh),
        startDate: new Date(`${startDate}T00:00:00`).toISOString(),
        endDate: new Date(`${endDate}T23:59:59`).toISOString(),
      })
      setTargetKwh("")
      await loadGoals()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiClient.deleteGoal(id)
      setGoals((prev) => prev.filter((g) => g.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
      <Sidebar />
      <div className="lg:pl-80">
        <Header />
        <main className="p-6 space-y-8">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Energy Goals
            </h1>
            <p className="text-slate-400 mt-1">Set a kWh budget for a period and track how much you&apos;ve used</p>
          </div>

          {error && <p className="text-red-400">{error}</p>}

          <Card className="glass-card">
            <CardHeader>
              <CardTitle>New goal</CardTitle>
              <CardDescription>Usage is the total of your readings between the two dates.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-4 sm:items-end">
                <div className="space-y-2">
                  <Label htmlFor="targetKwh">Target (kWh)</Label>
                  <Input
                    id="targetKwh"
                    type="number"
                    min="0.1"
                    step="0.1"
                    required
                    value={targetKwh}
                    onChange={(e) => setTargetKwh(e.target.value)}
                    placeholder="e.g. 300"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start</Label>
                  <Input id="startDate" type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End</Label>
                  <Input id="endDate" type="date" required min={startDate} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Add goal"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {loading ? (
            <p className="text-slate-400">Loading goals...</p>
          ) : goals.length === 0 ? (
            <p className="text-slate-400">No goals yet. Add one above.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {goals.map((goal) => {
                const pct = goal.targetKwh > 0 ? (goal.usedKwh / goal.targetKwh) * 100 : 0
                const status = goalStatus(goal)
                return (
                  <Card key={goal.id} className="glass-card">
                    <CardHeader className="flex flex-row items-start justify-between space-y-0">
                      <div className="flex items-center gap-3">
                        <Target className="h-6 w-6 text-cyan-400" />
                        <div>
                          <CardTitle className="text-base">{goal.targetKwh} kWh budget</CardTitle>
                          <CardDescription className="text-xs">
                            {new Date(goal.startDate).toLocaleDateString()} – {new Date(goal.endDate).toLocaleDateString()}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={status.className}>
                          {status.label}
                        </Badge>
                        <Button variant="ghost" size="icon" aria-label="Delete goal" onClick={() => handleDelete(goal.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <Progress value={Math.min(pct, 100)} />
                      <p className="text-sm text-slate-400">
                        {goal.usedKwh.toFixed(1)} of {goal.targetKwh} kWh used ({pct.toFixed(0)}%)
                      </p>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
