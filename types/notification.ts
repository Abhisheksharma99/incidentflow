export type NotificationType = 
  | "incident_created"
  | "incident_assigned"
  | "incident_status_changed"
  | "incident_comment_added"
  | "incident_escalated"
  | "action_assigned"
  | "action_due_soon"
  | "action_overdue"
  | "review_required"
  | "approval_required"

export type NotificationPriority = "low" | "medium" | "high" | "urgent"

export interface Notification {
  id: string
  type: NotificationType
  title: string
  message: string
  priority: NotificationPriority
  recipientId: string
  recipientEmail: string
  relatedIncidentId?: string
  relatedActionId?: string
  isRead: boolean
  isEmailSent: boolean
  createdAt: string
  readAt?: string
  actionUrl?: string
  metadata?: Record<string, any>
}

export interface NotificationPreferences {
  userId: string
  emailNotifications: boolean
  inAppNotifications: boolean
  notificationTypes: {
    [K in NotificationType]: {
      email: boolean
      inApp: boolean
      immediate: boolean
    }
  }
}