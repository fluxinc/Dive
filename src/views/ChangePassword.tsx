import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { changePassword } from "../helper/auth"
import "./ChangePassword.css"

export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState("")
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
      setError("New password must be at least 8 characters long")
      return
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match")
      return
    }

    if (newPassword === currentPassword) {
      setError("New password must be different from current password")
      return
    }

    setLoading(true)

    try {
      await changePassword(currentPassword, newPassword)
      // After password change, user is logged out and must login again
      navigate("/login", {
        state: { message: "Password changed successfully. Please log in with your new password." },
      })
    } catch (err) {
      console.error("Password change error:", err)
      setError("There was an error changing your password. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="change-password-container">
      <div className="change-password-card">
        <h1>Change Password</h1>

        {error && (
          <div className="change-password-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="change-password-form">
          <div className="form-group">
            <label htmlFor="current-password">Current Password</label>
            <input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              required
              autoFocus
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="new-password">New Password</label>
            <input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
              disabled={loading}
            />
            <span className="form-hint">
              Password must be at least 8 characters long
            </span>
          </div>

          <div className="form-group">
            <label htmlFor="confirm-password">Confirm New Password</label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="change-password-button"
            disabled={loading}
          >
            {loading ? "Changing Password..." : "Change Password"}
          </button>

          <button
            type="button"
            className="cancel-button"
            onClick={() => navigate("/")}
            disabled={loading}
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  )
}
