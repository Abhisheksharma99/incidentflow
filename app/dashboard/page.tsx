"use client"

import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { 
  AlertTriangle, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  Users, 
  DollarSign,
  Calendar,
  Filter,
  BarChart3
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useIncidents } from "@/contexts/IncidentContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatRelativeTime, getSeverityColor, getStatusColor } from "@/lib/utils"
import type { DashboardMetrics, KPICard, TimeRange } from "@/types/dashboard"

export default function Dashboard() {
  const { user, hasPermission } = useAuth()
  const { incidents, getUserIncidents, getIncidentsForReview } = useIncidents()
  const [timeRange, setTimeRange] = useState("30d")

  const metrics = useMemo((): DashboardMetrics => {
    const now = new Date()
    const timeRangeMs = timeRange === "7d" ? 7 * 24 * 60 * 60 * 1000 :
                       timeRange === "30d" ? 30 * 24 * 60 * 60 * 1000 :
                       timeRange === "90d" ? 90 * 24 * 60 * 60 * 1000 :
                       365 * 24 * 60 * 60 * 1000

    const filteredIncidents = incidents.filter(incident => 
      new Date(incident.createdAt).getTime() > (now.getTime() - timeRangeMs)
    )

    const totalIncidents = filteredIncidents.length
    const openIncidents = filteredIncidents.filter(i => !["resolved", "closed"].includes(i.status)).length
    const criticalIncidents = filteredIncidents.filter(i => i.severity === "critical").length
    const resolvedIncidents = filteredIncidents.filter(i => i.status === "resolved" || i.status === "closed").length

    const resolvedWithTime = filteredIncidents.filter(i => i.resolvedAt).map(i => {
      const created = new Date(i.createdAt).getTime()
      const resolved = new Date(i.resolvedAt!).getTime()
      return (resolved - created) / (1000 * 60 * 60)
    })
    
    const avgResolutionTime = resolvedWithTime.length > 0 
      ? resolvedWithTime.reduce((a, b) => a + b, 0) / resolvedWithTime.length 
      : 0

    const incidentsByStatus = filteredIncidents.reduce((acc, incident) => {
      acc[incident.status] = (acc[incident.status] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const incidentsBySeverity = filteredIncidents.reduce((acc, incident) => {
      acc[incident.severity] = (acc[incident.severity] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const incidentsByCategory = filteredIncidents.reduce((acc, incident) => {
      acc[incident.category] = (acc[incident.category] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const monthlyTrend = Array.from({ length: 6 }, (_, i) => {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0)
      const count = incidents.filter(incident => {
        const date = new Date(incident.createdAt)
        return date >= monthStart && date <= monthEnd
      }).length
      return {
        month: monthStart.toLocaleDateString('en-US', { month: 'short' }),
        count
      }
    }).reverse()

    const serviceCount = incidents.reduce((acc, incident) => {
      incident.servicesAffected.forEach(service => {
        acc[service] = (acc[service] || 0) + 1
      })
      return acc
    }, {} as Record<string, number>)

    const topAffectedServices = Object.entries(serviceCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([service, count]) => ({ service, count }))

    const overdueActions = incidents.reduce((count, incident) => {
      const overdue = [...incident.correctiveActions, ...incident.preventiveActions]
        .filter(action => action.status !== "completed" && new Date(action.dueDate) < now)
      return count + overdue.length
    }, 0)

    const pendingReviews = incidents.filter(i => i.status === "submitted" || i.status === "under_review").length

    return {
      totalIncidents,
      openIncidents,
      criticalIncidents,
      resolvedIncidents,
      avgResolutionTime,
      incidentsByStatus,
      incidentsBySeverity,
      incidentsByCategory,
      monthlyTrend,
      topAffectedServices,
      overdueActions,
      pendingReviews
    }
  }, [incidents, timeRange])

  const kpiCards: KPICard[] = [
    {
      id: "total",
      title: "Total Incidents",
      value: metrics.totalIncidents,
      unit: "",
      icon: "AlertTriangle",
      color: "blue",
      trend: "up",
      trendPercentage: 12
    },
    {
      id: "open",
      title: "Open Incidents",
      value: metrics.openIncidents,
      unit: "",
      icon: "Clock",
      color: "yellow",
      trend: "down",
      trendPercentage: 5
    },
    {
      id: "critical",
      title: "Critical Issues",
      value: metrics.criticalIncidents,
      unit: "",
      icon: "AlertTriangle", 
      color: "red",
      trend: "stable"
    },
    {
      id: "resolved",
      title: "Resolved",
      value: metrics.resolvedIncidents,
      unit: "",
      icon: "CheckCircle",
      color: "green",
      trend: "up",
      trendPercentage: 18
    },
    {
      id: "avgTime",
      title: "Avg Resolution Time",
      value: Math.round(metrics.avgResolutionTime * 10) / 10,
      unit: "hrs",
      icon: "Clock",
      color: "purple",
      trend: "down",
      trendPercentage: 15
    },
    {
      id: "reviews",
      title: "Pending Reviews",
      value: metrics.pendingReviews,
      unit: "",
      icon: "Users",
      color: "teal",
      trend: "up",
      trendPercentage: 3
    }
  ]

  const userSpecificIncidents = user ? getUserIncidents(user.id) : []
  const reviewQueue = user ? getIncidentsForReview(user.id) : []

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
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Welcome back, {user?.firstName}
            </h1>
            <p className="text-slate-600">
              Here&apos;s what&apos;s happening with your incidents today.
            </p>
          </div>
          
          <div className="flex items-center space-x-4 mt-4 sm:mt-0">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
                <SelectItem value="1y">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <BarChart3 className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
          {kpiCards.map((kpi) => (
            <motion.div
              key={kpi.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, duration: 0.3 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-600">{kpi.title}</p>
                      <div className="flex items-baseline space-x-1">
                        <p className="text-2xl font-bold text-slate-900">
                          {kpi.value}
                        </p>
                        {kpi.unit && (
                          <p className="text-sm text-slate-500">{kpi.unit}</p>
                        )}
                      </div>
                    </div>
                    <div className={`p-2 rounded-lg bg-${kpi.color}-50`}>
                      {kpi.icon === "AlertTriangle" && <AlertTriangle className={`h-4 w-4 text-${kpi.color}-600`} />}
                      {kpi.icon === "Clock" && <Clock className={`h-4 w-4 text-${kpi.color}-600`} />}
                      {kpi.icon === "CheckCircle" && <CheckCircle className={`h-4 w-4 text-${kpi.color}-600`} />}
                      {kpi.icon === "Users" && <Users className={`h-4 w-4 text-${kpi.color}-600`} />}
                    </div>
                  </div>
                  {kpi.trend && kpi.trendPercentage && (
                    <div className="flex items-center mt-4 text-sm">
                      <TrendingUp className={`h-3 w-3 mr-1 ${
                        kpi.trend === "up" ? "text-green-600" : 
                        kpi.trend === "down" ? "text-red-600" : "text-slate-400"
                      }`} />
                      <span className={`${
                        kpi.trend === "up" ? "text-green-600" : 
                        kpi.trend === "down" ? "text-red-600" : "text-slate-400"
                      }`}>
                        {kpi.trendPercentage}% from last period
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recent Incidents */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Recent Incidents
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/incidents">View All</Link>
                  </Button>
                </CardTitle>
                <CardDescription>
                  Latest incidents requiring attention
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {incidents.slice(0, 5).map((incident) => (
                    <div key={incident.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="flex items-center space-x-4">
                        <div>
                          <Badge className={getSeverityColor(incident.severity)}>
                            {incident.severity}
                          </Badge>
                        </div>
                        <div>
                          <h4 className="font-medium text-slate-900">{incident.title}</h4>
                          <p className="text-sm text-slate-600">{incident.ticketNo}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={getStatusColor(incident.status)}>
                          {incident.status.replace("_", " ")}
                        </Badge>
                        <p className="text-xs text-slate-500 mt-1">
                          {formatRelativeTime(incident.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {hasPermission("canCreateIncidents") && (
                  <Button className="w-full" asChild>
                    <Link href="/incidents/create">Report New Incident</Link>
                  </Button>
                )}
                {hasPermission("canReviewIncidents") && reviewQueue.length > 0 && (
                  <Button variant="outline" className="w-full" asChild>
                    <Link href="/review">
                      Review Queue ({reviewQueue.length})
                    </Link>
                  </Button>
                )}
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/incidents">Browse All Incidents</Link>
                </Button>
              </CardContent>
            </Card>

            {/* My Incidents */}
            {userSpecificIncidents.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>My Incidents</CardTitle>
                  <CardDescription>
                    Incidents assigned to you or reported by you
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {userSpecificIncidents.slice(0, 3).map((incident) => (
                      <div key={incident.id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <Badge className={getSeverityColor(incident.severity)} variant="outline">
                            {incident.severity}
                          </Badge>
                          <Badge className={getStatusColor(incident.status)} variant="outline">
                            {incident.status.replace("_", " ")}
                          </Badge>
                        </div>
                        <h5 className="font-medium text-sm text-slate-900 mb-1">
                          {incident.title}
                        </h5>
                        <p className="text-xs text-slate-500">
                          {incident.ticketNo} • {formatRelativeTime(incident.createdAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* System Status */}
            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Critical Issues</span>
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${
                        metrics.criticalIncidents === 0 ? "bg-green-500" : 
                        metrics.criticalIncidents <= 2 ? "bg-yellow-500" : "bg-red-500"
                      }`} />
                      <span className="text-sm font-medium">
                        {metrics.criticalIncidents === 0 ? "All Clear" :
                         metrics.criticalIncidents <= 2 ? "Elevated" : "Critical"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Overdue Actions</span>
                    <span className={`text-sm font-medium ${
                      metrics.overdueActions === 0 ? "text-green-600" : "text-red-600"
                    }`}>
                      {metrics.overdueActions}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Avg Response Time</span>
                    <span className="text-sm font-medium text-slate-900">
                      {Math.round(metrics.avgResolutionTime * 10) / 10}h
                    </span>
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
