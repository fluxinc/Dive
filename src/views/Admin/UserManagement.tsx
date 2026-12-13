import { useEffect, useState } from "react"
import { listUsers, createUsers, updateUser, deleteUser, listRoles, createRole, updateRole, deleteRole } from "../../helper/admin"
import type { User, UserCreateRequest, UserUpdateRequest, Role, RoleCreateRequest, RoleUpdateRequest } from "../../helper/admin"
import MultiSelect from "../../components/MultiSelect"
import Select from "../../components/Select"
import Tooltip from "../../components/Tooltip"

type SortField = "email" | "account_type" | "created_at"
type SortDirection = "asc" | "desc"

type FilterState = {
  accountType: string
  role: string
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [tempPassword, setTempPassword] = useState<string | null>(null)
  const [sortField, setSortField] = useState<SortField | null>(null)
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [filters, setFilters] = useState<FilterState>({ accountType: "", role: "" })

  // Role management state
  const [showRoleModal, setShowRoleModal] = useState(false)
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [roleFormName, setRoleFormName] = useState("")
  const [roleFormDescription, setRoleFormDescription] = useState("")
  const [roleError, setRoleError] = useState("")

  // Form state
  const [formEmail, setFormEmail] = useState("")
  const [emailTags, setEmailTags] = useState<string[]>([])
  const [currentEmailInput, setCurrentEmailInput] = useState("")
  const [formAccountType, setFormAccountType] = useState<"admin" | "document_manager" | "member">("member")
  const [formRoles, setFormRoles] = useState<string[]>([])
  const [userModalError, setUserModalError] = useState("")

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      setError("")
      const [usersData, rolesData] = await Promise.all([
        listUsers(),
        listRoles()
      ])
      setUsers(usersData)
      setRoles(rolesData)
    } catch (err) {
      console.error("Load data error:", err)
      setError("There was an error loading data. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleCreateUser = async () => {
    try {
      setUserModalError("")

      // Add current input as email if it's valid
      if (currentEmailInput.trim() && isValidEmail(currentEmailInput.trim())) {
        addEmailTag(currentEmailInput)
      }

      if (emailTags.length === 0) {
        setUserModalError("Please enter at least one valid email address")
        return
      }

      // Check for existing users
      const existingEmails = users.map(u => u.email.toLowerCase())
      const duplicateEmails = emailTags.filter(email =>
        existingEmails.includes(email.toLowerCase())
      )

      if (duplicateEmails.length > 0) {
        setUserModalError(
          `The following email(s) already exist: ${duplicateEmails.join(", ")}`
        )
        return
      }

      // Build array of user creation requests
      const requests = emailTags.map(email => ({
        email: email,
        account_type: formAccountType,
        roles: formRoles
      }))

      // Create all users in a single API call
      await createUsers(requests)

      // Show success message
      setTempPassword("success")
      await loadData()
      resetForm()
    } catch (err: any) {
      console.error("Create user error:", err)
      const errorMessage = err?.message || "There was an error creating user(s). Please try again."
      setUserModalError(errorMessage)
    }
  }

  const handleUpdateUser = async (userId: string) => {
    if (!editingUser)
      return

    try {
      setUserModalError("")
      const request: UserUpdateRequest = {
        account_type: formAccountType,
        roles: editingUser.account_type === "admin" ? editingUser.roles : formRoles
      }
      await updateUser(userId, request)
      await loadData()
      setEditingUser(null)
      resetForm()
      closeModal()
    } catch (err: any) {
      console.error("Update user error:", err)
      const errorMessage = err?.message || "There was an error updating the user. Please try again."
      setUserModalError(errorMessage)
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
      console.error("Delete user error:", err)
      setError("There was an error deleting the user. Please try again.")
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
    setUserModalError("")
    resetForm()
  }

  const resetForm = () => {
    setFormEmail("")
    setEmailTags([])
    setCurrentEmailInput("")
    setFormAccountType("member")
    setFormRoles([])
    setUserModalError("")
  }

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const addEmailTag = (email: string, forceAdd = false) => {
    const trimmedEmail = email.trim()
    if (trimmedEmail && !emailTags.includes(trimmedEmail)) {
      // Only validate email if not forcing add
      if (forceAdd || isValidEmail(trimmedEmail)) {
        setEmailTags(prev => [...prev, trimmedEmail])
        setCurrentEmailInput("")
      }
    }
  }

  const removeEmailTag = (emailToRemove: string) => {
    setEmailTags(prev => prev.filter(email => email !== emailToRemove))
  }

  const handleEmailInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setCurrentEmailInput(value)

    // Check for separators
    if (/[,;\n]/.test(value)) {
      const parts = value.split(/[,;\n]/)
      const emailToAdd = parts[0].trim()
      if (emailToAdd) {
        addEmailTag(emailToAdd)
      }
    }
  }

  const handleEmailInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      if (currentEmailInput.trim()) {
        addEmailTag(currentEmailInput)
      }
    } else if (e.key === "Backspace" && !currentEmailInput && emailTags.length > 0) {
      // Remove last tag if input is empty and backspace is pressed
      setEmailTags(prev => prev.slice(0, -1))
    }
  }

  const handleEmailInputBlur = () => {
    // Add the current input as a tag when unfocusing, even if invalid
    if (currentEmailInput.trim()) {
      addEmailTag(currentEmailInput, true)
    }
  }

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Same field clicked, toggle direction
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      // New field clicked, set to ascending
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const getFilteredAndSortedUsers = () => {
    let filteredUsers = users

    // Apply filters
    if (filters.accountType) {
      filteredUsers = filteredUsers.filter(user => user.account_type === filters.accountType)
    }
    if (filters.role) {
      filteredUsers = filteredUsers.filter(user => user.roles.includes(filters.role))
    }

    // Apply sorting
    if (!sortField)
      return filteredUsers

    return [...filteredUsers].sort((a, b) => {
      let aValue: string | number
      let bValue: string | number

      switch (sortField) {
        case "email":
          aValue = a.email.toLowerCase()
          bValue = b.email.toLowerCase()
          break
        case "account_type":
          aValue = a.account_type.toLowerCase()
          bValue = b.account_type.toLowerCase()
          break
        case "created_at":
          aValue = new Date(a.created_at).getTime()
          bValue = new Date(b.created_at).getTime()
          break
        default:
          return 0
      }

      if (aValue < bValue)
        return sortDirection === "asc" ? -1 : 1
      if (aValue > bValue)
        return sortDirection === "asc" ? 1 : -1
      return 0
    })
  }

  const getSortIcon = (field: SortField) => {
    if (sortField !== field)
      return ""
    return sortDirection === "asc" ? "↑" : "↓"
  }

  const openFilterModal = () => {
    setShowFilterModal(true)
  }

  const closeFilterModal = () => {
    setShowFilterModal(false)
  }

  const applyFilters = () => {
    closeFilterModal()
  }

  const clearFilters = () => {
    setFilters({ accountType: "", role: "" })
  }

  const hasActiveFilters = () => {
    return filters.accountType !== "" || filters.role !== ""
  }

  // Role management functions
  const handleCreateRole = async () => {
    try {
      setRoleError("")
      const request: RoleCreateRequest = {
        name: roleFormName,
        description: roleFormDescription || undefined
      }
      await createRole(request)
      await loadData()
      closeRoleModal()
    } catch (err: any) {
      console.error("Create role error:", err)
      const errorMessage = err?.message || "There was an error creating the role. Please try again."
      setRoleError(errorMessage)
    }
  }

  const handleUpdateRole = async (roleId: string) => {
    try {
      setRoleError("")
      const request: RoleUpdateRequest = {
        description: roleFormDescription || undefined
      }
      await updateRole(roleId, request)
      await loadData()
      closeRoleModal()
    } catch (err: any) {
      console.error("Update role error:", err)
      const errorMessage = err?.message || "There was an error updating the role. Please try again."
      setRoleError(errorMessage)
    }
  }

  const handleDeleteRole = async (roleId: string, roleName: string) => {
    if (!confirm(`Are you sure you want to delete role "${roleName}"?`)) {
      return
    }

    try {
      setError("")
      await deleteRole(roleId)
      await loadData()
    } catch (err) {
      console.error("Delete role error:", err)
      setError("There was an error deleting the role. Please try again.")
    }
  }

  const openCreateRoleModal = () => {
    resetRoleForm()
    setShowRoleModal(true)
  }

  const openEditRoleModal = (role: Role) => {
    setRoleFormName(role.name)
    setRoleFormDescription(role.description || "")
    setEditingRole(role)
    setShowRoleModal(true)
  }

  const closeRoleModal = () => {
    setShowRoleModal(false)
    setEditingRole(null)
    setRoleError("")
    resetRoleForm()
  }

  const resetRoleForm = () => {
    setRoleFormName("")
    setRoleFormDescription("")
    setRoleError("")
  }

  if (loading) {
    return <div className="loading">Loading users...</div>
  }

  return (
    <div className="admin-layout">
      <div className="user-management">
        {error && <div className="error-message">{error}</div>}

        <div className="management-header">
          <h2>Users</h2>
          <div className="header-actions">
            <button
              className={`btn-secondary ${hasActiveFilters() ? "active-filter" : ""}`}
              onClick={openFilterModal}
            >
              Filter {hasActiveFilters() && "●"}
            </button>
            {hasActiveFilters() && (
              <button className="btn-secondary btn-clear" onClick={clearFilters}>
                Clear
              </button>
            )}
            <button className="btn-primary" onClick={openCreateModal}>
              Invite Users
            </button>
          </div>
        </div>

        <div className="users-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th className="sortable-header" onClick={() => handleSort("email")}>
                  Email {getSortIcon("email")}
                </th>
                <th className="sortable-header" onClick={() => handleSort("account_type")}>
                  Account Type {getSortIcon("account_type")}
                </th>
                <th>Roles</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {getFilteredAndSortedUsers().map(user => (
                <tr key={user.id}>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge badge-${user.account_type}`}>
                      {user.account_type.replace("_", " ")}
                    </span>
                  </td>
                  <td>
                    {user.account_type === "admin" ? (
                      <span className="role-pill role-pill-admin">admin</span>
                    ) : user.roles.length > 0 ? (
                      <div className="role-pills">
                        {user.roles.map((role: string) => (
                          <span key={role} className={`role-pill ${role === "admin" ? "role-pill-admin" : ""}`}>
                            {role}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted">No roles</span>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn-secondary btn-sm"
                      onClick={() => openEditModal(user)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn-secondary btn-sm btn-delete"
                      onClick={() => handleDeleteUser(user.id, user.email)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="role-management">
        <div className="management-header">
          <h2>Roles</h2>
          <button className="btn-primary" onClick={openCreateRoleModal}>
            Create Role
          </button>
        </div>

        <div className="roles-table-container">
          <table className="roles-table">
            <tbody>
              {roles.sort((a, b) => a.name.localeCompare(b.name)).map(role => (
                <tr key={role.id}>
                  <td className="role-name">{role.name}</td>
                  <td className="role-description">
                    {role.description && (
                      <Tooltip content={role.description} side="top">
                        <span className="truncated-description">
                          {role.description}
                        </span>
                      </Tooltip>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn-secondary btn-sm"
                      onClick={() => openEditRoleModal(role)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn-secondary btn-sm btn-delete"
                      onClick={() => handleDeleteRole(role.id, role.name)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {roles.length === 0 && (
            <div className="empty-state">
              <p>No roles created yet.</p>
              <p className="text-muted">Create your first role to organize document access.</p>
            </div>
          )}
        </div>
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingUser ? "Edit User" : "Invite Users"}</h3>
            </div>

            {tempPassword && (
              <div className="temp-password-notice">
                <h4>User Accounts Created</h4>
                <p className="notice-text">
                  The user accounts have been created successfully. Each user has been emailed their temporary password and login instructions.
                </p>
                <button className="btn-primary" onClick={closeModal}>
                  Done
                </button>
              </div>
            )}

            {!tempPassword && (
              <div className="modal-body">
                {userModalError && <div className="error-message">{userModalError}</div>}

                {!editingUser && (
                  <div className="form-group">
                    <label>Email Addresses</label>
                    <div className="email-input-container">
                      <div className="email-tags-container">
                        {emailTags.map((email, index) => (
                          <span key={index} className="email-tag">
                            {email}
                            <button
                              type="button"
                              className="email-tag-remove"
                              onClick={() => removeEmailTag(email)}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                        <input
                          type="text"
                          value={currentEmailInput}
                          onChange={handleEmailInputChange}
                          onKeyDown={handleEmailInputKeyDown}
                          onBlur={handleEmailInputBlur}
                          placeholder={emailTags.length === 0 ? "Enter email addresses..." : ""}
                          className="email-input-field"
                          autoComplete="off"
                          data-lpignore="true"
                          data-1p-ignore="true"
                          data-bitwarden-watching="false"
                          name="invite-addresses"
                          id="invite-addresses"
                        />
                      </div>
                    </div>
                    <p className="form-help">Type email addresses and press Enter, comma, or semicolon to add them</p>
                  </div>
                )}

                <div className="form-group">
                  <label>Account Type</label>
                  <Select
                    options={[
                      { value: "member", label: "Member" },
                      { value: "document_manager", label: "Document Manager" },
                      { value: "admin", label: "Admin" }
                    ]}
                    value={formAccountType}
                    onSelect={(value) => setFormAccountType(value as any)}
                    className="fill account-type-select"
                    size="m"
                  />
                </div>

                {editingUser?.account_type !== "admin" && (
                  <div className="form-group">
                    <label>Roles</label>
                    <MultiSelect
                      options={roles.map(role => ({
                        value: role.name,
                        label: role.name,
                        description: role.description ?? undefined
                      }))}
                      value={formRoles}
                      onChange={setFormRoles}
                      placeholder="Select roles..."
                      disabled={roles.length === 0}
                      className="fill multi-select-trigger"
                    />
                    {roles.length === 0 && (
                      <p className="form-help">No roles available. Create roles first.</p>
                    )}
                  </div>
                )}

                <div className="modal-actions">
                  <button className="btn-secondary" onClick={closeModal}>
                    Cancel
                  </button>
                  <button
                    className="btn-primary"
                    onClick={() => editingUser ? handleUpdateUser(editingUser.id) : handleCreateUser()}
                    disabled={
                      editingUser
                        ? false
                        : (emailTags.length === 0 && !isValidEmail(currentEmailInput.trim())) ||
                          (formAccountType !== "admin" && formRoles.length === 0)
                    }
                  >
                    {editingUser ? "Update User" : "Invite Users"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showFilterModal && (
        <div className="modal-overlay" onClick={closeFilterModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Filter Users</h3>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Account Type</label>
                <select
                  value={filters.accountType}
                  onChange={e => setFilters(prev => ({ ...prev, accountType: e.target.value }))}
                >
                  <option value="">All Account Types</option>
                  <option value="admin">Admin</option>
                  <option value="document_manager">Document Manager</option>
                  <option value="member">Member</option>
                </select>
              </div>

              <div className="form-group">
                <label>Role</label>
                <select
                  value={filters.role}
                  onChange={e => setFilters(prev => ({ ...prev, role: e.target.value }))}
                >
                  <option value="">All Roles</option>
                  {roles.map(role => (
                    <option key={role.id} value={role.name}>{role.name}</option>
                  ))}
                </select>
              </div>

              <div className="modal-actions">
                <button className="btn-secondary" onClick={closeFilterModal}>
                  Cancel
                </button>
                <button className="btn-secondary" onClick={clearFilters}>
                  Clear Filters
                </button>
                <button className="btn-primary" onClick={applyFilters}>
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showRoleModal && (
        <div className="modal-overlay" onClick={closeRoleModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingRole ? "Edit Role" : "Create Role"}</h3>
            </div>

            <div className="modal-body">
              {roleError && <div className="error-message">{roleError}</div>}

              <div className="form-group">
                <label>Role Name</label>
                <input
                  type="text"
                  value={roleFormName}
                  onChange={e => setRoleFormName(e.target.value)}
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
                  value={roleFormDescription}
                  onChange={e => setRoleFormDescription(e.target.value)}
                  placeholder="Describe what this role represents..."
                  rows={3}
                />
              </div>

              <div className="modal-actions">
                <button className="btn-secondary" onClick={closeRoleModal}>
                  Cancel
                </button>
                <button
                  className="btn-primary"
                  onClick={() => editingRole ? handleUpdateRole(editingRole.id) : handleCreateRole()}
                  disabled={!roleFormName.trim()}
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
