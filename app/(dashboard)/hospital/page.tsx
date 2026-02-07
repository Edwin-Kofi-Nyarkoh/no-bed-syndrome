'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import {
  BedDouble,
  MapPin,
  Navigation,
  Phone,
  Search,
  Map,
  List,
  RefreshCcw,
} from 'lucide-react'

type BedType = 'ICU' | 'PEDIATRIC' | 'MATERNITY' | 'GENERAL'

type BedUnit = {
  type: BedType
  total: number
  available: number
}

type Hospital = {
  id: string
  name: string
  address: string
  city: string
  phone: string
  isOpen: boolean
  distanceKm: number | null
  mapX: number
  mapY: number
  specialties: string[]
  bedUnits: BedUnit[]
  updatedAt: string
}

const filters = ['All', 'ICU', 'Pediatric', 'Maternity', 'General'] as const
type FilterKey = (typeof filters)[number]

const fetcher = (url: string) => fetch(url).then((res) => res.json())

const getStatus = (available: number, total: number) => {
  if (total === 0 || available === 0) return 'full'
  const ratio = available / total
  if (ratio <= 0.25) return 'limited'
  return 'available'
}

const statusStyles: Record<string, { badge: string; label: string; pin: string }> = {
  available: {
    badge: 'bg-green-500 text-white',
    label: 'Available',
    pin: 'bg-green-500',
  },
  limited: {
    badge: 'bg-amber-500 text-white',
    label: 'Limited',
    pin: 'bg-amber-500',
  },
  full: {
    badge: 'bg-red-500 text-white',
    label: 'Full',
    pin: 'bg-red-500',
  },
}

const bedLabels: Record<BedType, string> = {
  ICU: 'ICU',
  PEDIATRIC: 'Pediatric',
  MATERNITY: 'Maternity',
  GENERAL: 'General',
}

