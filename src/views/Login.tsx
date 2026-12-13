import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { login, AuthError } from "../helper/auth"
import "./Login.css"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const response = await login(email, password)

      if (response.first_user) {
        // Store signup token in sessionStorage for first user setup
        if (response.signup_token) {
          sessionStorage.setItem("first_user_signup_token", response.signup_token)
        }
        // Redirect to first user setup
        navigate("/first-user-setup")
      } else if (response.requires_password_change) {
        // Redirect to set password (for temporary passwords)
        navigate("/set-password")
      } else {
        // Redirect to home
        navigate("/")
      }
    } catch (err) {
      console.error("Login error:", err)

      // Check if it's an AuthError with status code
      if (err instanceof AuthError) {
        if (err.status === 401) {
          setError("Invalid email or password. Please try again.")
        } else {
          setError(err.message || "There was an error signing in. Please try again.")
        }
      } else {
        setError("There was an error signing in. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Dive Login</h1>
        <p className="login-subtitle">Sign in to access your account</p>

        {error && (
          <div className="login-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@admin.com"
              required
              autoFocus
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  )
}
