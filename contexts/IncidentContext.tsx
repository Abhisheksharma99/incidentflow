"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import { enhancedIncidents } from "@/data/enhanced-incidents"
import type { Incident, Comment, StatusChange } from "@/types/incident"
import { useAuth } from "./AuthContext"

interface IncidentContextType {
  incidents: Incident[]
  getIncidentById: (id: string) => Incident | undefined
  updateIncident: (id: string, updates: Partial<Incident>) => void
  addComment: (incidentId: string, content: string, isInternal?: boolean) => void
  updateStatus: (incidentId: string, newStatus: Incident["status"], reason?: string) => void
  createIncident: (incident: Omit<Incident, "id" | "createdAt" | "updatedAt">) => string
  getUserIncidents: (userId: string) => Incident[]
  getIncidentsForReview: (reviewerId: string) => Incident[]
}

const IncidentContext = createContext<IncidentContextType | undefined>(undefined)

export function IncidentProvider({ children }: { children: ReactNode }) {
  const [incidents, setIncidents] = useState<Incident[]>(enhancedIncidents)
  const { user } = useAuth()

  const getIncidentById = useCallback((id: string): Incident | undefined => {
    return incidents.find(incident => incident.id === id)
  }, [incidents])

  const updateIncident = useCallback((id: string, updates: Partial<Incident>) => {
    setIncidents(prev => prev.map(incident => 
      incident.id === id 
        ? { ...incident, ...updates, updatedAt: new Date().toISOString(), updatedBy: user?.id || "" }
        : incident
    ))
  }, [user?.id])

  const addComment = useCallback((incidentId: string, content: string, isInternal = false) => {
    if (!user) return

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      content,
      authorId: user.id,
      authorName: `${user.firstName} ${user.lastName}`,
      createdAt: new Date().toISOString(),
      isInternal,
    }

    setIncidents(prev => prev.map(incident => 
      incident.id === incidentId 
        ? { 
            ...incident, 
            comments: [...incident.comments, newComment],
            updatedAt: new Date().toISOString(),
            updatedBy: user.id
          }
        : incident
    ))
  }, [user])

  const updateStatus = useCallback((incidentId: string, newStatus: Incident["status"], reason?: string) => {
    if (!user) return

    const incident = incidents.find(i => i.id === incidentId)
    if (!incident) return

    const statusChange: StatusChange = {
      id: `status-${Date.now()}`,
      from: incident.status,
      to: newStatus,
      changedBy: user.id,
      changedAt: new Date().toISOString(),
      reason,
    }

    const updates: Partial<Incident> = {
      status: newStatus,
      statusHistory: [...incident.statusHistory, statusChange],
    }

    if (newStatus === "resolved") {
      updates.resolvedAt = new Date().toISOString()
    } else if (newStatus === "closed") {
      updates.closedAt = new Date().toISOString()
    }

    updateIncident(incidentId, updates)
  }, [incidents, user, updateIncident])

  const createIncident = useCallback((incidentData: Omit<Incident, "id" | "createdAt" | "updatedAt">): string => {
    if (!user) return ""

    const newId = `incident-${Date.now()}`
    const now = new Date().toISOString()

    const newIncident: Incident = {
      ...incidentData,
      id: newId,
      createdAt: now,
      updatedAt: now,
      createdBy: user.id,
      updatedBy: user.id,
    }

    setIncidents(prev => [newIncident, ...prev])
    return newId
  }, [user])

  const getUserIncidents = useCallback((userId: string): Incident[] => {
    return incidents.filter(incident => 
      incident.reporterId === userId || 
      incident.assignedTo === userId ||
      incident.createdBy === userId
    )
  }, [incidents])

  const getIncidentsForReview = useCallback((reviewerId: string): Incident[] => {
    return incidents.filter(incident => 
      incident.status === "submitted" || 
      (incident.reviewerId === reviewerId && incident.status === "under_review")
    )
  }, [incidents])

  const contextValue = {
    incidents,
    getIncidentById,
    updateIncident,
    addComment,
    updateStatus,
    createIncident,
    getUserIncidents,
    getIncidentsForReview,
  }

  return (
    <IncidentContext.Provider value={contextValue}>
      {children}
    </IncidentContext.Provider>
  )
}

export function useIncidents() {
  const context = useContext(IncidentContext)
  if (context === undefined) {
    throw new Error("useIncidents must be used within an IncidentProvider")
  }
  return context
}
