import { useEffect, useState } from "react"
import { listRoles, createRole, updateRole, deleteRole } from "../../helper/admin"
import { getAuthUser } from "../../helper/auth"
import type { Role, RoleCreateRequest, RoleUpdateRequest } from "../../helper/admin"

export default function RoleManagement() {
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingRole, setEditingRole] = useState<Role | null>(null)

  // Form state
  const [formName, setFormName] = useState("")
  const [formDescription, setFormDescription] = useState("")

  useEffect(() => {
    loadRoles()
  }, [])

  const loadRoles = async () => {
    try {
      setLoading(true)
      setError("")
      const data = await listRoles()
      setRoles(data)
    } catch (err) {
      console.error("Load roles error:", err)
      setError("There was an error loading roles. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleCreateRole = async () => {
    try {
      setError("")
      const request: RoleCreateRequest = {
        name: formName,
        description: formDescription || undefined
      }
      await createRole(request)
      await loadRoles()
      closeModal()
    } catch (err) {
      console.error("Create role error:", err)
      setError("There was an error creating the role. Please try again.")
    }
  }

  const handleUpdateRole = async (roleId: string) => {
    try {
      setError("")
      const request: RoleUpdateRequest = {
        description: formDescription || undefined
      }
      await updateRole(roleId, request)
      await loadRoles()
      closeModal()
    } catch (err) {
      console.error("Update role error:", err)
      setError("There was an error updating the role. Please try again.")
    }
  }

  const handleDeleteRole = async (roleId: string, roleName: string) => {
    if (!confirm(`Are you sure you want to delete role "${roleName}"?`)) {
      return
    }

    try {
      setError("")
      await deleteRole(roleId)
      await loadRoles()
    } catch (err) {
      console.error("Delete role error:", err)
      setError("There was an error deleting the role. Please try again.")
    }
  }

  const openCreateModal = () => {
    resetForm()
    setShowCreateModal(true)
  }

  const openEditModal = (role: Role) => {
    setFormName(role.name)
    setFormDescription(role.description || "")
    setEditingRole(role)
    setShowCreateModal(true)
  }

  const closeModal = () => {
    setShowCreateModal(false)
    setEditingRole(null)
    resetForm()
  }

  const resetForm = () => {
    setFormName("")
    setFormDescription("")
  }

  const currentUser = getAuthUser()

  if (loading) {
    return <div className="loading">Loading roles...</div>
  }

  return (
    <div className="role-management">
      {error && <div className="error-message">{error}</div>}

      <div className="management-header">
        <h2>Roles</h2>
        <button className="btn-primary" onClick={openCreateModal}>
          Create Role
        </button>
      </div>

      <div className="roles-grid">
        {roles.map(role => (
          <div key={role.id} className="role-card">
            <div className="role-card-header">
              <h3>{role.name}</h3>
              <div className="role-card-actions">
                <button
                  className="btn-icon btn-edit"
                  onClick={() => openEditModal(role)}
                  title="Edit role"
                >
                  ✎
                </button>
                <button
                  className="btn-icon btn-delete"
                  onClick={() => handleDeleteRole(role.id, role.name)}
                  title="Delete role"
                >
                  ×
                </button>
              </div>
            </div>
            {role.description && (
              <p className="role-description">{role.description}</p>
            )}
            <div className="role-meta">
              <span className="text-muted">
                Created by {role.created_by === currentUser?.id ? "you" : "admin"}
              </span>
              <span className="text-muted">
                {new Date(role.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}

        {roles.length === 0 && (
          <div className="empty-state">
            <p>No roles created yet.</p>
            <p className="text-muted">Create your first role to organize document access.</p>
          </div>
        )}
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingRole ? "Edit Role" : "Create Role"}</h3>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Role Name</label>
                <input
                  type="text"
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  disabled={!!editingRole}
                  placeholder="e.g., Engineering, Marketing, Sales"
                />
                {editingRole && (
                  <p className="form-help">Role names cannot be changed after creation</p>
                )}
              </div>

              <div className="form-group">
                <label>Description (Optional)</label>
                <textarea
                  value={formDescription}
                  onChange={e => setFormDescription(e.target.value)}
                  placeholder="Describe what this role represents..."
                  rows={3}
                />
              </div>

              <div className="modal-actions">
                <button className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button
                  className="btn-primary"
                  onClick={() => editingRole ? handleUpdateRole(editingRole.id) : handleCreateRole()}
                  disabled={!formName.trim()}
                >
                  {editingRole ? "Update Role" : "Create Role"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
