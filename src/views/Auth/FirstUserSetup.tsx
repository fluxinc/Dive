import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "../Login.css"

export default function FirstUserSetup() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    organizationName: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  // Verify signup token exists on mount
  useEffect(() => {
    const signupToken = sessionStorage.getItem("first_user_signup_token")
    if (!signupToken) {
      // No valid signup token - redirect to login
      navigate("/login", { replace: true })
    }
  }, [navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }

    // Get signup token from sessionStorage
    const signupToken = sessionStorage.getItem("first_user_signup_token")
    if (!signupToken) {
      setError("Signup session expired. Please start over.")
      navigate("/login")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/auth/first-user-signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          organization_name: formData.organizationName,
          email: formData.email,
          password: formData.password,
          signup_token: signupToken,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Signup failed")
      }

      const data = await response.json()

      // Clear the signup token
      sessionStorage.removeItem("first_user_signup_token")

      // Store the session token
      localStorage.setItem("token", data.token)

      // Navigate to home
      navigate("/")
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      // If token expired, redirect to login
      if (err instanceof Error && err.message.includes("expired")) {
        sessionStorage.removeItem("first_user_signup_token")
        setTimeout(() => navigate("/login"), 2000)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Welcome to Dive</h1>
        <p className="login-subtitle">
          Let's set up your organization and create your admin account
        </p>

        {error && (
          <div className="login-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="organizationName">Organization Name</label>
            <input
              id="organizationName"
              type="text"
              required
              value={formData.organizationName}
              onChange={(e) =>
                setFormData({ ...formData, organizationName: e.target.value })
              }
              placeholder="Acme Inc."
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              placeholder="admin@example.com"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              placeholder="Min. 8 characters"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              required
              value={formData.confirmPassword}
              onChange={(e) =>
                setFormData({ ...formData, confirmPassword: e.target.value })
              }
              placeholder="Re-enter password"
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Setting up..." : "Create Admin Account"}
          </button>
        </form>
      </div>
    </div>
  )
}
