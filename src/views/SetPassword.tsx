import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { changePassword } from "../helper/auth"
import "./ChangePassword.css"

export default function SetPassword() {
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validation
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long")
      return
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    setLoading(true)

    try {
      // For temporary passwords, send empty string for current password
      // Backend will skip verification if user has is_temporary_password=true
      await changePassword("", newPassword)

      // After password change, user is logged out and must login again
      navigate("/login", {
        state: { message: "Password set successfully. Please log in with your new password." },
      })
    } catch (err) {
      console.error("Set password error:", err)
      setError("There was an error setting your password. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="change-password-container">
      <div className="change-password-card">
        <h1>Set Your Password</h1>
        <p className="change-password-notice">
          You are using a temporary password. Please set your own password to continue.
        </p>

        {error && (
          <div className="change-password-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="change-password-form">
          <div className="form-group">
            <label htmlFor="new-password">New Password</label>
            <input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
              autoFocus
              disabled={loading}
            />
            <span className="form-hint">
              Password must be at least 8 characters long
            </span>
          </div>

          <div className="form-group">
            <label htmlFor="confirm-password">Confirm Password</label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="change-password-button"
            disabled={loading}
          >
            {loading ? "Setting Password..." : "Set Password"}
          </button>
        </form>
      </div>
    </div>
  )
}
