/**
 * Admin API helper functions
 */

import { authenticatedFetch, User, Role } from "./auth"

// Use relative URLs - Vite dev server proxies /api requests to backend
const API_BASE_URL = ""

// Re-export types for consumers
export type { User, Role } from "./auth"

export interface UserCreateRequest {
  email: string
  account_type: "admin" | "document_manager" | "member"
  roles: string[]
}

export interface InvitationResult {
  email: string
  success: boolean
  user_id: string | null
  temporary_password: string | null
  email_sent: boolean
  error_message: string | null
}

export interface BulkInvitationResponse {
  total: number
  successful: number
  failed: number
  results: InvitationResult[]
}

export interface UserUpdateRequest {
  account_type?: "admin" | "document_manager" | "member"
  roles?: string[]
}

export interface RoleCreateRequest {
  name: string
  description?: string
}

export interface RoleUpdateRequest {
  name?: string
  description?: string
}

// ===========================
// User Management
// ===========================

export const listUsers = async (): Promise<User[]> => {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/users`)

  if (!response.ok) {
    throw new Error("Failed to fetch users")
  }

  return response.json()
}

export const createUsers = async (requests: UserCreateRequest[]): Promise<BulkInvitationResponse> => {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/users/bulk`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ invitations: requests }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || "Failed to create users")
  }

  return response.json()
}

export const updateUser = async (userId: string, request: UserUpdateRequest): Promise<User> => {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/users/${userId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || "Failed to update user")
  }

  return response.json()
}

export const deleteUser = async (userId: string): Promise<void> => {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/users/${userId}`, {
    method: "DELETE",
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || "Failed to delete user")
  }
}

// ===========================
// Role Management
// ===========================

export const listRoles = async (): Promise<Role[]> => {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/roles`)

  if (!response.ok) {
    throw new Error("Failed to fetch roles")
  }

  return response.json()
}

export const createRole = async (request: RoleCreateRequest): Promise<Role> => {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/roles`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || "Failed to create role")
  }

  return response.json()
}

export const updateRole = async (roleId: string, request: RoleUpdateRequest): Promise<Role> => {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/roles/${roleId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || "Failed to update role")
  }

  return response.json()
}

export const deleteRole = async (roleId: string): Promise<void> => {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/roles/${roleId}`, {
    method: "DELETE",
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || "Failed to delete role")
  }
}
