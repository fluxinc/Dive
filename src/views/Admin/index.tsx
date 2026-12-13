import { isAdmin } from "../../helper/auth"
import { Navigate } from "react-router-dom"
import UserManagement from "./UserManagement"

export default function Admin() {
  if (!isAdmin()) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <p>Manage users, roles, and permissions</p>
      </div>

      <div className="admin-content">
        <UserManagement />
      </div>
    </div>
  )
}
