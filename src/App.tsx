import { useEffect, useState } from 'react'
import { RouterProvider } from 'react-router-dom'
import { router } from '@/router'
import { AppProvider } from '@/context/AppContext'
import { AuthProvider } from '@/context/AuthContext'
import { ClienteIdentificadoProvider } from '@/context/ClienteIdentificadoContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { ToastProvider } from '@/components/common/ToastProvider'
import { IndisponibilidadePage } from '@/pages/StatusPage'

export default function App() {
  const [servicoIndisponivel, setServicoIndisponivel] = useState(false)

  useEffect(() => {
    const mostrarIndisponibilidade = () => setServicoIndisponivel(true)
    window.addEventListener('app:service-unavailable', mostrarIndisponibilidade)
    return () => window.removeEventListener('app:service-unavailable', mostrarIndisponibilidade)
  }, [])

  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <AppProvider>
            <ClienteIdentificadoProvider>
              {servicoIndisponivel ? <IndisponibilidadePage /> : <RouterProvider router={router} />}
            </ClienteIdentificadoProvider>
          </AppProvider>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
