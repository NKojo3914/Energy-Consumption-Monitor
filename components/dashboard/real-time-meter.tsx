"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Zap, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react"

interface MeterData {
  current: number
  voltage: number
  frequency: number
  powerFactor: number
  temperature: number
}

export function RealTimeMeter() {
  const [data, setData] = useState<MeterData>({
    current: 6.4,
    voltage: 240.2,
    frequency: 60.0,
    powerFactor: 0.95,
    temperature: 68,
  })

  const [trend, setTrend] = useState<"up" | "down" | "stable">("stable")

  useEffect(() => {
    const interval = setInterval(() => {
      setData((prev) => {
        const newCurrent = prev.current + (Math.random() - 0.5) * 0.3
        const newVoltage = 240 + (Math.random() - 0.5) * 2
        const newFrequency = 60 + (Math.random() - 0.5) * 0.1
        const newPowerFactor = 0.95 + (Math.random() - 0.5) * 0.05
        const newTemperature = 68 + (Math.random() - 0.5) * 4

        // Determine trend
        if (newCurrent > prev.current + 0.1) setTrend("up")
        else if (newCurrent < prev.current - 0.1) setTrend("down")
        else setTrend("stable")

        return {
          current: Math.max(0, newCurrent),
          voltage: Math.max(220, Math.min(250, newVoltage)),
          frequency: Math.max(59.5, Math.min(60.5, newFrequency)),
          powerFactor: Math.max(0.8, Math.min(1.0, newPowerFactor)),
          temperature: Math.max(60, Math.min(80, newTemperature)),
        }
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const getTrendIcon = () => {
    switch (trend) {
      case "up":
        return <TrendingUp className="w-4 h-4 text-destructive" />
      case "down":
        return <TrendingDown className="w-4 h-4 text-success" />
      default:
        return <div className="w-4 h-4" />
    }
  }

  const getStatusColor = (value: number, min: number, max: number) => {
    if (value < min || value > max) return "destructive"
    if (value < min * 1.1 || value > max * 0.9) return "secondary"
    return "default"
  }

  const MAX_KW = 10
  const pct = Math.min(1, data.current / MAX_KW)
  // 270° gauge arc: r=52, circumference ≈ 326.7, visible track = 75%.
  const C = 2 * Math.PI * 52
  const track = C * 0.75
  const params = [
    { label: "Voltage", value: `${data.voltage.toFixed(1)} V`, ok: data.voltage >= 220 && data.voltage <= 250 },
    { label: "Frequency", value: `${data.frequency.toFixed(2)} Hz`, ok: data.frequency >= 59.5 && data.frequency <= 60.5 },
    { label: "Power factor", value: data.powerFactor.toFixed(2), ok: data.powerFactor >= 0.9 },
    { label: "Temperature", value: `${data.temperature.toFixed(0)}°F`, ok: data.temperature <= 75 },
  ]

  return (
    <Card className="glass-card h-full">
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
        <div className="min-w-0">
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-muted-foreground" />
            Live meter
          </CardTitle>
          <CardDescription className="mt-1">Real-time electrical parameters</CardDescription>
        </div>
        <Badge variant="outline" className="shrink-0 gap-1 font-normal">
          {getTrendIcon()}
          {trend === "up" ? "Rising" : trend === "down" ? "Falling" : "Stable"}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex justify-center">
          <div className="relative h-36 w-36">
            <svg viewBox="0 0 120 120" className="h-full w-full rotate-[135deg]" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="none" strokeWidth="8" strokeLinecap="round"
                className="stroke-secondary" strokeDasharray={`${track} ${C}`} />
              <circle cx="60" cy="60" r="52" fill="none" strokeWidth="8" strokeLinecap="round"
                className={data.current > 8 ? "stroke-destructive" : "stroke-primary"}
                strokeDasharray={`${track * pct} ${C}`}
                style={{ transition: "stroke-dasharray 600ms ease-out" }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-semibold tabular-nums">{data.current.toFixed(1)}</span>
              <span className="text-xs text-muted-foreground">kW of {MAX_KW}</span>
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
          {params.map((p) => (
            <div key={p.label} className="flex items-center justify-between gap-2">
              <dt className="text-muted-foreground">{p.label}</dt>
              <dd className={p.ok ? "font-medium tabular-nums" : "font-medium tabular-nums text-destructive"}>{p.value}</dd>
            </div>
          ))}
        </dl>

        {(data.current > 8 || data.temperature > 75) && (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/25 bg-destructive/10 p-3">
            <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" />
            <span className="text-sm text-destructive">
              {data.current > 8 && "High power consumption detected. "}
              {data.temperature > 75 && "Equipment temperature elevated."}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
