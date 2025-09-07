"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { motion } from "framer-motion"
import {
  AlertTriangle,
  Calendar,
  Clock,
  MapPin,
  User,
  Upload,
  Plus,
  X,
  Save,
  Send
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useIncidents } from "@/contexts/IncidentContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { generateTicketNumber } from "@/lib/utils"
import type { IncidentCategory, IncidentSeverity, IncidentPriority } from "@/types/incident"

const incidentSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(100, "Title must be less than 100 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  category: z.enum(["security", "network", "hardware", "software", "data", "service_outage", "performance", "other"]),
  severity: z.enum(["critical", "high", "medium", "low"]),
  priority: z.enum(["urgent", "high", "medium", "low"]),
  incidentTime: z.string().min(1, "Incident time is required"),
  detectedAt: z.string().min(1, "Detection time is required"),
  location: z.string().optional(),
  servicesAffected: z.array(z.string()).min(1, "At least one affected service is required"),
  customersAffected: z.number().min(0).optional(),
  reporterPhone: z.string().optional(),
})

type IncidentFormData = z.infer<typeof incidentSchema>

const categoryOptions = [
  { value: "security", label: "Security", icon: "🔒" },
  { value: "network", label: "Network", icon: "🌐" },
  { value: "hardware", label: "Hardware", icon: "🖥️" },
  { value: "software", label: "Software", icon: "💻" },
  { value: "data", label: "Data", icon: "📊" },
  { value: "service_outage", label: "Service Outage", icon: "⚠️" },
  { value: "performance", label: "Performance", icon: "⚡" },
  { value: "other", label: "Other", icon: "📝" },
]

const severityOptions = [
  { value: "critical", label: "Critical", description: "Service completely unavailable", color: "text-red-600" },
  { value: "high", label: "High", description: "Major service degradation", color: "text-orange-600" },
  { value: "medium", label: "Medium", description: "Minor service issues", color: "text-yellow-600" },
  { value: "low", label: "Low", description: "Cosmetic or enhancement", color: "text-green-600" },
]

const priorityOptions = [
  { value: "urgent", label: "Urgent", description: "Immediate response required" },
  { value: "high", label: "High", description: "Response within 4 hours" },
  { value: "medium", label: "Medium", description: "Response within 24 hours" },
  { value: "low", label: "Low", description: "Response within 72 hours" },
]

const commonServices = [
  "Web Portal",
  "Mobile App",
  "API Gateway",
  "Database",
  "Email Service",
  "Payment Processing",
  "Authentication Service",
  "Customer Portal",
  "CDN",
  "File Servers",
  "Network Infrastructure",
  "Cloud Services",
]

