import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { VALID_TABLES } from '../hooks/useTableId'
import { RESTAURANT_NAME } from '../data/menu'

const BASE =
  typeof window !== 'undefined'
    ? window.location.origin
    : 'https://dinear.vercel.app'

export default function QRCodes() {
  const [images, setImages] = useState<Record<string, string>>({})

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const next: Record<string, string> = {}
      for (const t of VALID_TABLES) {
        const url = `${BASE}/?table=${t}`
        next[t] = await QRCode.toDataURL(url, {
          width: 280,
          margin: 2,
          color: { dark: '#0f172a', light: '#ffffff' },
        })
      }
      if (!cancelled) setImages(next)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">{RESTAURANT_NAME}</h1>
      <p className="mt-1 text-sm text-slate-500">
        Printable table QR codes — each opens the customer menu for that table.
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {VALID_TABLES.map((t) => (
          <div key={t} className="card flex flex-col items-center p-6 print:break-inside-avoid">
            <p className="mb-3 text-lg font-bold">Table {t}</p>
            {images[t] ? (
              <img src={images[t]} alt={`QR for table ${t}`} className="h-48 w-48" />
            ) : (
              <div className="flex h-48 w-48 items-center justify-center bg-slate-100 text-sm text-slate-400">
                Generating…
              </div>
            )}
            <p className="mt-3 break-all text-center text-xs text-slate-400">
              {BASE}/?table={t}
            </p>
            {images[t] && (
              <a
                href={images[t]}
                download={`dinear-bistro-${t}.png`}
                className="btn-secondary mt-3 text-xs"
              >
                Download PNG
              </a>
            )}
          </div>
        ))}
      </div>
      <p className="mt-8 text-center text-xs text-slate-400">
        Tip: use your browser Print dialog for a paper sheet of all five codes.
      </p>
    </div>
  )
}
