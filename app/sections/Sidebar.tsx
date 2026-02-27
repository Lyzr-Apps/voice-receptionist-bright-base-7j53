'use client'

import React from 'react'
import { FiHome, FiList, FiSettings, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { cn } from '@/lib/utils'

interface SidebarProps {
  activeView: 'dashboard' | 'calllog' | 'settings'
  onViewChange: (view: 'dashboard' | 'calllog' | 'settings') => void
  collapsed: boolean
  onToggleCollapse: () => void
  agentOnline: boolean
}

const navItems = [
  { key: 'dashboard' as const, label: 'Dashboard', icon: FiHome },
  { key: 'calllog' as const, label: 'Call Log', icon: FiList },
  { key: 'settings' as const, label: 'Settings', icon: FiSettings },
]

export default function Sidebar({
  activeView,
  onViewChange,
  collapsed,
  onToggleCollapse,
  agentOnline,
}: SidebarProps) {
  return (
    <div
      className={cn(
        'flex flex-col h-full bg-white/75 backdrop-blur-[16px] border-r border-white/[0.18] transition-all duration-300',
        collapsed ? 'w-[68px]' : 'w-[240px]'
      )}
    >
      {/* Branding */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-border/50">
        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <span className="text-primary-foreground font-semibold text-sm">L</span>
        </div>
        {!collapsed && (
          <div className="flex flex-col">
            <span className="font-semibold text-sm tracking-tight text-foreground">Lyzr AI</span>
            <span className="text-[11px] text-muted-foreground leading-tight">Receptionist</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeView === item.key
          return (
            <button
              key={item.key}
              onClick={() => onViewChange(item.key)}
              className={cn(
                'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )}
            >
              <Icon className="w-[18px] h-[18px] flex-shrink-0" />
              {!collapsed && <span className="tracking-tight">{item.label}</span>}
            </button>
          )
        })}
      </nav>

      {/* Agent Status */}
      <div className="px-3 py-3 border-t border-border/50">
        <div className={cn('flex items-center gap-2.5', collapsed ? 'justify-center' : 'px-1')}>
          <div className={cn('w-2.5 h-2.5 rounded-full flex-shrink-0', agentOnline ? 'bg-emerald-500' : 'bg-red-400')} />
          {!collapsed && (
            <span className="text-xs text-muted-foreground font-medium">
              {agentOnline ? 'Agent Online' : 'Agent Offline'}
            </span>
          )}
        </div>
      </div>

      {/* Collapse Toggle */}
      <div className="px-2 py-2 border-t border-border/50">
        <button
          onClick={onToggleCollapse}
          className="flex items-center justify-center w-full py-1.5 rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
        >
          {collapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </div>
  )
}
