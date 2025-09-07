"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Eye, Edit } from "lucide-react"
import type { Incident } from "@/types/incident"

interface IncidentTableProps {
  incidents: Incident[]
}

export default function IncidentTable({ incidents }: IncidentTableProps) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-800 border-red-200"
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "low":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-slate-100 text-slate-800 border-slate-200"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "investigating":
        return "bg-purple-100 text-purple-800 border-purple-200"
      case "resolved":
        return "bg-green-100 text-green-800 border-green-200"
      case "closed":
        return "bg-slate-100 text-slate-800 border-slate-200"
      default:
        return "bg-slate-100 text-slate-800 border-slate-200"
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left py-4 px-6 font-semibold text-slate-900">Ticket No</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-900">Summary</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-900">Severity</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-900">Status</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-900">Location</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            {incidents.map((incident, index) => (
              <motion.tr
                key={incident.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
                className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
              >
                <td className="py-4 px-6">
                  <span className="font-mono text-sm font-medium text-slate-900">{incident.ticketNo}</span>
                </td>
                <td className="py-4 px-6">
                  <div className="max-w-xs">
                    <p className="text-slate-900 font-medium truncate">{incident.title}</p>
                    <p className="text-sm text-slate-500 mt-1">
                      {new Date(incident.incidentTime).toLocaleDateString()}
                    </p>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getSeverityColor(incident.severity)}`}
                  >
                    {incident.severity}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(incident.status)}`}
                  >
                    {incident.status}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <span className="text-slate-600">{incident.location}</span>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center space-x-2">
                    <Link
                      href={`/incidents/${incident.id}`}
                      className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <Edit className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
