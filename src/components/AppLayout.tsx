import type { ReactNode } from 'react'

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(closest-side_at_20%_0%,rgba(170,59,255,0.22),transparent_60%),radial-gradient(closest-side_at_80%_100%,rgba(52,211,153,0.10),transparent_55%),linear-gradient(#060814,#04050c)]">
      <div className="mx-auto w-full max-w-[1180px] px-4 py-6">{children}</div>
    </div>
  )
}

