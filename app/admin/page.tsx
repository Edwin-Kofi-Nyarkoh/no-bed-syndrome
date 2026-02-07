'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { BedDouble, Minus, Plus, Save, CheckCircle2 } from 'lucide-react'

type BedType = 'ICU' | 'PEDIATRIC' | 'MATERNITY' | 'GENERAL'

type BedUnit = {
  type: BedType
  total: number
  available: number
}

type Hospital = {
  id: string
  code: string
  name: string
  address: string
  city: string
  bedUnits: BedUnit[]
}

const bedTypes: BedType[] = ['ICU', 'PEDIATRIC', 'MATERNITY', 'GENERAL']

const fetcher = (url: string) => fetch(url).then((res) => res.json())

const bedLabels: Record<BedType, string> = {
  ICU: 'ICU Beds',
  PEDIATRIC: 'Pediatric',
  MATERNITY: 'Maternity',
  GENERAL: 'General',
}

export default function AdminActivitiesPage() {
  const { data, isLoading, mutate } = useSWR<{ hospitals: Hospital[] }>(
    '/api/admin/hospitals',
    fetcher
  )
  const hospitals = data?.hospitals || []

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draftUnits, setDraftUnits] = useState<Record<string, BedUnit[]>>({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const selectedHospital = useMemo(() => {
    return hospitals.find((hospital) => hospital.id === selectedId) || hospitals[0] || null
  }, [hospitals, selectedId])

  const units = useMemo(() => {
    if (!selectedHospital) return []
    const existing = draftUnits[selectedHospital.id]
    if (existing) return existing
    const map = new Map(selectedHospital.bedUnits.map((unit) => [unit.type, unit]))
    return bedTypes.map((type) => {
      const unit = map.get(type)
      return unit || { type, total: 0, available: 0 }
    })
  }, [selectedHospital, draftUnits])

  const updateUnit = (type: BedType, updater: (unit: BedUnit) => BedUnit) => {
    if (!selectedHospital) return
    setSaved(false)
    setDraftUnits((prev) => {
      const nextUnits = units.map((unit) => (unit.type === type ? updater(unit) : unit))
      return { ...prev, [selectedHospital.id]: nextUnits }
    })
  }

  const handleSave = async () => {
    if (!selectedHospital) return
    setSaving(true)
    setSaved(false)
    const response = await fetch(`/api/admin/hospitals/${selectedHospital.id}/beds`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ units }),
    })
    setSaving(false)

    if (response.ok) {
      await mutate()
      setSaved(true)
      setDraftUnits((prev) => {
        const copy = { ...prev }
        delete copy[selectedHospital.id]
        return copy
      })
    }
  }

  return (
    <div className="min-h-screen bg-[#eef3ff]">
      <header className="bg-[#2b43ad] text-white">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <BedDouble className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm opacity-80">Hospital Admin</p>
              <p className="text-xs opacity-60">Bed Management Console</p>
            </div>
          </div>
          <Link
            href="/auth/login"
            className="text-xs bg-white/10 px-3 py-1.5 rounded-md hover:bg-white/20"
          >
            Log out
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-6 space-y-4">
        <div className="bg-white rounded-2xl border border-[#d9e2fb] p-4 text-sm text-[#425078]">
          Select a hospital and update bed availability by unit. Changes are saved in real time and visible to all users.
        </div>

        <div className="bg-white rounded-2xl border border-[#d9e2fb] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm text-[#6f7fa6]">Select Hospital</p>
              {isLoading ? (
                <p className="text-sm text-[#1f2a5a] mt-1">Loading hospitals...</p>
              ) : (
                <select
                  value={selectedHospital?.id || ''}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="mt-1 w-full sm:w-[320px] rounded-lg border border-[#d9e2fb] px-3 py-2 text-sm text-[#1f2a5a] outline-none focus:border-[#2b43ad]"
                >
                  {hospitals.map((hospital) => (
                    <option key={hospital.id} value={hospital.id}>
                      {hospital.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
            {selectedHospital && (
              <div className="text-xs text-[#6f7fa6]">
                <div>{selectedHospital.address}</div>
                <div>{selectedHospital.city}</div>
              </div>
            )}
          </div>
        </div>

        {selectedHospital && (
          <div className="space-y-4">
            {units.map((bed) => {
              const occupied = Math.max(0, bed.total - bed.available)
              const percent = bed.total === 0 ? 0 : Math.round((occupied / bed.total) * 100)
              const barColor =
                percent >= 90 ? 'bg-red-500' : percent >= 70 ? 'bg-amber-500' : 'bg-green-500'

              return (
                <div key={bed.type} className="bg-white rounded-2xl border border-[#d9e2fb] p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#0f172a]">{bedLabels[bed.type]}</p>
                      <p className="text-xs text-[#6f7fa6]">Total Capacity: {bed.total} beds</p>
                    </div>
                    <span className="text-xs text-[#6f7fa6]">
                      {occupied}/{bed.total} occupied
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="h-2 rounded-full bg-[#e9efff] overflow-hidden">
                      <div className={`h-full ${barColor}`} style={{ width: `${percent}%` }} />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <label className="text-xs text-[#6f7fa6]">
                        Total
                        <input
                          type="number"
                          min={0}
                          value={bed.total}
                          onChange={(e) =>
                            updateUnit(bed.type, (unit) => ({
                              ...unit,
                              total: Math.max(0, Number(e.target.value)),
                              available: Math.min(
                                Math.max(0, unit.available),
                                Math.max(0, Number(e.target.value))
                              ),
                            }))
                          }
                          className="ml-2 w-24 rounded-md border border-[#d9e2fb] px-2 py-1 text-sm text-[#0f172a]"
                        />
                      </label>
                      <label className="text-xs text-[#6f7fa6]">
                        Available
                        <input
                          type="number"
                          min={0}
                          max={bed.total}
                          value={bed.available}
                          onChange={(e) =>
                            updateUnit(bed.type, (unit) => ({
                              ...unit,
                              available: Math.min(
                                Math.max(0, Number(e.target.value)),
                                unit.total
                              ),
                            }))
                          }
                          className="ml-2 w-24 rounded-md border border-[#d9e2fb] px-2 py-1 text-sm text-[#0f172a]"
                        />
                      </label>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          updateUnit(bed.type, (unit) => ({
                            ...unit,
                            available: Math.max(0, unit.available - 1),
                          }))
                        }
                        className="w-8 h-8 rounded-full border border-[#cfd9f2] flex items-center justify-center text-[#2b43ad]"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-semibold text-[#0f172a]">
                        {bed.available}
                      </span>
                      <button
                        onClick={() =>
                          updateUnit(bed.type, (unit) => ({
                            ...unit,
                            available: Math.min(unit.total, unit.available + 1),
                          }))
                        }
                        className="w-8 h-8 rounded-full bg-[#2b43ad] flex items-center justify-center text-white"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="text-xs text-[#6f7fa6] flex items-center gap-2">
            {saved && (
              <>
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                Updates saved
              </>
            )}
          </div>
          <button
            onClick={handleSave}
            disabled={saving || !selectedHospital}
            className="rounded-xl bg-[#2b43ad] text-white px-5 py-2.5 text-sm font-semibold hover:bg-[#22378f] disabled:opacity-60 inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save & Publish Updates'}
          </button>
        </div>
      </main>
    </div>
  )
}
