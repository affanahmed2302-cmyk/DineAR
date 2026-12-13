import { useEffect, useRef, useState } from 'react'
import { Box, AlertCircle } from 'lucide-react'

interface Props {
  src?: string
  alt: string
  poster?: string
  className?: string
}

/**
 * Google model-viewer: interactive 3D + AR (Scene Viewer / Quick Look / WebXR).
 * Shows loading and a clear error/missing state. Does not claim AR without a GLB.
 */
export default function ModelViewer({ src, alt, poster, className = '' }: Props) {
  const ref = useRef<HTMLElement | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'missing'>(
    src ? 'loading' : 'missing'
  )

  useEffect(() => {
    if (!src) {
      setStatus('missing')
      return
    }
    setStatus('loading')
    let cancelled = false
    fetch(src, { method: 'HEAD' })
      .then((res) => {
        if (cancelled) return
        if (res.ok) setStatus('ready')
        else setStatus('missing')
      })
      .catch(() => {
        if (!cancelled) setStatus('missing')
      })
    return () => {
      cancelled = true
    }
  }, [src])

  useEffect(() => {
    const el = ref.current
    if (!el || status !== 'ready') return
    const onError = () => setStatus('error')
    const onLoad = () => setStatus('ready')
    el.addEventListener('error', onError)
    el.addEventListener('load', onLoad)
    return () => {
      el.removeEventListener('error', onError)
      el.removeEventListener('load', onLoad)
    }
  }, [status, src])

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
          <p className="font-semibold text-slate-700">
            {status === 'error' ? 'Could not load 3D model' : '3D model not available'}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Expected file: <code className="text-xs">{src || 'models/…'}</code>
          </p>
          <p className="mt-2 flex items-center justify-center gap-1 text-xs text-amber-700">
            <AlertCircle className="h-3.5 w-3.5" />
            Run <code className="text-[10px]">npm run dev</code> to fetch models, or check attribution
          </p>
        </div>
      </div>
    )
  }

  if (status === 'loading') {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 rounded-2xl bg-slate-100 ${className}`}
        style={{ minHeight: 280 }}
      >
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        <p className="text-xs text-slate-500">Loading 3D model…</p>
      </div>
    )
  }

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-b from-slate-50 to-slate-100 ${className}`}>
      <model-viewer
        ref={ref as never}
        src={src}
        alt={alt}
        ar
        ar-modes="webxr scene-viewer quick-look"
        camera-controls
        touch-action="pan-y"
        auto-rotate
        poster={poster}
        shadow-intensity="1"
        exposure="1"
        environment-image="neutral"
        style={{ width: '100%', height: 340, background: 'transparent' }}
      >
        <button
          slot="ar-button"
          className="absolute bottom-12 left-1/2 z-10 -translate-x-1/2 rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-lg"
        >
          View in AR
        </button>
      </model-viewer>
      <p className="absolute bottom-2 left-2 right-2 text-center text-[11px] text-slate-500">
        Drag to rotate · Pinch to zoom · AR on compatible Android / iOS devices
      </p>
    </div>
  )
}
