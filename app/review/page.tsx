"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  User,
  Calendar,
  MessageSquare,
  Eye,
  Filter,
  Search,
  FileText
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useIncidents } from "@/contexts/IncidentContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatDateTime, formatRelativeTime, getSeverityColor, getStatusColor } from "@/lib/utils"
import type { Incident } from "@/types/incident"

export default function ReviewQueuePage() {
  const { user, hasPermission } = useAuth()
  const { incidents, getIncidentsForReview, updateStatus } = useIncidents()
  const [searchQuery, setSearchQuery] = useState("")
  const [severityFilter, setSeverityFilter] = useState("all")
  const [sortBy, setSortBy] = useState("newest")

  const reviewQueue = useMemo(() => {
    if (!user || !hasPermission("canReviewIncidents")) {
      return []
    }

    let queue = getIncidentsForReview(user.id)

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      queue = queue.filter(incident => 
        incident.title.toLowerCase().includes(query) ||
        incident.ticketNo.toLowerCase().includes(query) ||
        incident.reporterName.toLowerCase().includes(query)
      )
    }

    // Apply severity filter
    if (severityFilter !== "all") {
      queue = queue.filter(incident => incident.severity === severityFilter)
    }

    // Apply sorting
    queue.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case "oldest":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        case "severity":
          const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 }
          return severityOrder[b.severity as keyof typeof severityOrder] - 
                 severityOrder[a.severity as keyof typeof severityOrder]
        default:
          return 0
      }
    })

    return queue
  }, [user, hasPermission, getIncidentsForReview, searchQuery, severityFilter, sortBy])

  const handleApprove = async (incidentId: string) => {
    const reason = prompt("Please provide a reason for approving this incident:")
    if (reason !== null) {
      updateStatus(incidentId, "approved", reason)
    }
  }

  const handleReject = async (incidentId: string) => {
    const reason = prompt("Please provide a reason for rejecting this incident:")
    if (reason !== null) {
      updateStatus(incidentId, "rejected", reason)
    }
  }

  const handleStartReview = async (incidentId: string) => {
    updateStatus(incidentId, "under_review", "Started review process")
  }

  if (!user || !hasPermission("canReviewIncidents")) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="text-center">
          <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Access Denied</h1>
          <p className="text-slate-600">You don&apos;t have permission to access the review queue.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Review Queue</h1>
              <p className="text-slate-600">
                {reviewQueue.length} incident{reviewQueue.length !== 1 ? 's' : ''} pending review
              </p>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search incidents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="severity">By Severity</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm" onClick={() => {
                  setSearchQuery("")
                  setSeverityFilter("all")
                  setSortBy("newest")
                }}>
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Review Queue */}
        {reviewQueue.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-slate-900 mb-2">All Caught Up!</h2>
              <p className="text-slate-600">
                There are no incidents pending review at the moment.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {reviewQueue.map((incident) => (
              <motion.div
                key={incident.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="grid lg:grid-cols-4 gap-6">
                      {/* Incident Info */}
                      <div className="lg:col-span-2">
                        <div className="flex items-start space-x-4">
                          <div className="p-2 bg-slate-100 rounded-lg">
                            <AlertTriangle className="h-5 w-5 text-slate-600" />
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <Link
                                href={`/incidents/${incident.id}`}
                                className="text-xl font-semibold text-slate-900 hover:text-blue-600 hover:underline"
                              >
                                {incident.title}
                              </Link>
                              
                              <div className="flex items-center space-x-2 ml-4">
                                <Badge className={getSeverityColor(incident.severity)}>
                                  {incident.severity.toUpperCase()}
                                </Badge>
                                <Badge className={getStatusColor(incident.status)}>
                                  {incident.status.replace("_", " ").toUpperCase()}
                                </Badge>
                              </div>
                            </div>
                            
                            <p className="text-slate-600 mb-3 line-clamp-2">
                              {incident.description}
                            </p>
                            
                            <div className="flex items-center space-x-4 text-sm text-slate-500">
                              <div className="flex items-center space-x-1">
                                <span className="font-medium">{incident.ticketNo}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <User className="h-4 w-4" />
                                <span>{incident.reporterName}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Calendar className="h-4 w-4" />
                                <span>{formatRelativeTime(incident.createdAt)}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <MessageSquare className="h-4 w-4" />
                                <span>{incident.comments.length} comments</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Affected Services */}
                      <div>
                        <h4 className="font-medium text-slate-900 mb-2">Affected Services</h4>
                        <div className="flex flex-wrap gap-1">
                          {incident.servicesAffected.slice(0, 3).map((service, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {service}
                            </Badge>
                          ))}
                          {incident.servicesAffected.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{incident.servicesAffected.length - 3} more
                            </Badge>
                          )}
                        </div>
                        
                        {incident.customersAffected && incident.customersAffected > 0 && (
                          <div className="mt-2">
                            <span className="text-sm text-slate-600">
                              {incident.customersAffected.toLocaleString()} customers affected
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col space-y-3">
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          className="w-full"
                        >
                          <Link href={`/incidents/${incident.id}`}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Link>
                        </Button>
                        
                        {incident.status === "submitted" && (
                          <Button
                            onClick={() => handleStartReview(incident.id)}
                            variant="outline"
                            size="sm"
                            className="w-full"
                          >
                            <Clock className="h-4 w-4 mr-2" />
                            Start Review
                          </Button>
                        )}
                        
                        {incident.status === "under_review" && (
                          <div className="flex space-x-2">
                            <Button
                              onClick={() => handleApprove(incident.id)}
                              size="sm"
                              className="flex-1 bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              onClick={() => handleReject(incident.id)}
                              variant="outline"
                              size="sm"
                              className="flex-1 text-red-600 border-red-300 hover:bg-red-50"
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Summary Stats */}
        {reviewQueue.length > 0 && (
          <Card className="mt-8">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Review Queue Summary</h3>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <div className="text-2xl font-bold text-slate-900">
                    {reviewQueue.filter(i => i.status === "submitted").length}
                  </div>
                  <div className="text-sm text-slate-600">Submitted</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {reviewQueue.filter(i => i.status === "under_review").length}
                  </div>
                  <div className="text-sm text-slate-600">Under Review</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">
                    {reviewQueue.filter(i => i.severity === "critical").length}
                  </div>
                  <div className="text-sm text-slate-600">Critical</div>
                </div>
                <div className="text-center p-4 bg-amber-50 rounded-lg">
                  <div className="text-2xl font-bold text-amber-600">
                    {reviewQueue.filter(i => 
                      new Date().getTime() - new Date(i.createdAt).getTime() > 24 * 60 * 60 * 1000
                    ).length}
                  </div>
                  <div className="text-sm text-slate-600">Overdue (&gt;24h)</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </div>
  )
}