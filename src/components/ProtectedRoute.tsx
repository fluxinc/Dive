import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import { isAuthenticated, getCurrentUser, clearAuthData } from "../helper/auth"

interface ProtectedRouteProps {
  children: React.ReactNode
}

/**
 * Wrapper component that protects routes requiring authentication
 */
export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const [isValidating, setIsValidating] = useState(true)
  const [isValid, setIsValid] = useState(false)

  useEffect(() => {
    const validateToken = async () => {
      // Quick check: if no token exists, redirect immediately
      if (!isAuthenticated()) {
        setIsValidating(false)
        setIsValid(false)
        return
      }

      // Verify token with backend
      try {
        await getCurrentUser()
        setIsValid(true)
      } catch (error) {
        // Token is invalid or expired, clear it
        clearAuthData()
        setIsValid(false)
      } finally {
        setIsValidating(false)
      }
    }

    validateToken()
  }, [])

  // Show loading state while validating
  if (isValidating) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh"
      }}>
        Loading...
      </div>
    )
  }

  // Redirect to login if not valid
  if (!isValid) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
