"use client"

import { motion } from "framer-motion"
import { Download, FileText, Printer } from "lucide-react"
import type { Incident } from "@/types/incident"

interface ReportPreviewProps {
  incident: Incident
}

export default function ReportPreview({ incident }: ReportPreviewProps) {
  const handleDownload = () => {
    const reportData = {
      incident,
      generatedAt: new Date().toISOString(),
      reportType: "incident-analysis",
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], {
      type: "application/json",
    })

    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `incident-report-${incident.ticketNo}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileText className="h-5 w-5 text-emerald-600" />
          <h3 className="text-lg font-semibold text-slate-900">Report Preview</h3>
        </div>
        <div className="flex items-center space-x-2">
          <button className="flex items-center space-x-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors text-sm font-medium">
            <Printer className="h-4 w-4" />
            <span>Print</span>
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium"
          >
            <Download className="h-4 w-4" />
            <span>Download</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-8 shadow-sm">
        {/* Report Header */}
        <div className="text-center mb-8 pb-6 border-b border-slate-200">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">INCIDENT ANALYSIS REPORT</h1>
          <p className="text-slate-600">Ticket No: {incident.ticketNo}</p>
          <p className="text-sm text-slate-500 mt-2">Generated on {new Date().toLocaleDateString()}</p>
        </div>

        {/* Incident Overview */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 border-b border-slate-200 pb-2">
            1. INCIDENT OVERVIEW
          </h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-slate-700">Location:</span>
              <span className="ml-2 text-slate-900">{incident.location}</span>
            </div>
            <div>
              <span className="font-medium text-slate-700">Severity:</span>
              <span className="ml-2 text-slate-900 capitalize">{incident.severity}</span>
            </div>
            <div>
              <span className="font-medium text-slate-700">Incident Time:</span>
              <span className="ml-2 text-slate-900">{new Date(incident.incidentTime).toLocaleString()}</span>
            </div>
            <div>
              <span className="font-medium text-slate-700">Manager:</span>
              <span className="ml-2 text-slate-900">{incident.managerName || "Not assigned"}</span>
            </div>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 border-b border-slate-200 pb-2">
            2. EXECUTIVE SUMMARY
          </h2>
          <div className="space-y-4 text-sm">
            <div>
              <h3 className="font-medium text-slate-700 mb-2">Summary:</h3>
              <p className="text-slate-900 leading-relaxed">{incident.executiveSummary?.summary || "No summary available"}</p>
            </div>
            <div>
              <h3 className="font-medium text-slate-700 mb-2">Business Impact:</h3>
              <p className="text-slate-900 leading-relaxed">{incident.executiveSummary?.businessImpact || "No business impact information available"}</p>
            </div>
            <div>
              <h3 className="font-medium text-slate-700 mb-2">Technical Impact:</h3>
              <p className="text-slate-900 leading-relaxed">{incident.executiveSummary?.technicalImpact || "No technical impact information available"}</p>
            </div>
          </div>
        </div>

        {/* Root Cause Analysis */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 border-b border-slate-200 pb-2">
            3. ROOT CAUSE ANALYSIS
          </h2>
          <div className="space-y-3">
            {incident.rootCauseSteps.map((step, index) => (
              <div key={index} className="text-sm">
                <div className="font-medium text-slate-700 mb-1">
                  Why #{index + 1}: {step.question}
                </div>
                <div className="text-slate-900 ml-4 mb-2">{step.answer}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 border-b border-slate-200 pb-2">
            4. CORRECTIVE & PREVENTIVE ACTIONS
          </h2>
          <div className="space-y-3">
            {[...incident.correctiveActions, ...incident.preventiveActions].map((action, index) => (
              <div key={index} className="text-sm border-l-2 border-slate-200 pl-4">
                <div className="font-medium text-slate-900 mb-1">{action.description}</div>
                <div className="text-slate-600">
                  <span className="capitalize">{action.type}</span> •
                  <span className="ml-1 capitalize">{action.priority} Priority</span> •
                  <span className="ml-1">Assigned to: {action.assignedTo}</span> •
                  <span className="ml-1">Due: {new Date(action.dueDate).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-6 border-t border-slate-200 text-center text-xs text-slate-500">
          <p>This report was generated automatically by the IncidentFlow system.</p>
          <p className="mt-1">For questions or concerns, please contact the incident management team.</p>
        </div>
      </div>
    </motion.div>
  )
}
