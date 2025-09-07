export type UserRole = "admin" | "manager" | "reviewer" | "reporter"

export interface User {
  id: string
  username: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
  department: string
  phone?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  lastLogin?: string
}

export interface UserPermissions {
  canCreateIncidents: boolean
  canViewAllIncidents: boolean
  canEditIncidents: boolean
  canReviewIncidents: boolean
  canApproveIncidents: boolean
  canDeleteIncidents: boolean
  canManageUsers: boolean
  canViewReports: boolean
  canExportData: boolean
}

export const DEFAULT_PERMISSIONS: Record<UserRole, UserPermissions> = {
  admin: {
    canCreateIncidents: true,
    canViewAllIncidents: true,
    canEditIncidents: true,
    canReviewIncidents: true,
    canApproveIncidents: true,
    canDeleteIncidents: true,
    canManageUsers: true,
    canViewReports: true,
    canExportData: true,
  },
  manager: {
    canCreateIncidents: true,
    canViewAllIncidents: true,
    canEditIncidents: true,
    canReviewIncidents: true,
    canApproveIncidents: true,
    canDeleteIncidents: false,
    canManageUsers: false,
    canViewReports: true,
    canExportData: true,
  },
  reviewer: {
    canCreateIncidents: true,
    canViewAllIncidents: true,
    canEditIncidents: false,
    canReviewIncidents: true,
    canApproveIncidents: false,
    canDeleteIncidents: false,
    canManageUsers: false,
    canViewReports: true,
    canExportData: false,
  },
  reporter: {
    canCreateIncidents: true,
    canViewAllIncidents: false,
    canEditIncidents: false,
    canReviewIncidents: false,
    canApproveIncidents: false,
    canDeleteIncidents: false,
    canManageUsers: false,
    canViewReports: false,
    canExportData: false,
  },
}