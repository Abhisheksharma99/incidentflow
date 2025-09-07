"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { 
  AlertTriangle, 
  User, 
  ChevronDown, 
  LayoutDashboard, 
  FileText, 
  PlusCircle,
  ClipboardList,
  Settings,
  LogOut,
  Bell
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export default function Header() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const { user, logout, switchRole, hasPermission } = useAuth()
  const pathname = usePathname()

  if (!user) return null

  const navigation = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      show: true,
    },
    {
      name: "Incidents",
      href: "/incidents",
      icon: FileText,
      show: hasPermission("canViewAllIncidents") || hasPermission("canCreateIncidents"),
    },
    {
      name: "Create Incident",
      href: "/incidents/create",
      icon: PlusCircle,
      show: hasPermission("canCreateIncidents"),
    },
    {
      name: "Review Queue",
      href: "/review",
      icon: ClipboardList,
      show: hasPermission("canReviewIncidents"),
    },
    {
      name: "Reports",
      href: "/reports",
      icon: FileText,
      show: hasPermission("canViewReports"),
    },
  ]

  const roleOptions = [
    { value: "admin", label: "Administrator", show: true },
    { value: "manager", label: "Manager", show: true },
    { value: "reviewer", label: "Reviewer", show: true },
    { value: "reporter", label: "Reporter", show: true },
  ]

  return (
    <header className="fixed top-0 left-0 right-0 bg-white border-b border-slate-200 z-50">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <Link href="/dashboard" className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">IncidentFlow</h1>
              <p className="text-xs text-slate-500">Professional Incident Management</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-6">
            {navigation.map((item) => {
              if (!item.show) return null
              
              const isActive = pathname === item.href
              const Icon = item.icon
              
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? "text-emerald-600 bg-emerald-50"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <button className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors">
              <Bell className="h-5 w-5" />
              <Badge className="absolute -top-1 -right-1 h-5 w-5 text-xs p-0 flex items-center justify-center bg-red-500">
                3
              </Badge>
            </button>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center space-x-3 px-4 py-2 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-semibold">
                      {user.firstName[0]}{user.lastName[0]}
                    </span>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-slate-700">{user.firstName} {user.lastName}</p>
                    <p className="text-xs text-slate-500 capitalize">{user.role}</p>
                  </div>
                </div>
                <ChevronDown className="h-4 w-4 text-slate-600" />
              </button>

              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 py-2"
                >
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-sm font-medium text-slate-900">{user.firstName} {user.lastName}</p>
                    <p className="text-sm text-slate-500">{user.email}</p>
                    <p className="text-xs text-slate-400 mt-1">{user.department}</p>
                  </div>

                  <div className="py-2">
                    <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Switch Role (Demo)
                    </div>
                    {roleOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => {
                          switchRole(option.value as any)
                          setIsDropdownOpen(false)
                        }}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 flex items-center space-x-2 ${
                          user.role === option.value ? "text-emerald-600 font-medium bg-emerald-50" : "text-slate-700"
                        }`}
                      >
                        <User className="h-4 w-4" />
                        <span>{option.label}</span>
                        {user.role === option.value && (
                          <div className="w-2 h-2 bg-emerald-500 rounded-full ml-auto" />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 py-2">
                    <button
                      onClick={() => {
                        setIsDropdownOpen(false)
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center space-x-2"
                    >
                      <Settings className="h-4 w-4" />
                      <span>Settings</span>
                    </button>
                    <button
                      onClick={() => {
                        logout()
                        setIsDropdownOpen(false)
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
