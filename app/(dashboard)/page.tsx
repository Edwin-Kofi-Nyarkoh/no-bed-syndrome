import Link from 'next/link'
import { Bed, MapPin, Stethoscope } from 'lucide-react'

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-[#eef3ff] flex items-center justify-center px-6 py-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#f8fbff,transparent_55%)]" />
      <div className="relative w-full max-w-lg bg-white/90 rounded-3xl shadow-lg border border-[#e1e7fb] p-10 text-center">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-[#2b43ad] flex items-center justify-center mb-6">
          <Bed className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-[#0f172a]">Kwanpa Beds</h1>
        <p className="mt-2 text-sm text-[#5b6b8b]">
          Helping avoidable deaths by enabling fast access to available hospital care through smarter use of healthcare resources.
        </p>

        <div className="mt-8 space-y-4 text-left">
          <div className="flex items-start gap-3">
            <div className="mt-1 w-8 h-8 rounded-full bg-[#e6efff] flex items-center justify-center">
              <MapPin className="w-4 h-4 text-[#2b43ad]" />
            </div>
            <div>
              <p className="font-semibold text-[#0f172a]">Real-time availability</p>
              <p className="text-sm text-[#5b6b8b]">See up-to-date bed availability from nearby hospitals.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="mt-1 w-8 h-8 rounded-full bg-[#e6efff] flex items-center justify-center">
              <Stethoscope className="w-4 h-4 text-[#2b43ad]" />
            </div>
            <div>
              <p className="font-semibold text-[#0f172a]">Specialized care</p>
              <p className="text-sm text-[#5b6b8b]">Filter by ICU, Pediatric, Maternity, and General beds.</p>
            </div>
          </div>
        </div>

        <p className="mt-8 text-xs text-[#7a89a6]">
          To show nearby hospitals, we need access to your location.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link
            href="/hospital"
            className="inline-flex w-full items-center justify-center rounded-xl bg-[#2b43ad] px-4 py-3 text-white font-semibold hover:bg-[#22378f] transition"
          >
            Enable Location &amp; Continue
          </Link>
          <Link
            href="/auth/login"
            className="inline-flex w-full items-center justify-center rounded-xl border border-[#2b43ad] px-4 py-3 text-[#2b43ad] font-semibold hover:bg-[#e8efff] transition"
          >
            Admin Login
          </Link>
        </div>
        <p className="mt-3 text-[11px] text-[#9aa7c0]">
          Your privacy is important. Location data is only used to find nearby hospitals.
        </p>
      </div>
    </div>
  )
}
