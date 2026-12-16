"use client"

import { useCallback, useEffect, useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Trash2 } from "lucide-react"
import apiClient from "@/lib/api"
import type { Reading } from "@/types"

// Value for a datetime-local input, in the user's local time.
function toLocalInput(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 16)
}

export default function ReadingsPage() {
  const [readings, setReadings] = useState<Reading[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [value, setValue] = useState("")
  const [timestamp, setTimestamp] = useState(toLocalInput(new Date()))

  const loadReadings = useCallback(async () => {
    try {
      setReadings(await apiClient.getReadings())
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadReadings()
  }, [loadReadings])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await apiClient.createReading(Number(value), new Date(timestamp).toISOString())
      setValue("")
      setTimestamp(toLocalInput(new Date()))
      await loadReadings()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiClient.deleteReading(id)
      setReadings((prev) => prev.filter((r) => r.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }

  const total = readings.reduce((sum, r) => sum + r.value, 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
      <Sidebar />
      <div className="lg:pl-80">
        <Header />
        <main className="p-6 space-y-8">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Energy Readings
            </h1>
            <p className="text-slate-400 mt-1">Meter readings in kWh. Goals use these to track your usage.</p>
          </div>

          {error && <p className="text-red-400">{error}</p>}

          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Add reading</CardTitle>
              <CardDescription>Enter the energy used, in kWh, and when it was measured.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-3 sm:items-end">
                <div className="space-y-2">
                  <Label htmlFor="value">Energy (kWh)</Label>
                  <Input
                    id="value"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="e.g. 12.5"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timestamp">Measured at</Label>
                  <Input id="timestamp" type="datetime-local" required value={timestamp} onChange={(e) => setTimestamp(e.target.value)} />
                </div>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Add reading"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle>History</CardTitle>
              <CardDescription>
                {readings.length} reading{readings.length === 1 ? "" : "s"}, {total.toFixed(1)} kWh in total
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-slate-400">Loading readings...</p>
              ) : readings.length === 0 ? (
                <p className="text-slate-400">No readings yet. Add one above.</p>
              ) : (
                <ul className="divide-y divide-slate-800">
                  {readings.map((reading) => (
                    <li key={reading.id} className="flex items-center justify-between py-3">
                      <div>
                        <div className="font-semibold">{reading.value} kWh</div>
                        <div className="text-sm text-slate-400">{new Date(reading.timestamp).toLocaleString()}</div>
                      </div>
                      <Button variant="ghost" size="icon" aria-label="Delete reading" onClick={() => handleDelete(reading.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
