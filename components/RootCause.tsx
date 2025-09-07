"use client"

import { motion } from "framer-motion"
import { ArrowDown, Target } from "lucide-react"
import type { Incident } from "@/types/incident"

interface RootCauseProps {
  incident: Incident
}

export default function RootCause({ incident }: RootCauseProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex items-center space-x-2 mb-6">
        <Target className="h-5 w-5 text-emerald-600" />
        <h3 className="text-lg font-semibold text-slate-900">5-Why Root Cause Analysis</h3>
      </div>

      <div className="space-y-4">
        {incident.rootCauseSteps.map((step, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1, duration: 0.3 }}
            className="relative"
          >
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-emerald-600">{index + 1}</span>
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="p-4 bg-white border border-slate-200 rounded-lg">
                  <div className="mb-2">
                    <span className="text-sm font-medium text-slate-700">Why #{index + 1}:</span>
                  </div>
                  <p className="text-slate-900 mb-3">{step.question}</p>
                  <div className="p-3 bg-slate-50 rounded border border-slate-200">
                    <p className="text-sm text-slate-700">{step.answer}</p>
                  </div>
                </div>
              </div>
            </div>

            {index < incident.rootCauseSteps.length - 1 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: (index + 1) * 0.1, duration: 0.3 }}
                className="flex justify-center my-4"
              >
                <div className="p-2 bg-emerald-100 rounded-full">
                  <ArrowDown className="h-4 w-4 text-emerald-600" />
                </div>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      <div className="pt-6 border-t border-slate-200">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <h4 className="font-medium text-red-900 mb-2">Root Cause Identified:</h4>
          <p className="text-red-800 text-sm">{incident.rootCauseSteps[incident.rootCauseSteps.length - 1]?.answer}</p>
        </div>
      </div>
    </motion.div>
  )
}
