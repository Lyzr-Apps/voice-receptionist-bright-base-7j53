'use client'

import React from 'react'
import { FiPhone, FiPhoneOff, FiClock, FiUsers } from 'react-icons/fi'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

export interface CallRecord {
  id: string
  timestamp: string
  callerName: string
  callerEmail: string
  callerCompany: string
  callerPhone: string
  purpose: string
  departmentRouted: 'Sales' | 'Support' | 'Partnerships' | 'General'
  duration: string
  status: 'Completed' | 'Missed' | 'Pending Follow-up'
  transcript: string
  followedUp: boolean
}

interface DashboardViewProps {
  calls: CallRecord[]
  onViewTranscript: (call: CallRecord) => void
}

const departmentColors: Record<string, string> = {
  Sales: 'bg-[hsl(12,76%,61%)]/10 text-[hsl(12,76%,61%)] border-[hsl(12,76%,61%)]/20',
  Support: 'bg-[hsl(173,58%,39%)]/10 text-[hsl(173,58%,39%)] border-[hsl(173,58%,39%)]/20',
  Partnerships: 'bg-[hsl(43,74%,66%)]/10 text-[hsl(43,74%,50%)] border-[hsl(43,74%,66%)]/20',
  General: 'bg-[hsl(197,37%,24%)]/10 text-[hsl(197,37%,24%)] border-[hsl(197,37%,24%)]/20',
}

const statusColors: Record<string, string> = {
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Missed: 'bg-red-50 text-red-700 border-red-200',
  'Pending Follow-up': 'bg-amber-50 text-amber-700 border-amber-200',
}

function StatCard({ icon: Icon, label, value, subtext }: { icon: React.ElementType; label: string; value: string | number; subtext?: string }) {
  return (
    <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md rounded-[0.875rem] p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
          <p className="text-2xl font-semibold text-foreground mt-1 tracking-tight">{value}</p>
          {subtext && <p className="text-xs text-muted-foreground mt-0.5">{subtext}</p>}
        </div>
        <div className="w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      </div>
    </div>
  )
}

export default function DashboardView({ calls, onViewTranscript }: DashboardViewProps) {
  const [filter, setFilter] = React.useState<string>('All')

  const today = new Date().toDateString()
  const todayCalls = Array.isArray(calls) ? calls.filter((c) => new Date(c.timestamp).toDateString() === today) : []
  const totalToday = todayCalls.length
  const missedToday = todayCalls.filter((c) => c.status === 'Missed').length

  const avgDurationSecs = todayCalls.length > 0
    ? todayCalls.reduce((sum, c) => {
        const parts = c.duration.split(':')
        const mins = parseInt(parts[0] ?? '0', 10)
        const secs = parseInt(parts[1] ?? '0', 10)
        return sum + mins * 60 + secs
      }, 0) / todayCalls.length
    : 0
  const avgMinutes = Math.floor(avgDurationSecs / 60)
  const avgSeconds = Math.floor(avgDurationSecs % 60)
  const avgDurationStr = `${avgMinutes}:${String(avgSeconds).padStart(2, '0')}`

  const deptCounts: Record<string, number> = {}
  todayCalls.forEach((c) => {
    deptCounts[c.departmentRouted] = (deptCounts[c.departmentRouted] || 0) + 1
  })
  const topDept = Object.entries(deptCounts).sort(([, a], [, b]) => b - a)[0]

  const filters = ['All', 'Sales', 'Support', 'Partnerships']
  const recentCalls = Array.isArray(calls) ? calls.slice(0, 10) : []
  const filteredCalls = filter === 'All' ? recentCalls : recentCalls.filter((c) => c.departmentRouted === filter)

  const formatTime = (ts: string) => {
    try {
      const d = new Date(ts)
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return ts
    }
  }

  const formatDate = (ts: string) => {
    try {
      const d = new Date(ts)
      return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
    } catch {
      return ''
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-foreground tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Overview of your AI receptionist activity</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiPhone} label="Total Calls Today" value={totalToday} subtext="Incoming calls" />
        <StatCard icon={FiPhoneOff} label="Missed / Unanswered" value={missedToday} subtext={missedToday > 0 ? 'Needs attention' : 'All handled'} />
        <StatCard icon={FiClock} label="Avg. Call Duration" value={avgDurationStr} subtext="Minutes:Seconds" />
        <StatCard icon={FiUsers} label="Top Department" value={topDept ? topDept[0] : 'N/A'} subtext={topDept ? `${topDept[1]} calls` : 'No calls yet'} />
      </div>

      {/* Recent Calls */}
      <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md rounded-[0.875rem] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border/50">
          <h2 className="text-sm font-semibold text-foreground tracking-tight">Recent Calls</h2>
          <div className="flex gap-1.5">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium transition-colors',
                  filter === f
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent'
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <ScrollArea className="max-h-[420px]">
          {filteredCalls.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <FiPhone className="w-8 h-8 mb-2 opacity-40" />
              <p className="text-sm">No calls to display</p>
              <p className="text-xs mt-1">Your receptionist is ready and waiting</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/50 bg-muted/30">
                  <th className="text-left px-5 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Time</th>
                  <th className="text-left px-5 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Caller</th>
                  <th className="text-left px-5 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Contact</th>
                  <th className="text-left px-5 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Purpose</th>
                  <th className="text-left px-5 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Dept</th>
                  <th className="text-left px-5 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden sm:table-cell">Duration</th>
                  <th className="text-left px-5 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredCalls.map((call) => (
                  <tr
                    key={call.id}
                    onClick={() => onViewTranscript(call)}
                    className="border-b border-border/30 hover:bg-accent/30 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3">
                      <div className="text-sm font-medium text-foreground">{formatTime(call.timestamp)}</div>
                      <div className="text-xs text-muted-foreground">{formatDate(call.timestamp)}</div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="text-sm font-medium text-foreground">{call.callerName}</div>
                      <div className="text-xs text-muted-foreground">{call.callerCompany}</div>
                    </td>
                    <td className="px-5 py-3 hidden md:table-cell">
                      <div className="text-sm text-foreground">{call.callerEmail}</div>
                      <div className="text-xs text-muted-foreground">{call.callerPhone}</div>
                    </td>
                    <td className="px-5 py-3 hidden lg:table-cell">
                      <span className="text-sm text-foreground line-clamp-1">{call.purpose}</span>
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant="outline" className={cn('text-[11px] font-medium border', departmentColors[call.departmentRouted] ?? '')}>
                        {call.departmentRouted}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 hidden sm:table-cell">
                      <span className="text-sm text-muted-foreground">{call.duration}</span>
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant="outline" className={cn('text-[11px] font-medium border', statusColors[call.status] ?? '')}>
                        {call.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </ScrollArea>
      </div>
    </div>
  )
}
