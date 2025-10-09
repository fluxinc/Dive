import { useEffect, useState } from "react"
import { listUsers, createUser, updateUser, deleteUser } from "../../helper/admin"
import { getRoles } from "../../helper/auth"
import type { User, UserCreateRequest, UserUpdateRequest, Role } from "../../helper/admin"

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [tempPassword, setTempPassword] = useState<string | null>(null)

  // Form state
  const [formEmail, setFormEmail] = useState("")
  const [formAccountType, setFormAccountType] = useState<"admin" | "document_manager" | "member">("member")
  const [formRoles, setFormRoles] = useState<string[]>([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      setError("")
      const [usersData, rolesData] = await Promise.all([
        listUsers(),
        getRoles()
      ])
      setUsers(usersData)
      setRoles(rolesData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data")
    } finally {
      setLoading(false)
    }
  }

  const handleCreateUser = async () => {
    try {
      setError("")
      const request: UserCreateRequest = {
        email: formEmail,
        account_type: formAccountType,
        roles: formRoles
      }
      const response = await createUser(request)
      setTempPassword(response.temporary_password)
      await loadData()
      resetForm()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create user")
    }
  }

  const handleUpdateUser = async (userId: string) => {
    if (!editingUser) return

    try {
      setError("")
      const request: UserUpdateRequest = {
        account_type: formAccountType,
        roles: formRoles
      }
      await updateUser(userId, request)
      await loadData()
      setEditingUser(null)
      resetForm()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user")
    }
  }

  const handleDeleteUser = async (userId: string, userEmail: string) => {
    if (!confirm(`Are you sure you want to delete user ${userEmail}?`)) {
      return
    }

    try {
      setError("")
      await deleteUser(userId)
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user")
    }
  }

  const openCreateModal = () => {
    resetForm()
    setShowCreateModal(true)
  }

  const openEditModal = (user: User) => {
    setFormEmail(user.email)
    setFormAccountType(user.account_type)
    setFormRoles(user.roles)
    setEditingUser(user)
    setShowCreateModal(true)
  }

  const closeModal = () => {
    setShowCreateModal(false)
    setEditingUser(null)
    setTempPassword(null)
    resetForm()
  }

  const resetForm = () => {
    setFormEmail("")
    setFormAccountType("member")
    setFormRoles([])
  }

  const toggleRole = (roleName: string) => {
    setFormRoles(prev =>
      prev.includes(roleName)
        ? prev.filter(r => r !== roleName)
        : [...prev, roleName]
    )
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  if (loading) {
    return <div className="loading">Loading users...</div>
  }

  return (
    <div className="user-management">
      {error && <div className="error-message">{error}</div>}

      <div className="management-header">
        <h2>Users</h2>
        <button className="btn-primary" onClick={openCreateModal}>
          Create User
        </button>
      </div>

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Account Type</th>
              <th>Roles</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.email}</td>
                <td>
                  <span className={`badge badge-${user.account_type}`}>
                    {user.account_type.replace("_", " ")}
                  </span>
                </td>
                <td>
                  {user.roles.length > 0 ? (
                    <div className="role-pills">
                      {user.roles.map((role: string) => (
                        <span key={role} className="role-pill">{role}</span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-muted">No roles</span>
                  )}
                </td>
                <td>{new Date(user.created_at).toLocaleDateString()}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="btn-icon btn-edit"
                      onClick={() => openEditModal(user)}
                      title="Edit user"
                    >
                      ✎
                    </button>
                    <button
                      className="btn-icon btn-delete"
                      onClick={() => handleDeleteUser(user.id, user.email)}
                      title="Delete user"
                    >
                      ×
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingUser ? "Edit User" : "Create User"}</h3>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>

            {tempPassword && (
              <div className="temp-password-notice">
                <h4>Temporary Password Created</h4>
                <div className="password-display">
                  <code>{tempPassword}</code>
                  <button
                    className="btn-copy"
                    onClick={() => copyToClipboard(tempPassword)}
                    title="Copy to clipboard"
                  >
                    📋
                  </button>
                </div>
                <p className="notice-text">
                  Please save this password and send it to the user. They will be required to change it on first login.
                </p>
                <button className="btn-primary" onClick={closeModal}>
                  Done
                </button>
              </div>
            )}

            {!tempPassword && (
              <div className="modal-body">
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={e => setFormEmail(e.target.value)}
                    disabled={!!editingUser}
                    placeholder="user@example.com"
                  />
                </div>

                <div className="form-group">
                  <label>Account Type</label>
                  <select
                    value={formAccountType}
                    onChange={e => setFormAccountType(e.target.value as any)}
                  >
                    <option value="member">Member</option>
                    <option value="document_manager">Document Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Roles</label>
                  <div className="role-checkboxes">
                    {roles.map(role => (
                      <label key={role.id} className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={formRoles.includes(role.name)}
                          onChange={() => toggleRole(role.name)}
                        />
                        <span>{role.name}</span>
                        {role.description && (
                          <span className="role-description">{role.description}</span>
                        )}
                      </label>
                    ))}
                    {roles.length === 0 && (
                      <p className="text-muted">No roles available. Create roles first.</p>
                    )}
                  </div>
                </div>

                <div className="modal-actions">
                  <button className="btn-secondary" onClick={closeModal}>
                    Cancel
                  </button>
                  <button
                    className="btn-primary"
                    onClick={() => editingUser ? handleUpdateUser(editingUser.id) : handleCreateUser()}
                    disabled={!formEmail || (editingUser === null && !formEmail.includes("@"))}
                  >
                    {editingUser ? "Update User" : "Create User"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
