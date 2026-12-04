import './migracia'
import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { router } from './app/router'
import { useUi } from './store/ui'
import './index.css'

function Aplikacia() {
  const tema = useUi((s) => s.tema)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', tema === 'tmava')
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', tema === 'tmava' ? '#141719' : '#FFFFFF')
  }, [tema])
  return <RouterProvider router={router} />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Aplikacia />
  </StrictMode>,
)
