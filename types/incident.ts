export type IncidentSeverity = "critical" | "high" | "medium" | "low"
export type IncidentStatus = "draft" | "submitted" | "under_review" | "approved" | "in_progress" | "resolved" | "closed" | "rejected"
export type IncidentCategory = "security" | "network" | "hardware" | "software" | "data" | "service_outage" | "performance" | "other"
export type IncidentPriority = "urgent" | "high" | "medium" | "low"

export interface IncidentAttachment {
  id: string
  filename: string
  fileSize: number
  mimeType: string
  uploadedBy: string
  uploadedAt: string
  url: string
}

export interface Comment {
  id: string
  content: string
  authorId: string
  authorName: string
  createdAt: string
  updatedAt?: string
  isInternal: boolean
}

export interface StatusChange {
  id: string
  from: IncidentStatus
  to: IncidentStatus
  changedBy: string
  changedAt: string
  reason?: string
}

export interface ChronologyEntry {
  id: string
  time: string
  description: string
  addedBy: string
  addedAt: string
}

export interface Observation {
  id: string
  title: string
  description: string
  evidence?: string
  addedBy: string
  addedAt: string
}

export interface RootCauseStep {
  id: string
  question: string
  answer: string
  addedBy: string
  addedAt: string
}

export interface Action {
  id: string
  type: "corrective" | "preventive"
  description: string
  assignedTo: string
  assignedBy: string
  dueDate: string
  priority: "high" | "medium" | "low"
  status: "pending" | "in_progress" | "completed" | "overdue"
  completedAt?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface ExecutiveSummary {
  summary: string
  businessImpact: string
  technicalImpact: string
  resolution: string
  duration: string
  usersAffected: string
  financialImpact: string
  lessonsLearned?: string
  updatedBy: string
  updatedAt: string
}

export interface Incident {
  id: string
  ticketNo: string
  title: string
  description: string
  category: IncidentCategory
  severity: IncidentSeverity
  priority: IncidentPriority
  status: IncidentStatus
  
  // Reporter details
  reporterId: string
  reporterName: string
  reporterEmail: string
  reporterPhone?: string
  
  // Assignment and review
  assignedTo?: string
  reviewerId?: string
  reviewerName?: string
  managerId?: string
  managerName?: string
  
  // Incident details
  incidentTime: string
  detectedAt: string
  reportedAt: string
  location?: string
  servicesAffected: string[]
  customersAffected?: number
  
  // Resolution details
  resolvedAt?: string
  closedAt?: string
  resolutionSummary?: string
  
  // Rich content
  attachments: IncidentAttachment[]
  comments: Comment[]
  statusHistory: StatusChange[]
  chronology: ChronologyEntry[]
  observations: Observation[]
  executiveSummary?: ExecutiveSummary
  rootCauseSteps: RootCauseStep[]
  correctiveActions: Action[]
  preventiveActions: Action[]
  
  // Tags and metadata
  tags: string[]
  isPublic: boolean
  
  // Audit trail
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
}
