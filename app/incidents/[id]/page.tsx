"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useParams } from "next/navigation"
import { motion } from "framer-motion"
import {
  ArrowLeft,
  Edit3,
  MessageSquare,
  Clock,
  User,
  MapPin,
  AlertTriangle,
  CheckCircle,
  XCircle,
  FileText,
  Calendar,
  Eye,
  EyeOff,
  Send,
  Paperclip,
  ChevronDown,
  ChevronUp,
  Save,
  Plus,
  History
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useIncidents } from "@/contexts/IncidentContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatDateTime, formatRelativeTime, getSeverityColor, getStatusColor } from "@/lib/utils"
import ActionsTable from "@/components/ActionsTable"
import type { Incident, IncidentStatus, Comment } from "@/types/incident"

export default function IncidentDetailPage() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const { user, hasPermission } = useAuth()
  const { getIncidentById, addComment, updateStatus, updateIncident } = useIncidents()
  
  const [incident, setIncident] = useState<Incident | null>(null)
  const [newComment, setNewComment] = useState("")
  const [isCommentInternal, setIsCommentInternal] = useState(false)
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)
  const [activeTab, setActiveTab] = useState("details")
  const [expandedSections, setExpandedSections] = useState({
    chronology: true,
    comments: true,
    actions: true,
    history: false
  })

  const incidentId = params.id as string
  
  useEffect(() => {
    const fetchedIncident = getIncidentById(incidentId)
    if (fetchedIncident) {
      setIncident(fetchedIncident)
    } else {
      router.push("/incidents")
    }
  }, [incidentId, getIncidentById, router])

  const handleAddComment = async () => {
    if (!newComment.trim() || !incident) return
    
    setIsSubmittingComment(true)
    try {
      addComment(incident.id, newComment, isCommentInternal)
      setNewComment("")
      
      // Refresh incident data
      const updatedIncident = getIncidentById(incidentId)
      if (updatedIncident) setIncident(updatedIncident)
    } finally {
      setIsSubmittingComment(false)
    }
  }

  const handleStatusChange = async (newStatus: IncidentStatus) => {
    if (!incident) return
    
    const reason = prompt("Please provide a reason for this status change:")
    if (reason !== null) {
      updateStatus(incident.id, newStatus, reason)
      
      // Refresh incident data
      const updatedIncident = getIncidentById(incidentId)
      if (updatedIncident) setIncident(updatedIncident)
    }
  }

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const canEditIncident = hasPermission("canEditIncidents")
  const canChangeStatus = hasPermission("canReviewIncidents") || hasPermission("canApproveIncidents")
  const canViewInternalComments = hasPermission("canReviewIncidents")

  if (!incident || !user) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto"></div>
            <p className="mt-4 text-slate-600">Loading incident details...</p>
          </div>
        </div>
      </div>
    )
  }

  const isCreatedRecently = searchParams?.get("created") === "true"
  const isDraftView = searchParams?.get("draft") === "true"

  return (
    <div className="container mx-auto px-6 py-8 max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              onClick={() => router.back()}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </Button>
            
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <h1 className="text-3xl font-bold text-slate-900">{incident.title}</h1>
                {isDraftView && (
                  <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">
                    Draft
                  </Badge>
                )}
                {isCreatedRecently && (
                  <Badge variant="outline" className="text-green-600 border-green-300 bg-green-50">
                    Just Created
                  </Badge>
                )}
              </div>
              <div className="flex items-center space-x-4 text-sm text-slate-600">
                <span>{incident.ticketNo}</span>
                <span>•</span>
                <span>Created {formatRelativeTime(incident.createdAt)}</span>
                <span>•</span>
                <span>By {incident.reporterName}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            {canChangeStatus && (
              <Select onValueChange={handleStatusChange}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Change Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="submitted">Submit for Review</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            )}
            
            {canEditIncident && (
              <Button variant="outline" className="flex items-center space-x-2">
                <Edit3 className="h-4 w-4" />
                <span>Edit</span>
              </Button>
            )}
          </div>
        </div>

        {/* Status and Severity Cards */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-8 w-8 text-red-500" />
                <div>
                  <p className="text-sm text-slate-600">Severity</p>
                  <Badge className={getSeverityColor(incident.severity)}>
                    {incident.severity.toUpperCase()}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <Clock className="h-8 w-8 text-blue-500" />
                <div>
                  <p className="text-sm text-slate-600">Status</p>
                  <Badge className={getStatusColor(incident.status)}>
                    {incident.status.replace("_", " ").toUpperCase()}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <User className="h-8 w-8 text-green-500" />
                <div>
                  <p className="text-sm text-slate-600">Assigned To</p>
                  <p className="font-medium text-slate-900">
                    {incident.reviewerName || "Unassigned"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <Calendar className="h-8 w-8 text-purple-500" />
                <div>
                  <p className="text-sm text-slate-600">Reported</p>
                  <p className="font-medium text-slate-900">
                    {formatDateTime(incident.reportedAt)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Main Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Incident Details */}
            <Card>
              <CardHeader>
                <CardTitle>Incident Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-medium text-slate-900 mb-2">Description</h4>
                  <p className="text-slate-700 leading-relaxed">{incident.description}</p>
                </div>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">Category</h4>
                    <Badge variant="outline" className="capitalize">
                      {incident.category.replace("_", " ")}
                    </Badge>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">Priority</h4>
                    <Badge variant="outline" className="capitalize">
                      {incident.priority}
                    </Badge>
                  </div>
                  
                  {incident.location && (
                    <div>
                      <h4 className="font-medium text-slate-900 mb-2">Location</h4>
                      <p className="text-slate-600 flex items-center space-x-1">
                        <MapPin className="h-4 w-4" />
                        <span>{incident.location}</span>
                      </p>
                    </div>
                  )}
                  
                  {incident.customersAffected && incident.customersAffected > 0 && (
                    <div>
                      <h4 className="font-medium text-slate-900 mb-2">Customers Affected</h4>
                      <p className="text-slate-600">{incident.customersAffected.toLocaleString()}</p>
                    </div>
                  )}
                </div>
                
                {incident.servicesAffected.length > 0 && (
                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">Affected Services</h4>
                    <div className="flex flex-wrap gap-2">
                      {incident.servicesAffected.map((service, index) => (
                        <Badge key={index} variant="secondary">
                          {service}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Timeline/Chronology */}
            {incident.chronology.length > 0 && (
              <Card>
                <CardHeader 
                  className="cursor-pointer"
                  onClick={() => toggleSection("chronology")}
                >
                  <CardTitle className="flex items-center justify-between">
                    <span>Timeline</span>
                    {expandedSections.chronology ? 
                      <ChevronUp className="h-4 w-4" /> : 
                      <ChevronDown className="h-4 w-4" />
                    }
                  </CardTitle>
                </CardHeader>
                {expandedSections.chronology && (
                  <CardContent>
                    <div className="space-y-4">
                      {incident.chronology.map((entry) => (
                        <div key={entry.id} className="flex space-x-4">
                          <div className="flex-shrink-0 w-16 text-sm font-medium text-slate-600">
                            {entry.time}
                          </div>
                          <div className="flex-1 text-slate-700">
                            {entry.description}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                )}
              </Card>
            )}

            {/* Actions */}
            {(incident.correctiveActions.length > 0 || incident.preventiveActions.length > 0) && (
              <Card>
                <CardHeader 
                  className="cursor-pointer"
                  onClick={() => toggleSection("actions")}
                >
                  <CardTitle className="flex items-center justify-between">
                    <span>Actions</span>
                    {expandedSections.actions ? 
                      <ChevronUp className="h-4 w-4" /> : 
                      <ChevronDown className="h-4 w-4" />
                    }
                  </CardTitle>
                </CardHeader>
                {expandedSections.actions && (
                  <CardContent>
                    <ActionsTable incident={incident} />
                  </CardContent>
                )}
              </Card>
            )}
          </div>

          {/* Right Column - Comments & History */}
          <div className="space-y-6">
            {/* Comments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="h-5 w-5" />
                  <span>Comments ({incident.comments.length})</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Comment Form */}
                <div className="space-y-3">
                  <Textarea
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={3}
                  />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="internal-comment"
                        checked={isCommentInternal}
                        onChange={(e) => setIsCommentInternal(e.target.checked)}
                        className="rounded"
                      />
                      <label htmlFor="internal-comment" className="text-sm text-slate-600 flex items-center space-x-1">
                        {isCommentInternal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        <span>Internal comment</span>
                      </label>
                    </div>
                    <Button
                      onClick={handleAddComment}
                      disabled={!newComment.trim() || isSubmittingComment}
                      size="sm"
                      className="flex items-center space-x-2"
                    >
                      <Send className="h-4 w-4" />
                      <span>{isSubmittingComment ? "Posting..." : "Comment"}</span>
                    </Button>
                  </div>
                </div>

                {/* Comments List */}
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {incident.comments.map((comment) => {
                    const canViewComment = !comment.isInternal || canViewInternalComments
                    
                    if (!canViewComment) return null
                    
                    return (
                      <div
                        key={comment.id}
                        className={`p-3 rounded-lg border ${
                          comment.isInternal 
                            ? "bg-amber-50 border-amber-200" 
                            : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-slate-900">
                              {comment.authorName}
                            </span>
                            {comment.isInternal && (
                              <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-100">
                                Internal
                              </Badge>
                            )}
                          </div>
                          <span className="text-xs text-slate-500">
                            {formatRelativeTime(comment.createdAt)}
                          </span>
                        </div>
                        <p className="text-slate-700 text-sm leading-relaxed">
                          {comment.content}
                        </p>
                      </div>
                    )
                  })}
                  
                  {incident.comments.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                      <MessageSquare className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                      <p>No comments yet. Start the conversation!</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Status History */}
            <Card>
              <CardHeader 
                className="cursor-pointer"
                onClick={() => toggleSection("history")}
              >
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <History className="h-5 w-5" />
                    <span>Status History</span>
                  </div>
                  {expandedSections.history ? 
                    <ChevronUp className="h-4 w-4" /> : 
                    <ChevronDown className="h-4 w-4" />
                  }
                </CardTitle>
              </CardHeader>
              {expandedSections.history && (
                <CardContent>
                  <div className="space-y-3">
                    {incident.statusHistory.map((change) => (
                      <div key={change.id} className="border-l-2 border-slate-200 pl-4 pb-3">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center space-x-2">
                            <Badge className={getStatusColor(change.to)} variant="outline">
                              {change.to.replace("_", " ")}
                            </Badge>
                            <span className="text-sm text-slate-500">from</span>
                            <Badge className={getStatusColor(change.from)} variant="outline">
                              {change.from.replace("_", " ")}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-xs text-slate-500">
                          {formatDateTime(change.changedAt)} by {change.changedBy}
                        </p>
                        {change.reason && (
                          <p className="text-sm text-slate-600 mt-1 italic">
                            &ldquo;{change.reason}&rdquo;
                          </p>
                        )}
                      </div>
                    ))}
                    
                    {incident.statusHistory.length === 0 && (
                      <p className="text-center py-4 text-slate-500">
                        No status changes yet.
                      </p>
                    )}
                  </div>
                </CardContent>
              )}
            </Card>

            {/* Reporter Info */}
            <Card>
              <CardHeader>
                <CardTitle>Reporter Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-slate-600">Name:</span>
                    <p className="font-medium">{incident.reporterName}</p>
                  </div>
                  <div>
                    <span className="text-sm text-slate-600">Email:</span>
                    <p className="font-medium">{incident.reporterEmail}</p>
                  </div>
                  {incident.reporterPhone && (
                    <div>
                      <span className="text-sm text-slate-600">Phone:</span>
                      <p className="font-medium">{incident.reporterPhone}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-sm text-slate-600">Reported:</span>
                    <p className="font-medium">{formatDateTime(incident.reportedAt)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
