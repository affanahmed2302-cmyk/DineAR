/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY: string
  readonly VITE_FIREBASE_AUTH_DOMAIN: string
  readonly VITE_FIREBASE_PROJECT_ID: string
  readonly VITE_FIREBASE_STORAGE_BUCKET: string
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string
  readonly VITE_FIREBASE_APP_ID: string
  readonly VITE_DEMO_MODE: string
  readonly VITE_USE_CLOUD_ORDERS: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare namespace JSX {
  interface IntrinsicElements {
    'model-viewer': React.DetailedHTMLProps<
      React.HTMLAttributes<HTMLElement> &
        {
          src?: string
          alt?: string
          ar?: boolean
          'ar-modes'?: string
          'camera-controls'?: boolean
          'touch-action'?: string
          'auto-rotate'?: boolean
          poster?: string
          loading?: string
          reveal?: string
          'shadow-intensity'?: string
          'environment-image'?: string
          exposure?: string
          style?: React.CSSProperties
        },
      HTMLElement
    >
  }
}
