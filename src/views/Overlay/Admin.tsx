import React from "react"
import { useSetAtom } from "jotai"
import { closeOverlayAtom } from "../../atoms/layerState"
import { isAdmin } from "../../helper/auth"
import UserManagement from "../Admin/UserManagement"

const Admin = () => {
  const closeOverlay = useSetAtom(closeOverlayAtom)

  // Don't render if not admin
  if (!isAdmin()) {
    return null
  }

  const onClose = () => {
    closeOverlay("Admin")
  }

  return (
    <div className="admin-page overlay-page">
      <button
        className="close-btn"
        onClick={onClose}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
      <div className="admin-container">
        <div className="admin-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Manage users, roles, and permissions</p>
          </div>
        </div>
        <div className="admin-content">
          <UserManagement />
        </div>
      </div>
    </div>
  )
}

export default React.memo(Admin)
