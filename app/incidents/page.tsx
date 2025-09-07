"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  Search,
  Filter,
  SortAsc,
  SortDesc,
  Plus,
  Eye,
  Calendar,
  User,
  AlertTriangle,
  Clock,
  MoreHorizontal
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useIncidents } from "@/contexts/IncidentContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatDate, formatRelativeTime, getSeverityColor, getStatusColor } from "@/lib/utils"
import type { Incident, IncidentStatus, IncidentSeverity, IncidentCategory } from "@/types/incident"

type SortField = "createdAt" | "updatedAt" | "severity" | "status" | "title"
type SortDirection = "asc" | "desc"

const statusOptions = [
  { value: "all", label: "All Statuses" },
  { value: "draft", label: "Draft" },
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under Review" },
  { value: "approved", label: "Approved" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
  { value: "rejected", label: "Rejected" },
]

const severityOptions = [
  { value: "all", label: "All Severities" },
  { value: "critical", label: "Critical" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
]

const categoryOptions = [
  { value: "all", label: "All Categories" },
  { value: "security", label: "Security" },
  { value: "network", label: "Network" },
  { value: "hardware", label: "Hardware" },
  { value: "software", label: "Software" },
  { value: "data", label: "Data" },
  { value: "service_outage", label: "Service Outage" },
  { value: "performance", label: "Performance" },
  { value: "other", label: "Other" },
]

export default function IncidentsPage() {
  const { user, hasPermission } = useAuth()
  const { incidents } = useIncidents()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [severityFilter, setSeverityFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [sortField, setSortField] = useState<SortField>("createdAt")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")
  const [showFilters, setShowFilters] = useState(false)

  const filteredAndSortedIncidents = useMemo(() => {
    let filtered = incidents.filter(incident => {
      // Permission check - reporters can only see their own incidents unless they have broader permissions
      if (!hasPermission("canViewAllIncidents")) {
        if (incident.reporterId !== user?.id && incident.assignedTo !== user?.id) {
          return false
        }
      }

      // Search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const searchableText = `
          ${incident.title} 
          ${incident.description} 
          ${incident.ticketNo}
          ${incident.reporterName}
          ${incident.servicesAffected.join(" ")}
          ${incident.tags.join(" ")}
        `.toLowerCase()
        
        if (!searchableText.includes(query)) {
          return false
        }
      }

      // Status filter
      if (statusFilter !== "all" && incident.status !== statusFilter) {
        return false
      }

      // Severity filter
      if (severityFilter !== "all" && incident.severity !== severityFilter) {
        return false
      }

      // Category filter
      if (categoryFilter !== "all" && incident.category !== categoryFilter) {
        return false
      }

      return true
    })

    // Sorting
    filtered.sort((a, b) => {
      let aValue: any, bValue: any

      switch (sortField) {
        case "createdAt":
        case "updatedAt":
          aValue = new Date(a[sortField]).getTime()
          bValue = new Date(b[sortField]).getTime()
          break
        case "severity":
          const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 }
          aValue = severityOrder[a.severity as keyof typeof severityOrder]
          bValue = severityOrder[b.severity as keyof typeof severityOrder]
          break
        case "status":
          aValue = a.status
          bValue = b.status
          break
        case "title":
          aValue = a.title.toLowerCase()
          bValue = b.title.toLowerCase()
          break
        default:
          aValue = a[sortField]
          bValue = b[sortField]
      }

      if (sortDirection === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
      }
    })

    return filtered
  }, [incidents, searchQuery, statusFilter, severityFilter, categoryFilter, sortField, sortDirection, user?.id, hasPermission])

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("desc")
    }
  }

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return null
    return sortDirection === "asc" ? 
      <SortAsc className="h-4 w-4 ml-1" /> : 
      <SortDesc className="h-4 w-4 ml-1" />
  }

  const clearFilters = () => {
    setSearchQuery("")
    setStatusFilter("all")
    setSeverityFilter("all")
    setCategoryFilter("all")
  }

  const hasActiveFilters = searchQuery || statusFilter !== "all" || severityFilter !== "all" || categoryFilter !== "all"

  return (
    <div className="container mx-auto px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Incidents</h1>
            <p className="text-slate-600">
              {filteredAndSortedIncidents.length} incident{filteredAndSortedIncidents.length !== 1 ? 's' : ''} found
            </p>
          </div>
          
          {hasPermission("canCreateIncidents") && (
            <Button asChild className="mt-4 sm:mt-0">
              <Link href="/incidents/create">
                <Plus className="h-4 w-4 mr-2" />
                New Incident
              </Link>
            </Button>
          )}
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search incidents by title, description, ticket number, or reporter..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Filter Toggle */}
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center space-x-2"
                >
                  <Filter className="h-4 w-4" />
                  <span>Filters</span>
                  {hasActiveFilters && (
                    <Badge variant="secondary" className="ml-2 px-2 py-0.5 text-xs">
                      Active
                    </Badge>
                  )}
                </Button>

                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    Clear filters
                  </Button>
                )}
              </div>

              {/* Filter Controls */}
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-200"
                >
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-2 block">Status</label>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {statusOptions.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-2 block">Severity</label>
                    <Select value={severityFilter} onValueChange={setSeverityFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {severityOptions.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-2 block">Category</label>
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categoryOptions.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </motion.div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Incidents Table */}
        <Card>
          <CardContent className="p-0">
            {/* Table Header */}
            <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">
              <div className="grid grid-cols-12 gap-4 items-center text-sm font-medium text-slate-600">
                <div className="col-span-4">
                  <button
                    onClick={() => toggleSort("title")}
                    className="flex items-center hover:text-slate-900"
                  >
                    Incident
                    {getSortIcon("title")}
                  </button>
                </div>
                <div className="col-span-2">
                  <button
                    onClick={() => toggleSort("severity")}
                    className="flex items-center hover:text-slate-900"
                  >
                    Severity
                    {getSortIcon("severity")}
                  </button>
                </div>
                <div className="col-span-2">
                  <button
                    onClick={() => toggleSort("status")}
                    className="flex items-center hover:text-slate-900"
                  >
                    Status
                    {getSortIcon("status")}
                  </button>
                </div>
                <div className="col-span-2">Reporter</div>
                <div className="col-span-1">
                  <button
                    onClick={() => toggleSort("createdAt")}
                    className="flex items-center hover:text-slate-900"
                  >
                    Created
                    {getSortIcon("createdAt")}
                  </button>
                </div>
                <div className="col-span-1">Actions</div>
              </div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-slate-200">
              {filteredAndSortedIncidents.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <AlertTriangle className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-slate-900 mb-2">No incidents found</h3>
                  <p className="text-slate-500 mb-6">
                    {hasActiveFilters 
                      ? "Try adjusting your search criteria or filters"
                      : "Get started by reporting your first incident"
                    }
                  </p>
                  {hasPermission("canCreateIncidents") && (
                    <Button asChild>
                      <Link href="/incidents/create">
                        <Plus className="h-4 w-4 mr-2" />
                        Create New Incident
                      </Link>
                    </Button>
                  )}
                </div>
              ) : (
                filteredAndSortedIncidents.map((incident) => (
                  <motion.div
                    key={incident.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="px-6 py-4 hover:bg-slate-50 transition-colors"
                  >
                    <div className="grid grid-cols-12 gap-4 items-center">
                      <div className="col-span-4">
                        <div>
                          <Link
                            href={`/incidents/${incident.id}`}
                            className="font-medium text-slate-900 hover:text-blue-600 hover:underline"
                          >
                            {incident.title}
                          </Link>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="text-sm text-slate-500">{incident.ticketNo}</span>
                            <Badge variant="outline" className="text-xs px-2 py-0.5">
                              {incident.category.replace("_", " ")}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      <div className="col-span-2">
                        <Badge className={getSeverityColor(incident.severity)} variant="outline">
                          {incident.severity}
                        </Badge>
                      </div>

                      <div className="col-span-2">
                        <Badge className={getStatusColor(incident.status)} variant="outline">
                          {incident.status.replace("_", " ")}
                        </Badge>
                      </div>

                      <div className="col-span-2">
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center">
                            <User className="h-3 w-3 text-slate-600" />
                          </div>
                          <span className="text-sm text-slate-600 truncate">
                            {incident.reporterName}
                          </span>
                        </div>
                      </div>

                      <div className="col-span-1">
                        <div className="text-sm text-slate-500">
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-3 w-3" />
                            <span>{formatDate(incident.createdAt)}</span>
                          </div>
                          <div className="flex items-center space-x-1 mt-1">
                            <Clock className="h-3 w-3" />
                            <span>{formatRelativeTime(incident.createdAt)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="col-span-1">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            asChild
                          >
                            <Link href={`/incidents/${incident.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Results Summary */}
        {filteredAndSortedIncidents.length > 0 && (
          <div className="mt-6 text-center text-sm text-slate-500">
            Showing {filteredAndSortedIncidents.length} of {incidents.length} total incidents
          </div>
        )}
      </motion.div>
    </div>
  )
}