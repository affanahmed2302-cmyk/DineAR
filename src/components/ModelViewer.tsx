import { useEffect, useState } from 'react'
import { Box, AlertCircle } from 'lucide-react'

interface Props {
  src?: string
  alt: string
  poster?: string
  className?: string
}

/**
 * Interactive 3D viewer using Google model-viewer.
 * Distinguishes ordinary 3D viewing from AR placement.
 * Shows a clear labelled placeholder when the GLB is missing or fails to load.
 */
export default function ModelViewer({ src, alt, poster, className = '' }: Props) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'missing'>(
    src ? 'loading' : 'missing'
  )

  useEffect(() => {
    if (!src) {
      setStatus('missing')
      return
    }
    setStatus('loading')
    // Probe whether the model file exists (HEAD request)
    fetch(src, { method: 'HEAD' })
      .then((res) => {
        if (res.ok) setStatus('ready')
        else setStatus('missing')
      })
      .catch(() => setStatus('missing'))
  }, [src])

  if (status === 'missing' || status === 'error') {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 rounded-2xl bg-slate-100 p-8 text-center ${className}`}
        style={{ minHeight: 280 }}
      >
        <div className="rounded-full bg-slate-200 p-4">
          <Box className="h-10 w-10 text-slate-500" />
        </div>
        <div>
          <p className="font-semibold text-slate-700">3D model not available</p>
          <p className="mt-1 text-sm text-slate-500">
            Place a GLB file at <code className="text-xs">{src || 'models/…'}</code>
          </p>
          <p className="mt-2 flex items-center justify-center gap-1 text-xs text-amber-700">
            <AlertCircle className="h-3.5 w-3.5" />
            AR requires a real .glb asset — this is a placeholder only
          </p>
        </div>
      </div>
    )
  }

  if (status === 'loading') {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl bg-slate-100 ${className}`}
        style={{ minHeight: 280 }}
      >
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-slate-100 ${className}`}>
      {/* @ts-expect-error model-viewer is a custom element */}
      <model-viewer
        src={src}
        alt={alt}
        ar
        ar-modes="webxr scene-viewer quick-look"
        camera-controls
        touch-action="pan-y"
        auto-rotate
        poster={poster}
        shadow-intensity="1"
        style={{ width: '100%', height: 320, background: 'transparent' }}
        onError={() => setStatus('error')}
      />
      <p className="absolute bottom-2 left-2 rounded-lg bg-black/60 px-2 py-1 text-xs text-white">
        3D · Drag to rotate · AR on supported devices
      </p>
    </div>
  )
}