export default function HospitalsPage() {
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<FilterKey>('All')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const { data, isLoading, mutate, isValidating } = useSWR<{ hospitals: Hospital[] }>(
    `/api/hospitals?q=${encodeURIComponent(searchQuery)}`,
    fetcher
  )

  const hospitals = data?.hospitals || []

  const filteredHospitals = useMemo(() => {
    return hospitals.filter((hospital) => {
      if (activeFilter === 'All') return true
      const type = activeFilter.toUpperCase() as BedType
      return hospital.bedUnits.some((unit) => unit.type === type && unit.available > 0)
    })
  }, [hospitals, activeFilter])

  const selectedHospital =
    filteredHospitals.find((hospital) => hospital.id === selectedId) || filteredHospitals[0]

  const summary = useMemo(() => {
    const totals = filteredHospitals.reduce(
      (acc, hospital) => {
        hospital.bedUnits.forEach((unit) => {
          acc.total += unit.total
          acc.available += unit.available
        })
        return acc
      },
      { total: 0, available: 0 }
    )
    return totals
  }, [filteredHospitals])

  return (
    <div className="min-h-screen bg-[#eaf1ff]">
      <header className="bg-[#2b43ad] text-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <BedDouble className="w-5 h-5" />
            </div>
            <span className="text-lg font-semibold">Kwanpa Beds</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <button
              onClick={() => mutate(undefined, { revalidate: true })}
              className="flex items-center gap-2 rounded-md bg-white/10 px-3 py-1.5 hover:bg-white/20"
            >
              <RefreshCcw className="h-3.5 w-3.5" />
              {isValidating ? 'Refreshing...' : 'Refresh'}
            </button>
            <Link href="/auth/login" className="rounded-md bg-white/10 px-3 py-1.5 hover:bg-white/20">
              Admin Login
            </Link>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-6 pb-5">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#93a4d8]" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="search by hospital name or location"
              className="w-full rounded-xl bg-white text-[#0f172a] px-11 py-2.5 text-sm outline-none shadow-sm"
            />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6 space-y-4">
        <div className="flex flex-wrap gap-3">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-1.5 rounded-full text-sm border transition ${
                activeFilter === filter
                  ? 'bg-[#2b43ad] text-white border-[#2b43ad]'
                  : 'bg-white text-[#1f2a5a] border-[#cfd9f2]'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#6f7fa6]">
          <span className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
            Available
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            Limited
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            Full
          </span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3 text-sm text-[#6f7fa6]">
            <span>{filteredHospitals.length} hospitals found</span>
            <span className="hidden sm:inline">•</span>
            <span>
              {summary.available} / {summary.total} beds available
            </span>
          </div>
          <div className="inline-flex bg-white border border-[#cfd9f2] rounded-xl p-1">
            <button
              onClick={() => setViewMode('map')}
              className={`px-4 py-1.5 rounded-lg text-sm flex items-center gap-2 ${
                viewMode === 'map' ? 'bg-[#2b43ad] text-white' : 'text-[#1f2a5a]'
              }`}
            >
              <Map className="w-4 h-4" />
              Map View
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-1.5 rounded-lg text-sm flex items-center gap-2 ${
                viewMode === 'list' ? 'bg-[#2b43ad] text-white' : 'text-[#1f2a5a]'
              }`}
            >
              <List className="w-4 h-4" />
              List View
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="bg-white rounded-2xl border border-[#d9e2fb] p-8 text-center text-sm text-[#6f7fa6]">
            Loading hospitals...
          </div>
        ) : viewMode === 'map' ? (
          <div className="bg-[#dbe7ff] rounded-3xl border border-[#cfd9f2] overflow-hidden">
            <div className="relative h-[440px] bg-[linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px)] bg-[size:32px_32px]">
              {filteredHospitals.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-sm text-[#6f7fa6]">
                  No hospitals found for this search.
                </div>
              )}
              {filteredHospitals.map((hospital) => {
                const totals = hospital.bedUnits.reduce(
                  (acc, unit) => {
                    acc.total += unit.total
                    acc.available += unit.available
                    return acc
                  },
                  { total: 0, available: 0 }
                )
                const status = getStatus(totals.available, totals.total)
                return (
                  <Link
                    key={hospital.id}
                    href={`/hospital/${hospital.id}`}
                    onClick={() => setSelectedId(hospital.id)}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full shadow-lg border-4 border-white ${statusStyles[status].pin}`}
                    style={{ top: `${hospital.mapY}%`, left: `${hospital.mapX}%` }}
                    aria-label={hospital.name}
                  >
                    <span className="sr-only">{hospital.name}</span>
                    <span className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-white px-2 py-1 text-xs text-[#1f2a5a] shadow">
                      {hospital.name}
                    </span>
                  </Link>
                )
              })}
              {selectedHospital && (
                <div className="absolute bottom-6 left-6 right-6 bg-white rounded-2xl shadow-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#0f172a]">{selectedHospital.name}</p>
                    <p className="text-sm text-[#6f7fa6]">{selectedHospital.address}</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[#6f7fa6]">
                    <span className="hidden sm:inline">
                      Updated {new Date(selectedHospital.updatedAt).toLocaleTimeString()}
                    </span>
                    <span className={`text-xs px-3 py-1 rounded-full ${statusStyles[getStatus(
                      selectedHospital.bedUnits.reduce((a, b) => a + b.available, 0),
                      selectedHospital.bedUnits.reduce((a, b) => a + b.total, 0)
                    )].badge}`}>
                      {statusStyles[getStatus(
                        selectedHospital.bedUnits.reduce((a, b) => a + b.available, 0),
                        selectedHospital.bedUnits.reduce((a, b) => a + b.total, 0)
                      )].label}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredHospitals.length === 0 && (
              <div className="bg-white rounded-2xl border border-[#d9e2fb] p-8 text-center text-sm text-[#6f7fa6]">
                No hospitals found for this search.
              </div>
            )}
            {filteredHospitals.map((hospital) => {
              const totals = hospital.bedUnits.reduce(
                (acc, unit) => {
                  acc.total += unit.total
                  acc.available += unit.available
                  return acc
                },
                { total: 0, available: 0 }
              )
              const status = getStatus(totals.available, totals.total)
              return (
                <div key={hospital.id} className="bg-white rounded-2xl border border-[#d9e2fb] p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-[#0f172a]">{hospital.name}</h3>
                      <p className="text-sm text-[#6f7fa6]">{hospital.address}</p>
                    </div>
                    <span className={`text-xs px-3 py-1 rounded-full ${statusStyles[status].badge}`}>
                      {statusStyles[status].label}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#6f7fa6]">
                    <span>{hospital.distanceKm?.toFixed(1)} km away</span>
                    <span>•</span>
                    <span>{hospital.isOpen ? 'Open now' : 'Closed'}</span>
                    <span>•</span>
                    <span>Updated {new Date(hospital.updatedAt).toLocaleTimeString()}</span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {hospital.bedUnits.map((bed) => (
                      <div key={bed.type} className="bg-[#eef3ff] rounded-xl p-3 text-center">
                        <p className="text-xs text-[#6f7fa6]">{bedLabels[bed.type]}</p>
                        <p className="text-lg font-semibold text-[#0f172a]">{bed.available}</p>
                        <p className="text-[11px] text-[#9aa7c0]">/{bed.total} beds</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm text-[#6f7fa6]">
                      <MapPin className="w-4 h-4" />
                      <span>{hospital.city}</span>
                    </div>
                    <div className="flex gap-3">
                      <a
                        href={`tel:${hospital.phone}`}
                        className="inline-flex items-center justify-center rounded-lg bg-[#2b43ad] text-white px-5 py-2 text-sm font-semibold"
                      >
                        <Phone className="w-4 h-4 mr-2" />
                        Call
                      </a>
                      <Link
                        href={`/hospital/${hospital.id}`}
                        className="inline-flex items-center justify-center rounded-lg border border-[#2b43ad] text-[#2b43ad] px-5 py-2 text-sm font-semibold"
                      >
                        <Navigation className="w-4 h-4 mr-2" />
                        Navigate
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
