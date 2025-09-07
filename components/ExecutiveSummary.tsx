"use client"

import { motion } from "framer-motion"
import { FileText } from "lucide-react"
import type { Incident } from "@/types/incident"

interface ExecutiveSummaryProps {
  incident: Incident
}

export default function ExecutiveSummary({ incident }: ExecutiveSummaryProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex items-center space-x-2 mb-6">
        <FileText className="h-5 w-5 text-emerald-600" />
        <h3 className="text-lg font-semibold text-slate-900">Executive Summary</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Incident Summary</label>
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
              <p className="text-slate-900">{incident.executiveSummary?.summary || "No summary available"}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Business Impact</label>
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
              <p className="text-slate-900">{incident.executiveSummary?.businessImpact || "No business impact information available"}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Technical Impact</label>
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
              <p className="text-slate-900">{incident.executiveSummary?.technicalImpact || "No technical impact information available"}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Resolution Summary</label>
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
              <p className="text-slate-900">{incident.executiveSummary?.resolution || "No resolution information available"}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-slate-600">Duration:</span>
            <span className="ml-2 font-medium text-slate-900">{incident.executiveSummary?.duration || "N/A"}</span>
          </div>
          <div>
            <span className="text-slate-600">Users Affected:</span>
            <span className="ml-2 font-medium text-slate-900">{incident.executiveSummary?.usersAffected || "N/A"}</span>
          </div>
          <div>
            <span className="text-slate-600">Financial Impact:</span>
            <span className="ml-2 font-medium text-slate-900">{incident.executiveSummary?.financialImpact || "N/A"}</span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
