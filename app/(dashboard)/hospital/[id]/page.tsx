'use client'

import useSWR from 'swr'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, BedDouble, MapPin, Phone } from 'lucide-react'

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
  specialties: string[]
  bedUnits: BedUnit[]
  updatedAt: string
}

const bedLabels: Record<BedType, string> = {
  ICU: 'ICU',
  PEDIATRIC: 'Pediatric',
  MATERNITY: 'Maternity',
  GENERAL: 'General',
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function HospitalDetailPage() {
  const params = useParams()
  const id = params.id as string
  const { data, isLoading } = useSWR<{ hospital: Hospital }>(
    id ? `/api/hospitals/${id}` : null,
    fetcher
  )

  const hospital = data?.hospital

  return (
    <div className="min-h-screen bg-[#eef3ff]">
      <header className="bg-[#2b43ad] text-white">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <BedDouble className="w-5 h-5" />
            </div>
            <span className="text-lg font-semibold">Kwanpa Beds</span>
          </div>
          <Link href="/hospital" className="text-xs bg-white/10 px-3 py-1.5 rounded-md hover:bg-white/20">
            Back to Map
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-6 space-y-4">
        {isLoading && (
          <div className="bg-white rounded-2xl border border-[#d9e2fb] p-8 text-center text-sm text-[#6f7fa6]">
            Loading hospital details...
          </div>
        )}

        {!isLoading && !hospital && (
          <div className="bg-white rounded-2xl border border-[#d9e2fb] p-8 text-center text-sm text-[#6f7fa6]">
            Hospital not found.
          </div>
        )}

        {hospital && (
          <>
            <div className="bg-white rounded-2xl border border-[#d9e2fb] p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <Link href="/hospital" className="inline-flex items-center text-sm text-[#2b43ad]">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to hospitals
                  </Link>
                  <h1 className="mt-3 text-2xl font-semibold text-[#0f172a]">{hospital.name}</h1>
                  <p className="text-sm text-[#6f7fa6] mt-1">{hospital.address}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#6f7fa6]">
                    <span>{hospital.city}</span>
                    <span>•</span>
                    <span>{hospital.distanceKm?.toFixed(1)} km away</span>
                    <span>•</span>
                    <span>{hospital.isOpen ? 'Open now' : 'Closed'}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={`tel:${hospital.phone}`}
                    className="inline-flex items-center justify-center rounded-lg bg-[#2b43ad] text-white px-4 py-2 text-sm font-semibold"
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    Call
                  </a>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {hospital.bedUnits.map((bed) => (
                <div key={bed.type} className="bg-white rounded-2xl border border-[#d9e2fb] p-5">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-[#0f172a]">{bedLabels[bed.type]}</p>
                    <span className="text-xs text-[#6f7fa6]">
                      {bed.available}/{bed.total} available
                    </span>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-[#e9efff] overflow-hidden">
                    <div
                      className="h-full bg-[#2b43ad]"
                      style={{
                        width: bed.total === 0 ? '0%' : `${Math.round((bed.available / bed.total) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-[#d9e2fb] p-5">
              <h2 className="text-sm font-semibold text-[#1f2a5a] mb-2">Specialties</h2>
              <div className="flex flex-wrap gap-2">
                {hospital.specialties.map((specialty) => (
                  <span
                    key={specialty}
                    className="rounded-full bg-[#eef3ff] px-3 py-1 text-xs text-[#2b43ad]"
                  >
                    {specialty}
                  </span>
                ))}
              </div>
            </div>

            <div className="text-xs text-[#6f7fa6] flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Last updated {new Date(hospital.updatedAt).toLocaleString()}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
