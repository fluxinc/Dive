/**
 * Authentication helper functions
 */

// Use relative URLs - Vite dev server proxies /api requests to backend
const API_BASE_URL = ""

export interface User {
  id: string
  email: string
  account_type: "admin" | "document_manager" | "member"
  roles: string[]
  is_temporary_password: boolean
  created_at: string
  updated_at: string
}

export interface LoginResponse {
  token: string
  user: User | null
  requires_password_change: boolean
  first_user: boolean
  signup_token?: string
}

export interface Role {
  id: string
  name: string
  description: string | null
  created_by: string
  created_at: string
}

// Storage keys
const AUTH_TOKEN_KEY = "dive_auth_token"
const AUTH_USER_KEY = "dive_auth_user"

/**
 * Store authentication token and user in localStorage
 */
export const setAuthData = (token: string, user: User): void => {
  localStorage.setItem(AUTH_TOKEN_KEY, token)
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
}

/**
 * Get stored authentication token
 */
export const getAuthToken = (): string | null => {
  return localStorage.getItem(AUTH_TOKEN_KEY)
}

/**
 * Get stored user data
 */
export const getAuthUser = (): User | null => {
  const userStr = localStorage.getItem(AUTH_USER_KEY)
  if (!userStr) return null
  try {
    return JSON.parse(userStr)
  } catch {
    return null
  }
}

/**
 * Clear authentication data
 */
export const clearAuthData = (): void => {
  localStorage.removeItem(AUTH_TOKEN_KEY)
  localStorage.removeItem(AUTH_USER_KEY)
}

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  return getAuthToken() !== null
}

/**
 * Check if user has admin privileges
 */
export const isAdmin = (): boolean => {
  const user = getAuthUser()
  return user?.account_type === "admin"
}

/**
 * Check if user can manage documents (admin or document_manager)
 */
export const canManageDocuments = (): boolean => {
  const user = getAuthUser()
  return user?.account_type === "admin" || user?.account_type === "document_manager"
}

/**
 * Custom error class to include HTTP status code
 */
export class AuthError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "AuthError"
    this.status = status
  }
}

/**
 * Login with email and password
 */
export const login = async (email: string, password: string): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new AuthError(error.detail || "Login failed", response.status)
  }

  const data: LoginResponse = await response.json()

  // Only store auth data if user is present (not first user setup)
  if (data.user && data.token) {
    setAuthData(data.token, data.user)
  }

  return data
}

/**
 * Logout
 */
export const logout = async (): Promise<void> => {
  const token = getAuthToken()
  if (!token) return

  try {
    await fetch(`${API_BASE_URL}/api/auth/logout`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
  } catch (error) {
    console.error("Logout error:", error)
  } finally {
    clearAuthData()
  }
}

/**
 * Change password
 */
export const changePassword = async (
  currentPassword: string | null,
  newPassword: string
): Promise<void> => {
  const token = getAuthToken()
  if (!token) throw new AuthError("Not authenticated", 401)

  const body: { current_password?: string | null; new_password: string } = {
    new_password: newPassword,
  }

  // Only include current_password if it's provided (not empty string or null)
  if (currentPassword && currentPassword.trim()) {
    body.current_password = currentPassword
  }

  const response = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new AuthError(error.detail || "Password change failed", response.status)
  }

  // After password change, all sessions are invalidated
  clearAuthData()
}

/**
 * Get current user info from API
 */
export const getCurrentUser = async (): Promise<User> => {
  const token = getAuthToken()
  if (!token) throw new Error("Not authenticated")

  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    if (response.status === 401) {
      clearAuthData()
    }
    const error = await response.json()
    throw new Error(error.detail || "Failed to get user info")
  }

  const user: User = await response.json()
  // Update local storage with fresh user data
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
  return user
}

/**
 * Fetch with authentication
 */
export const authenticatedFetch = async (
  url: string,
  options: RequestInit = {}
): Promise<Response> => {
  const token = getAuthToken()
  if (!token) throw new Error("Not authenticated")

  const headers = new Headers(options.headers)
  headers.set("Authorization", `Bearer ${token}`)

  const response = await fetch(url, {
    ...options,
    headers,
  })

  if (response.status === 401) {
    clearAuthData()
    throw new Error("Session expired. Please log in again.")
  }

  return response
}

/**
 * Get all roles (for role selection in UI)
 */
export const getRoles = async (): Promise<Role[]> => {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/roles`)

  if (!response.ok) {
    throw new Error("Failed to fetch roles")
  }

  return response.json()
}

/**
 * First user signup
 */
export const firstUserSignup = async (
  organizationName: string,
  email: string,
  password: string
): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE_URL}/api/auth/first-user-signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      organization_name: organizationName,
      email,
      password,
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new AuthError(error.detail || "Signup failed", response.status)
  }

  const data: LoginResponse = await response.json()

  // Store auth data after successful signup
  if (data.user && data.token) {
    setAuthData(data.token, data.user)
  }

  return data
}
