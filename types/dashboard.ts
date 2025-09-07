export interface DashboardMetrics {
  totalIncidents: number
  openIncidents: number
  criticalIncidents: number
  resolvedIncidents: number
  avgResolutionTime: number
  incidentsByStatus: Record<string, number>
  incidentsBySeverity: Record<string, number>
  incidentsByCategory: Record<string, number>
  monthlyTrend: {
    month: string
    count: number
  }[]
  topAffectedServices: {
    service: string
    count: number
  }[]
  overdueActions: number
  pendingReviews: number
}

export interface KPICard {
  id: string
  title: string
  value: number | string
  previousValue?: number | string
  unit?: string
  trend?: "up" | "down" | "stable"
  trendPercentage?: number
  icon: string
  color: "blue" | "green" | "red" | "yellow" | "purple" | "teal"
}

export interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
    backgroundColor?: string | string[]
    borderColor?: string
    borderWidth?: number
  }[]
}

export interface TimeRange {
  start: string
  end: string
  label: string
}

export const TIME_RANGES: TimeRange[] = [
  { start: "7d", end: "now", label: "Last 7 days" },
  { start: "30d", end: "now", label: "Last 30 days" },
  { start: "90d", end: "now", label: "Last 90 days" },
  { start: "1y", end: "now", label: "Last year" },
]