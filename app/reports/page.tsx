"use client"

import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import {
  BarChart3,
  Download,
  Calendar,
  TrendingUp,
  AlertTriangle,
  Clock,
  CheckCircle,
  FileText,
  PieChart,
  Filter
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useIncidents } from "@/contexts/IncidentContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatDate } from "@/lib/utils"
import type { Incident } from "@/types/incident"

export default function ReportsPage() {
  const { user, hasPermission } = useAuth()
  const { incidents } = useIncidents()
  const [timeRange, setTimeRange] = useState("30d")
  const [reportType, setReportType] = useState("overview")

  const reportData = useMemo(() => {
    const now = new Date()
    const timeRangeMs = timeRange === "7d" ? 7 * 24 * 60 * 60 * 1000 :
                       timeRange === "30d" ? 30 * 24 * 60 * 60 * 1000 :
                       timeRange === "90d" ? 90 * 24 * 60 * 60 * 1000 :
                       365 * 24 * 60 * 60 * 1000

    const filteredIncidents = incidents.filter(incident => 
      new Date(incident.createdAt).getTime() > (now.getTime() - timeRangeMs)
    )

    const totalIncidents = filteredIncidents.length
    const criticalIncidents = filteredIncidents.filter(i => i.severity === "critical").length
    const resolvedIncidents = filteredIncidents.filter(i => i.status === "resolved" || i.status === "closed").length
    const avgResolutionTime = resolvedIncidents > 0 ? 
      filteredIncidents
        .filter(i => i.resolvedAt)
        .reduce((acc, i) => {
          const created = new Date(i.createdAt).getTime()
          const resolved = new Date(i.resolvedAt!).getTime()
          return acc + (resolved - created) / (1000 * 60 * 60)
        }, 0) / resolvedIncidents : 0

    const incidentsByCategory = filteredIncidents.reduce((acc, incident) => {
      acc[incident.category] = (acc[incident.category] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const incidentsBySeverity = filteredIncidents.reduce((acc, incident) => {
      acc[incident.severity] = (acc[incident.severity] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const incidentsByStatus = filteredIncidents.reduce((acc, incident) => {
      acc[incident.status] = (acc[incident.status] || 0) + 1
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
        month: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        count
      }
    }).reverse()

    return {
      totalIncidents,
      criticalIncidents,
      resolvedIncidents,
      avgResolutionTime: Math.round(avgResolutionTime * 10) / 10,
      incidentsByCategory,
      incidentsBySeverity,
      incidentsByStatus,
      monthlyTrend,
      resolutionRate: totalIncidents > 0 ? Math.round((resolvedIncidents / totalIncidents) * 100) : 0
    }
  }, [incidents, timeRange])

  const exportToCSV = () => {
    const csvData = incidents.map(incident => ({
      'Ticket No': incident.ticketNo,
      'Title': incident.title,
      'Category': incident.category,
      'Severity': incident.severity,
      'Status': incident.status,
      'Reporter': incident.reporterName,
      'Created At': formatDate(incident.createdAt),
      'Resolved At': incident.resolvedAt ? formatDate(incident.resolvedAt) : '',
      'Services Affected': incident.servicesAffected.join('; '),
      'Customers Affected': incident.customersAffected || 0
    }))

    const csvHeaders = Object.keys(csvData[0] || {}).join(',')
    const csvRows = csvData.map(row => Object.values(row).map(val => 
      typeof val === 'string' && val.includes(',') ? `"${val}"` : val
    ).join(','))
    
    const csvContent = [csvHeaders, ...csvRows].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `incident_report_${timeRange}_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  if (!user || !hasPermission("canViewReports")) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="text-center">
          <FileText className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Access Denied</h1>
          <p className="text-slate-600">You don&apos;t have permission to view reports.</p>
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
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Reports & Analytics</h1>
              <p className="text-slate-600">Incident management insights and metrics</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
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
            
            <Button onClick={exportToCSV} className="flex items-center space-x-2">
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Total Incidents</p>
                  <p className="text-2xl font-bold text-slate-900">{reportData.totalIncidents}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-red-50 rounded-lg">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Critical Issues</p>
                  <p className="text-2xl font-bold text-slate-900">{reportData.criticalIncidents}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-50 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Resolution Rate</p>
                  <p className="text-2xl font-bold text-slate-900">{reportData.resolutionRate}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-50 rounded-lg">
                  <Clock className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Avg Resolution</p>
                  <p className="text-2xl font-bold text-slate-900">{reportData.avgResolutionTime}h</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts and Analytics */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Incidents by Severity */}
          <Card>
            <CardHeader>
              <CardTitle>Incidents by Severity</CardTitle>
              <CardDescription>Distribution of incidents by severity level</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(reportData.incidentsBySeverity).map(([severity, count]) => (
                  <div key={severity} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${
                        severity === 'critical' ? 'bg-red-500' :
                        severity === 'high' ? 'bg-orange-500' :
                        severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                      }`} />
                      <span className="capitalize">{severity}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold">{count}</span>
                      <div className="w-24 h-2 bg-slate-200 rounded-full">
                        <div 
                          className={`h-2 rounded-full ${
                            severity === 'critical' ? 'bg-red-500' :
                            severity === 'high' ? 'bg-orange-500' :
                            severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${(count / reportData.totalIncidents) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Incidents by Category */}
          <Card>
            <CardHeader>
              <CardTitle>Incidents by Category</CardTitle>
              <CardDescription>Breakdown by incident category</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(reportData.incidentsByCategory).map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between">
                    <span className="capitalize">{category.replace('_', ' ')}</span>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold">{count}</span>
                      <div className="w-24 h-2 bg-slate-200 rounded-full">
                        <div 
                          className="h-2 bg-blue-500 rounded-full"
                          style={{ width: `${(count / reportData.totalIncidents) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Monthly Trend */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Incident Trend</CardTitle>
              <CardDescription>Monthly incident volume over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-end space-x-2 h-32">
                  {reportData.monthlyTrend.map((data, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div 
                        className="w-full bg-blue-500 rounded-t"
                        style={{ 
                          height: `${Math.max((data.count / Math.max(...reportData.monthlyTrend.map(d => d.count))) * 100, 5)}%` 
                        }}
                      />
                      <div className="text-xs text-slate-600 mt-2 text-center">
                        {data.month}
                      </div>
                      <div className="text-sm font-semibold text-slate-900">
                        {data.count}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status Distribution */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Status Distribution</CardTitle>
              <CardDescription>Current status of all incidents in the selected timeframe</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.entries(reportData.incidentsByStatus).map(([status, count]) => (
                  <div key={status} className="text-center p-4 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-slate-900 mb-1">{count}</div>
                    <div className="text-sm text-slate-600 capitalize">{status.replace('_', ' ')}</div>
                    <div className="text-xs text-slate-500">
                      {((count / reportData.totalIncidents) * 100).toFixed(1)}%
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Export Options */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Export Options</CardTitle>
            <CardDescription>Download reports in various formats</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Button variant="outline" onClick={exportToCSV}>
                <Download className="h-4 w-4 mr-2" />
                Export to CSV
              </Button>
              <Button variant="outline" disabled>
                <FileText className="h-4 w-4 mr-2" />
                Generate PDF Report (Coming Soon)
              </Button>
              <Button variant="outline" disabled>
                <BarChart3 className="h-4 w-4 mr-2" />
                Excel Dashboard (Coming Soon)
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}