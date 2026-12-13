import { createHashRouter, Navigate } from "react-router-dom"
import Layout from "./views/Layout"
import Chat from "./views/Chat"
import Welcome from "./views/Welcome"
import Setup from "./views/Setup"
import DocumentStatus from "./views/DocumentStatus"
import DocumentUpload from "./views/DocumentUpload/index"
import Login from "./views/Login"
import ChangePassword from "./views/ChangePassword"
import FirstUserSetup from "./views/Auth/FirstUserSetup"
import Admin from "./views/Admin"
import ProtectedRoute from "./components/ProtectedRoute"

export const router = createHashRouter([
  {
    path: "/login",
    element: <Login />
  },
  {
    path: "/first-user-setup",
    element: <FirstUserSetup />
  },
  {
    path: "/change-password",
    element: (
      <ProtectedRoute>
        <ChangePassword />
      </ProtectedRoute>
    )
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Welcome />
      },
      {
        path: "chat",
        element: <Chat />
      },
      {
        path: "chat/:chatId",
        element: <Chat />
      },
      {
        path: "setup",
        element: <Setup />
      },
      {
        path: "documents/upload",
        element: <DocumentUpload />
      },
      {
        path: "documents/status",
        element: <DocumentStatus />
      },
      {
        path: "admin",
        element: <Admin />
      },
      // Navigate to the root page if the route is not found - stops 404 errors
      {
        path: "*",
        element: <Navigate to="/" replace />
      }
    ]
  }
])
