'use client'

import React, { useState, useMemo } from 'react'
import { FiSearch, FiX, FiCheck, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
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

interface CallLogViewProps {
  calls: CallRecord[]
  onMarkFollowedUp: (callId: string) => void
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

const PAGE_SIZE = 10

export default function CallLogView({ calls, onMarkFollowedUp }: CallLogViewProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [page, setPage] = useState(0)
  const [selectedCall, setSelectedCall] = useState<CallRecord | null>(null)

  const safeCalls = Array.isArray(calls) ? calls : []

  const filteredCalls = useMemo(() => {
    return safeCalls.filter((call) => {
      const matchesSearch = searchQuery === '' || [
        call.callerName,
        call.callerCompany,
        call.callerEmail,
        call.purpose,
        call.transcript,
      ].some((field) => (field ?? '').toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesDept = departmentFilter === 'All' || call.departmentRouted === departmentFilter
      const matchesStatus = statusFilter === 'All' || call.status === statusFilter

      return matchesSearch && matchesDept && matchesStatus
    })
  }, [safeCalls, searchQuery, departmentFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredCalls.length / PAGE_SIZE))
  const pagedCalls = filteredCalls.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  const formatDateTime = (ts: string) => {
    try {
      const d = new Date(ts)
      return {
        date: d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
        time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
    } catch {
      return { date: '', time: '' }
    }
  }

  const renderTranscript = (transcript: string) => {
    if (!transcript) return null
    const lines = transcript.split('\n').filter((l) => l.trim())
    return (
      <div className="space-y-3">
        {lines.map((line, i) => {
          const isAgent = line.toLowerCase().startsWith('agent:') || line.toLowerCase().startsWith('receptionist:')
          const isCaller = line.toLowerCase().startsWith('caller:') || line.toLowerCase().startsWith('visitor:')
          const content = line.replace(/^(agent|receptionist|caller|visitor):\s*/i, '')

          return (
            <div
              key={i}
              className={cn(
                'flex gap-2',
                isAgent ? 'justify-start' : isCaller ? 'justify-end' : 'justify-start'
              )}
            >
              <div
                className={cn(
                  'max-w-[85%] px-3 py-2 rounded-xl text-sm leading-relaxed',
                  isAgent
                    ? 'bg-primary/5 text-foreground rounded-bl-sm'
                    : isCaller
                    ? 'bg-primary text-primary-foreground rounded-br-sm'
                    : 'bg-muted text-foreground'
                )}
              >
                {isAgent && <span className="text-[10px] font-medium text-muted-foreground uppercase block mb-0.5">Agent</span>}
                {isCaller && <span className="text-[10px] font-medium text-primary-foreground/70 uppercase block mb-0.5">Caller</span>}
                {content}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="space-y-6 relative">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-foreground tracking-tight">Call Log</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Browse and search all recorded calls</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, company, or purpose..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setPage(0) }}
            className="pl-9 bg-white/75 backdrop-blur-[16px] border-white/[0.18]"
          />
        </div>
        <Select value={departmentFilter} onValueChange={(v) => { setDepartmentFilter(v); setPage(0) }}>
          <SelectTrigger className="w-[160px] bg-white/75 backdrop-blur-[16px] border-white/[0.18]">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Departments</SelectItem>
            <SelectItem value="Sales">Sales</SelectItem>
            <SelectItem value="Support">Support</SelectItem>
            <SelectItem value="Partnerships">Partnerships</SelectItem>
            <SelectItem value="General">General</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(0) }}>
          <SelectTrigger className="w-[160px] bg-white/75 backdrop-blur-[16px] border-white/[0.18]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Statuses</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
            <SelectItem value="Missed">Missed</SelectItem>
            <SelectItem value="Pending Follow-up">Pending Follow-up</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md rounded-[0.875rem] overflow-hidden">
        {filteredCalls.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <FiSearch className="w-10 h-10 mb-3 opacity-30" />
            <p className="text-sm font-medium">No calls recorded yet</p>
            <p className="text-xs mt-1">Your receptionist is ready and waiting</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/30">
                    <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Date / Time</th>
                    <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Caller</th>
                    <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Contact</th>
                    <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Company</th>
                    <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden xl:table-cell">Purpose</th>
                    <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Dept</th>
                    <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden sm:table-cell">Duration</th>
                    <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedCalls.map((call) => {
                    const dt = formatDateTime(call.timestamp)
                    return (
                      <tr
                        key={call.id}
                        onClick={() => setSelectedCall(call)}
                        className="border-b border-border/30 hover:bg-accent/30 cursor-pointer transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-foreground">{dt.time}</div>
                          <div className="text-xs text-muted-foreground">{dt.date}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm font-medium text-foreground">{call.callerName}</span>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          <div className="text-sm text-foreground">{call.callerEmail}</div>
                          <div className="text-xs text-muted-foreground">{call.callerPhone}</div>
                        </td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <span className="text-sm text-foreground">{call.callerCompany}</span>
                        </td>
                        <td className="px-4 py-3 hidden xl:table-cell">
                          <span className="text-sm text-foreground line-clamp-1">{call.purpose}</span>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className={cn('text-[11px] font-medium border', departmentColors[call.departmentRouted] ?? '')}>
                            {call.departmentRouted}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 hidden sm:table-cell">
                          <span className="text-sm text-muted-foreground">{call.duration}</span>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className={cn('text-[11px] font-medium border', statusColors[call.status] ?? '')}>
                            {call.status}
                          </Badge>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-border/50 bg-muted/20">
              <span className="text-xs text-muted-foreground">
                Showing {page * PAGE_SIZE + 1}-{Math.min((page + 1) * PAGE_SIZE, filteredCalls.length)} of {filteredCalls.length} calls
              </span>
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="h-7 w-7 p-0"
                >
                  <FiChevronLeft className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage((p) => p + 1)}
                  className="h-7 w-7 p-0"
                >
                  <FiChevronRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Transcript Slide-Over */}
      {selectedCall && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            onClick={() => setSelectedCall(null)}
          />
          {/* Panel */}
          <div className="relative w-full max-w-md bg-background border-l border-border shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border/50">
              <h3 className="text-sm font-semibold text-foreground tracking-tight">Call Transcript</h3>
              <button
                onClick={() => setSelectedCall(null)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent text-muted-foreground transition-colors"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            {/* Caller Details Card */}
            <div className="px-5 py-4 border-b border-border/50">
              <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">{selectedCall.callerName}</span>
                  <Badge variant="outline" className={cn('text-[11px] border', statusColors[selectedCall.status] ?? '')}>
                    {selectedCall.status}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground">Email</span>
                    <p className="text-foreground font-medium truncate">{selectedCall.callerEmail}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Phone</span>
                    <p className="text-foreground font-medium">{selectedCall.callerPhone}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Company</span>
                    <p className="text-foreground font-medium">{selectedCall.callerCompany}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Department</span>
                    <p className="text-foreground font-medium">{selectedCall.departmentRouted}</p>
                  </div>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Purpose</span>
                  <p className="text-sm text-foreground">{selectedCall.purpose}</p>
                </div>
              </div>
            </div>

            {/* Transcript */}
            <ScrollArea className="flex-1 px-5 py-4">
              {renderTranscript(selectedCall.transcript)}
            </ScrollArea>

            {/* Actions */}
            <div className="px-5 py-4 border-t border-border/50">
              {selectedCall.followedUp ? (
                <div className="flex items-center gap-2 text-sm text-emerald-600 font-medium">
                  <FiCheck className="w-4 h-4" />
                  Followed up
                </div>
              ) : (
                <Button
                  onClick={() => {
                    onMarkFollowedUp(selectedCall.id)
                    setSelectedCall((prev) => prev ? { ...prev, followedUp: true, status: 'Completed' as const } : null)
                  }}
                  className="w-full"
                >
                  <FiCheck className="w-4 h-4 mr-2" />
                  Mark as Followed Up
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
