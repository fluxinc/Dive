import { useState } from "react"
import { isAdmin } from "../../helper/auth"
import { Navigate } from "react-router-dom"
import UserManagement from "./UserManagement"
import RoleManagement from "./RoleManagement"
import "./Admin.css"

type TabType = "users" | "roles"

export default function Admin() {
  const [activeTab, setActiveTab] = useState<TabType>("users")

  if (!isAdmin()) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <p>Manage users, roles, and permissions</p>
      </div>

      <div className="admin-tabs">
        <button
          className={`tab-button ${activeTab === "users" ? "active" : ""}`}
          onClick={() => setActiveTab("users")}
        >
          User Management
        </button>
        <button
          className={`tab-button ${activeTab === "roles" ? "active" : ""}`}
          onClick={() => setActiveTab("roles")}
        >
          Role Management
        </button>
      </div>

      <div className="admin-content">
        {activeTab === "users" && <UserManagement />}
        {activeTab === "roles" && <RoleManagement />}
      </div>
    </div>
  )
}