export default function CreateIncidentPage() {
  const router = useRouter()
  const { user } = useAuth()
  const { createIncident } = useIncidents()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDraft, setIsDraft] = useState(false)
  const [serviceInput, setServiceInput] = useState("")
  const [selectedServices, setSelectedServices] = useState<string[]>([])

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid }
  } = useForm<IncidentFormData>({
    resolver: zodResolver(incidentSchema),
    defaultValues: {
      incidentTime: new Date().toISOString().slice(0, 16),
      detectedAt: new Date().toISOString().slice(0, 16),
      servicesAffected: [],
      customersAffected: 0,
    }
  })

  if (!user) {
    router.push("/")
    return null
  }

  const addService = (service: string) => {
    if (service.trim() && !selectedServices.includes(service.trim())) {
      const newServices = [...selectedServices, service.trim()]
      setSelectedServices(newServices)
      setValue("servicesAffected", newServices)
      setServiceInput("")
    }
  }

  const removeService = (service: string) => {
    const newServices = selectedServices.filter(s => s !== service)
    setSelectedServices(newServices)
    setValue("servicesAffected", newServices)
  }

  const onSubmit = async (data: IncidentFormData, asDraft = false) => {
    setIsSubmitting(true)
    setIsDraft(asDraft)

    try {
      const incidentData = {
        ticketNo: generateTicketNumber(),
        ...data,
        status: asDraft ? "draft" as const : "submitted" as const,
        reporterId: user.id,
        reporterName: `${user.firstName} ${user.lastName}`,
        reporterEmail: user.email,
        reportedAt: new Date().toISOString(),
        attachments: [],
        comments: [],
        statusHistory: [],
        chronology: [],
        observations: [],
        rootCauseSteps: [],
        correctiveActions: [],
        preventiveActions: [],
        tags: [],
        isPublic: true,
        createdBy: user.id,
        updatedBy: user.id,
      }

      const incidentId = createIncident(incidentData)
      
      if (asDraft) {
        router.push(`/incidents/${incidentId}?draft=true`)
      } else {
        router.push(`/incidents/${incidentId}?created=true`)
      }
    } catch (error) {
      console.error("Failed to create incident:", error)
    } finally {
      setIsSubmitting(false)
      setIsDraft(false)
    }
  }

  return (
    <div className="container mx-auto px-6 py-8 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-gradient-to-br from-red-500 to-orange-600 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Report New Incident</h1>
              <p className="text-slate-600">Provide detailed information about the incident</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit((data) => onSubmit(data, false))} className="space-y-8">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>Basic Information</span>
              </CardTitle>
              <CardDescription>
                Essential details about the incident
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="title">Incident Title *</Label>
                  <Input
                    id="title"
                    {...register("title")}
                    placeholder="Brief description of the incident"
                    className={errors.title ? "border-red-500" : ""}
                  />
                  {errors.title && (
                    <p className="text-sm text-red-500">{errors.title.message}</p>
                  )}
                </div>

                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="description">Detailed Description *</Label>
                  <Textarea
                    id="description"
                    {...register("description")}
                    placeholder="Provide a detailed description of the incident, including what happened, when it was noticed, and any immediate impacts..."
                    rows={4}
                    className={errors.description ? "border-red-500" : ""}
                  />
                  {errors.description && (
                    <p className="text-sm text-red-500">{errors.description.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select onValueChange={(value: IncidentCategory) => setValue("category", value)}>
                    <SelectTrigger className={errors.category ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select incident category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categoryOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center space-x-2">
                            <span>{option.icon}</span>
                            <span>{option.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.category && (
                    <p className="text-sm text-red-500">{errors.category.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    {...register("location")}
                    placeholder="e.g., Data Center A, Office Building B"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Severity and Priority */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5" />
                <span>Impact Assessment</span>
              </CardTitle>
              <CardDescription>
                Classify the severity and priority of this incident
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label>Severity *</Label>
                  {severityOptions.map((option) => (
                    <div key={option.value} className="flex items-center space-x-3">
                      <input
                        type="radio"
                        id={`severity-${option.value}`}
                        {...register("severity")}
                        value={option.value}
                        className="w-4 h-4 text-blue-600"
                      />
                      <Label htmlFor={`severity-${option.value}`} className="flex-1 cursor-pointer">
                        <div>
                          <span className={`font-medium ${option.color}`}>{option.label}</span>
                          <p className="text-sm text-slate-500">{option.description}</p>
                        </div>
                      </Label>
                    </div>
                  ))}
                  {errors.severity && (
                    <p className="text-sm text-red-500">{errors.severity.message}</p>
                  )}
                </div>

                <div className="space-y-3">
                  <Label>Priority *</Label>
                  {priorityOptions.map((option) => (
                    <div key={option.value} className="flex items-center space-x-3">
                      <input
                        type="radio"
                        id={`priority-${option.value}`}
                        {...register("priority")}
                        value={option.value}
                        className="w-4 h-4 text-blue-600"
                      />
                      <Label htmlFor={`priority-${option.value}`} className="flex-1 cursor-pointer">
                        <div>
                          <span className="font-medium capitalize">{option.label}</span>
                          <p className="text-sm text-slate-500">{option.description}</p>
                        </div>
                      </Label>
                    </div>
                  ))}
                  {errors.priority && (
                    <p className="text-sm text-red-500">{errors.priority.message}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Timing Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>Timeline</span>
              </CardTitle>
              <CardDescription>
                When did the incident occur and when was it detected?
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="incidentTime">Incident Occurred At *</Label>
                  <Input
                    id="incidentTime"
                    type="datetime-local"
                    {...register("incidentTime")}
                    className={errors.incidentTime ? "border-red-500" : ""}
                  />
                  {errors.incidentTime && (
                    <p className="text-sm text-red-500">{errors.incidentTime.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="detectedAt">Detected At *</Label>
                  <Input
                    id="detectedAt"
                    type="datetime-local"
                    {...register("detectedAt")}
                    className={errors.detectedAt ? "border-red-500" : ""}
                  />
                  {errors.detectedAt && (
                    <p className="text-sm text-red-500">{errors.detectedAt.message}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Impact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="h-5 w-5" />
                <span>Impact Details</span>
              </CardTitle>
              <CardDescription>
                What services and users are affected by this incident?
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Affected Services *</Label>
                  <div className="space-y-3">
                    <div className="flex space-x-2">
                      <Input
                        value={serviceInput}
                        onChange={(e) => setServiceInput(e.target.value)}
                        placeholder="Type service name or select from common services"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            addService(serviceInput)
                          }
                        }}
                      />
                      <Button
                        type="button"
                        onClick={() => addService(serviceInput)}
                        variant="outline"
                        size="sm"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {commonServices.map((service) => (
                        <Button
                          key={service}
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => addService(service)}
                          className="text-xs"
                        >
                          {service}
                        </Button>
                      ))}
                    </div>

                    {selectedServices.length > 0 && (
                      <div className="space-y-2">
                        <Label>Selected Services:</Label>
                        <div className="flex flex-wrap gap-2">
                          {selectedServices.map((service) => (
                            <Badge key={service} variant="secondary" className="flex items-center space-x-1">
                              <span>{service}</span>
                              <button
                                type="button"
                                onClick={() => removeService(service)}
                                className="ml-1 hover:text-red-600"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  {errors.servicesAffected && (
                    <p className="text-sm text-red-500">{errors.servicesAffected.message}</p>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="customersAffected">Estimated Customers Affected</Label>
                    <Input
                      id="customersAffected"
                      type="number"
                      min="0"
                      {...register("customersAffected", { valueAsNumber: true })}
                      placeholder="e.g., 1000"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reporterPhone">Your Phone Number</Label>
                    <Input
                      id="reporterPhone"
                      {...register("reporterPhone")}
                      placeholder="For follow-up questions"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isSubmitting}
            >
              Cancel
            </Button>

            <div className="flex space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSubmit((data) => onSubmit(data, true))()}
                disabled={isSubmitting}
                className="flex items-center space-x-2"
              >
                <Save className="h-4 w-4" />
                <span>{isDraft ? "Saving Draft..." : "Save as Draft"}</span>
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting || !isValid}
                className="flex items-center space-x-2"
              >
                <Send className="h-4 w-4" />
                <span>{isSubmitting && !isDraft ? "Submitting..." : "Submit Incident"}</span>
              </Button>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  )
}