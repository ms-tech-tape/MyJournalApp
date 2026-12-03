
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { useRegisterSW } from 'virtual:pwa-register/react'
import './index.css'
import App from './App.jsx'

function ReloadPrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
    } = useRegisterSW({
    onRegistered(registration) {
      console.log('[PWA] Service worker registered:', registration)
    },
    onRegisterError(error) {
      console.error('[PWA] Service worker registration failed:', error)
    },
  })

  if (!needRefresh) return null

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9999,
        width: 'min(90%, 420px)',
        padding: '16px',
        background: '#123C3A',
        color: '#FFF5E6',
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
      }}
    >
      <p style={{ margin: '0 0 12px' }}>
        A new update is available!
      </p>

      <button
        onClick={() => updateServiceWorker(true)}
        style={{ marginRight: '10px', padding: '8px 14px' }}
      >
        Reload now
      </button>

      <button
        onClick={() => setNeedRefresh(false)}
        style={{ padding: '8px 14px' }}
      >
        Later
      </button>
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ReloadPrompt />
    <App />
  </StrictMode>,
)
