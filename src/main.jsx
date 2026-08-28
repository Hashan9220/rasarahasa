import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { ToastProvider } from '../context/ToastContext.jsx'
import StoreContextProvider from '../context/StoreContext.jsx'
import './i18n.js'

createRoot(document.getElementById('root')).render(
  // (StrictMode is optional, you can wrap if you want)
  <BrowserRouter>
    <StoreContextProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </StoreContextProvider>
  </BrowserRouter>
)

// ✅ service worker registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        console.log('SW registered: ', reg.scope)
      })
      .catch((err) => {
        console.log('SW registration failed: ', err)
      })
  })
}
