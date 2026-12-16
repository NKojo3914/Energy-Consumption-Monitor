"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Home, Zap, Battery, Sun } from "lucide-react"

interface EnergyFlow {
  grid: number
  solar: number
  battery: number
  consumption: number
  batteryLevel: number
}

export function EnergyFlow() {
  const [flow, setFlow] = useState<EnergyFlow>({
    grid: 4.2,
    solar: 2.8,
    battery: -0.6,
    consumption: 6.4,
    batteryLevel: 78,
  })

  useEffect(() => {
    const interval = setInterval(() => {
      setFlow((prev) => ({
        grid: Math.max(0, prev.grid + (Math.random() - 0.5) * 0.5),
        solar: Math.max(0, prev.solar + (Math.random() - 0.5) * 0.3),
        battery: prev.battery + (Math.random() - 0.5) * 0.2,
        consumption: Math.max(0, prev.consumption + (Math.random() - 0.5) * 0.3),
        batteryLevel: Math.max(0, Math.min(100, prev.batteryLevel + (Math.random() - 0.5) * 2)),
      }))
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  // Discharging battery (negative) supplies the home; charging draws from it.
  const batterySupply = Math.max(0, -flow.battery)
  const supplied = flow.solar + flow.grid + batterySupply || 1
  const sources = [
    { name: "Solar", icon: Sun, kw: flow.solar, bar: "bg-chart-3" },
    { name: "Grid", icon: Zap, kw: flow.grid, bar: "bg-chart-2" },
    { name: "Battery", icon: Battery, kw: batterySupply, bar: "bg-primary", note: `${flow.batteryLevel.toFixed(0)}% charged` },
  ]
  const selfSufficient = flow.solar + batterySupply >= flow.grid

  return (
    <Card className="glass-card h-full">
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
        <div className="min-w-0">
          <CardTitle className="flex items-center gap-2">
            <Home className="h-4 w-4 text-muted-foreground" />
            Energy sources
          </CardTitle>
          <CardDescription className="mt-1">Where your power is coming from</CardDescription>
        </div>
        <Badge variant="outline" className="shrink-0 font-normal">
          {selfSufficient ? "Mostly self-supplied" : "Grid dependent"}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <div className="text-3xl font-semibold tabular-nums">{flow.consumption.toFixed(1)} kW</div>
          <p className="text-xs text-muted-foreground">Home consumption right now</p>
        </div>

        {/* Share of supply, one stacked bar */}
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-secondary" aria-hidden="true">
          {sources.map((src) => (
            <div key={src.name} className={src.bar} style={{ width: `${(src.kw / supplied) * 100}%`, transition: "width 600ms ease-out" }} />
          ))}
        </div>

        <ul className="space-y-3 text-sm">
          {sources.map((src) => (
            <li key={src.name} className="flex items-center gap-3">
              <span className={`h-2 w-2 shrink-0 rounded-full ${src.bar}`} />
              <src.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="flex-1">
                {src.name}
                {src.note && <span className="ml-2 text-xs text-muted-foreground">{src.note}</span>}
              </span>
              <span className="font-medium tabular-nums">{src.kw.toFixed(1)} kW</span>
              <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">
                {Math.round((src.kw / supplied) * 100)}%
              </span>
            </li>
          ))}
        </ul>

        {flow.battery > 0 && (
          <p className="text-xs text-muted-foreground">Battery is charging at {flow.battery.toFixed(1)} kW.</p>
        )}
      </CardContent>
    </Card>
  )
}
