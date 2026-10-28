import { RouterProvider } from 'react-router-dom'
import { router } from '@/router'
import { AppProvider } from '@/context/AppContext'
import { AuthProvider } from '@/context/AuthContext'
import { ClienteIdentificadoProvider } from '@/context/ClienteIdentificadoContext'
import { ToastProvider } from '@/components/common/ToastProvider'

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppProvider>
          <ClienteIdentificadoProvider>
            <RouterProvider router={router} />
          </ClienteIdentificadoProvider>
        </AppProvider>
      </ToastProvider>
    </AuthProvider>
  )
}
