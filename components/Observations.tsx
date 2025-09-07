"use client"

import { motion } from "framer-motion"
import { Eye } from "lucide-react"
import type { Incident } from "@/types/incident"

interface ObservationsProps {
  incident: Incident
}

export default function Observations({ incident }: ObservationsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex items-center space-x-2 mb-6">
        <Eye className="h-5 w-5 text-emerald-600" />
        <h3 className="text-lg font-semibold text-slate-900">Observations</h3>
      </div>

      <div className="space-y-4">
        {incident.observations.map((observation, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1, duration: 0.3 }}
            className="p-4 bg-slate-50 rounded-lg border border-slate-200"
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center mt-0.5">
                <span className="text-xs font-medium text-emerald-600">{index + 1}</span>
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-slate-900 mb-2">{observation.title}</h4>
                <p className="text-slate-600 text-sm leading-relaxed">{observation.description}</p>
                {observation.evidence && (
                  <div className="mt-3 p-3 bg-white rounded border border-slate-200">
                    <p className="text-xs font-medium text-slate-700 mb-1">Evidence:</p>
                    <p className="text-xs text-slate-600">{observation.evidence}</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="pt-4 border-t border-slate-200">
        <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium">
          Add Observation
        </button>
      </div>
    </motion.div>
  )
}
