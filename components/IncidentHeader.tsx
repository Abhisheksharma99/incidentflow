"use client"

import { motion } from "framer-motion"
import { Calendar, MapPin, AlertTriangle } from "lucide-react"
import type { Incident } from "@/types/incident"

interface IncidentHeaderProps {
  incident: Incident
}

export default function IncidentHeader({ incident }: IncidentHeaderProps) {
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-xl shadow-sm border border-slate-200 p-6"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{incident.ticketNo}</h1>
              <p className="text-slate-600">{incident.title}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-slate-400" />
              <span className="text-sm text-slate-600">Location:</span>
              <span className="text-sm font-medium text-slate-900">{incident.location}</span>
            </div>

            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span className="text-sm text-slate-600">Time:</span>
              <span className="text-sm font-medium text-slate-900">
                {new Date(incident.incidentTime).toLocaleString()}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-sm text-slate-600">Manager:</span>
              <span className="text-sm font-medium text-slate-900">{incident.managerName || "Not assigned"}</span>
            </div>
          </div>
        </div>

        <div className="ml-6">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getSeverityColor(incident.severity)}`}
          >
            {incident.severity.toUpperCase()}
          </span>
        </div>
      </div>

      {incident.servicesAffected && incident.servicesAffected.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-200">
          <h3 className="text-sm font-medium text-slate-700 mb-2">Services Affected:</h3>
          <div className="flex flex-wrap gap-2">
            {incident.servicesAffected.map((service, index) => (
              <span key={index} className="px-2 py-1 bg-slate-100 text-slate-700 rounded-md text-xs">
                {service}
              </span>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  )
}
