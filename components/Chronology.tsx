"use client"

import { motion } from "framer-motion"
import { Clock } from "lucide-react"
import type { ChronologyEntry } from "@/types/incident"

interface ChronologyProps {
  chronology: ChronologyEntry[]
}

export default function Chronology({ chronology }: ChronologyProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center space-x-2 mb-6">
        <Clock className="h-5 w-5 text-emerald-600" />
        <h2 className="text-lg font-semibold text-slate-900">Chronology</h2>
      </div>

      <div className="space-y-4">
        {chronology.map((entry, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1, duration: 0.3 }}
            className="relative"
          >
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-3 h-3 bg-emerald-500 rounded-full mt-2"></div>
                {index < chronology.length - 1 && <div className="w-0.5 h-8 bg-slate-200 ml-1 mt-1"></div>}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-sm font-medium text-slate-900">{entry.time}</span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{entry.description}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
