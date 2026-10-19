import { RouterProvider } from 'react-router-dom'
import { router } from '@/router'
import { AppProvider } from '@/context/AppContext'
import { AuthProvider } from '@/context/AuthContext'
import { ToastProvider } from '@/components/common/ToastProvider'

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppProvider>
          <RouterProvider router={router} />
        </AppProvider>
      </ToastProvider>
    </AuthProvider>
  )
}
