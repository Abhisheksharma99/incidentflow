"use client"

import { useState } from "react"
import { Filter } from "lucide-react"

interface FilterBarProps {
  onFilter: (status: string, severity: string) => void
}

export default function FilterBar({ onFilter }: FilterBarProps) {
  const [status, setStatus] = useState("all")
  const [severity, setSeverity] = useState("all")

  const handleStatusChange = (newStatus: string) => {
    setStatus(newStatus)
    onFilter(newStatus, severity)
  }

  const handleSeverityChange = (newSeverity: string) => {
    setSeverity(newSeverity)
    onFilter(status, newSeverity)
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Filter className="h-5 w-5 text-slate-400" />
          <span className="text-sm font-medium text-slate-700">Filters:</span>
        </div>

        <div className="flex items-center space-x-2">
          <label className="text-sm text-slate-600">Status:</label>
          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          >
            <option value="all">All</option>
            <option value="open">Open</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <label className="text-sm text-slate-600">Severity:</label>
          <select
            value={severity}
            onChange={(e) => handleSeverityChange(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          >
            <option value="all">All</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>
    </div>
  )
}
