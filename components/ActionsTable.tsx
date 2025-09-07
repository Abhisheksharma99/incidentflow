"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { CheckCircle, Circle, Plus, Calendar } from "lucide-react"
import type { Incident } from "@/types/incident"

interface ActionsTableProps {
  incident: Incident
}

export default function ActionsTable({ incident }: ActionsTableProps) {
  const [actions, setActions] = useState([...incident.correctiveActions, ...incident.preventiveActions])

  const toggleAction = (index: number) => {
    const newActions = [...actions]
    const action = newActions[index]
    const isCompleted = action.status === "completed"
    newActions[index] = {
      ...action,
      status: isCompleted ? "pending" : "completed",
      completedAt: isCompleted ? undefined : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setActions(newActions)
  }

  const getActionTypeColor = (type: string) => {
    return type === "corrective"
      ? "bg-blue-100 text-blue-800 border-blue-200"
      : "bg-purple-100 text-purple-800 border-purple-200"
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200"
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
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <CheckCircle className="h-5 w-5 text-emerald-600" />
          <h3 className="text-lg font-semibold text-slate-900">Corrective & Preventive Actions</h3>
        </div>
        <button className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium">
          <Plus className="h-4 w-4" />
          <span>Add Action</span>
        </button>
      </div>

      <div className="space-y-3">
        {actions.map((action, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
            className={`p-4 border rounded-lg transition-all ${
              action.status === "completed" ? "bg-green-50 border-green-200" : "bg-white border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-start space-x-4">
              <button onClick={() => toggleAction(index)} className="flex-shrink-0 mt-1">
                {action.status === "completed" ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-400 hover:text-slate-600" />
                )}
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-2">
                  <h4 className={`font-medium ${action.status === "completed" ? "text-green-900 line-through" : "text-slate-900"}`}>
                    {action.description}
                  </h4>
                  <div className="flex items-center space-x-2 ml-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getActionTypeColor(action.type)}`}
                    >
                      {action.type}
                    </span>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(action.priority)}`}
                    >
                      {action.priority}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-4 text-sm text-slate-600">
                  <div className="flex items-center space-x-1">
                    <span>Assigned to:</span>
                    <span className="font-medium text-slate-900">{action.assignedTo}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>Due:</span>
                    <span className="font-medium text-slate-900">{new Date(action.dueDate).toLocaleDateString()}</span>
                  </div>
                </div>

                {action.notes && (
                  <div className="mt-2 p-2 bg-slate-50 rounded text-sm text-slate-600">
                    <span className="font-medium">Notes:</span> {action.notes}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="pt-4 border-t border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="text-center p-3 bg-slate-50 rounded-lg">
            <div className="text-2xl font-bold text-slate-900">{actions.filter((a) => a.status === "completed").length}</div>
            <div className="text-slate-600">Completed</div>
          </div>
          <div className="text-center p-3 bg-slate-50 rounded-lg">
            <div className="text-2xl font-bold text-slate-900">{actions.filter((a) => a.status !== "completed").length}</div>
            <div className="text-slate-600">Pending</div>
          </div>
          <div className="text-center p-3 bg-slate-50 rounded-lg">
            <div className="text-2xl font-bold text-slate-900">
              {actions.length > 0 ? Math.round((actions.filter((a) => a.status === "completed").length / actions.length) * 100) : 0}%
            </div>
            <div className="text-slate-600">Progress</div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
