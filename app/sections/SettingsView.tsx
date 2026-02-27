'use client'

import React, { useState, useEffect } from 'react'
import { FiPlus, FiTrash2, FiSave } from 'react-icons/fi'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { KnowledgeBaseUpload } from '@/components/KnowledgeBaseUpload'

const RAG_ID = '69a1d5faf572c99c0ffbe29b'

export interface RoutingRule {
  department: string
  keywords: string[]
}

export interface AppSettings {
  greeting: string
  routingRules: RoutingRule[]
  agentOnline: boolean
  businessHours: {
    start: string
    end: string
    timezone: string
    afterHoursMessage: string
  }
}

interface SettingsViewProps {
  settings: AppSettings
  onSettingsChange: (settings: AppSettings) => void
}

export default function SettingsView({ settings, onSettingsChange }: SettingsViewProps) {
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings)
  const [newKeyword, setNewKeyword] = useState<Record<number, string>>({})
  const [newDepartment, setNewDepartment] = useState('')
  const [saveStatus, setSaveStatus] = useState<string | null>(null)

  useEffect(() => {
    setLocalSettings(settings)
  }, [settings])

  const handleSave = () => {
    onSettingsChange(localSettings)
    setSaveStatus('Settings saved successfully')
    setTimeout(() => setSaveStatus(null), 3000)
  }

  const updateGreeting = (greeting: string) => {
    setLocalSettings((prev) => ({ ...prev, greeting }))
  }

  const updateBusinessHours = (field: string, value: string) => {
    setLocalSettings((prev) => ({
      ...prev,
      businessHours: { ...prev.businessHours, [field]: value },
    }))
  }

  const addKeyword = (ruleIndex: number) => {
    const keyword = (newKeyword[ruleIndex] ?? '').trim()
    if (!keyword) return
    setLocalSettings((prev) => {
      const rules = [...prev.routingRules]
      const rule = rules[ruleIndex]
      if (rule) {
        rules[ruleIndex] = { ...rule, keywords: [...rule.keywords, keyword] }
      }
      return { ...prev, routingRules: rules }
    })
    setNewKeyword((prev) => ({ ...prev, [ruleIndex]: '' }))
  }

  const removeKeyword = (ruleIndex: number, keywordIndex: number) => {
    setLocalSettings((prev) => {
      const rules = [...prev.routingRules]
      const rule = rules[ruleIndex]
      if (rule) {
        rules[ruleIndex] = { ...rule, keywords: rule.keywords.filter((_, ki) => ki !== keywordIndex) }
      }
      return { ...prev, routingRules: rules }
    })
  }

  const addDepartment = () => {
    if (!newDepartment.trim()) return
    setLocalSettings((prev) => ({
      ...prev,
      routingRules: [...prev.routingRules, { department: newDepartment.trim(), keywords: [] }],
    }))
    setNewDepartment('')
  }

  const removeDepartment = (ruleIndex: number) => {
    setLocalSettings((prev) => ({
      ...prev,
      routingRules: prev.routingRules.filter((_, i) => i !== ruleIndex),
    }))
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground tracking-tight">Settings</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Configure your AI receptionist</p>
        </div>
        <Button onClick={handleSave} className="gap-2">
          <FiSave className="w-4 h-4" />
          Save Changes
        </Button>
      </div>

      {saveStatus && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700 font-medium">
          {saveStatus}
        </div>
      )}

      {/* Agent Toggle */}
      <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md rounded-[0.875rem] p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-foreground tracking-tight">Agent Status</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Enable or disable the AI receptionist</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{localSettings.agentOnline ? 'Online' : 'Offline'}</span>
            <Switch
              checked={localSettings.agentOnline}
              onCheckedChange={(checked) => setLocalSettings((prev) => ({ ...prev, agentOnline: checked }))}
            />
          </div>
        </div>
      </div>

      {/* Knowledge Base */}
      <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md rounded-[0.875rem] p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-foreground tracking-tight">Knowledge Base</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Upload documents to train your receptionist (PDF, DOCX, TXT)</p>
        </div>
        <KnowledgeBaseUpload ragId={RAG_ID} />
      </div>

      {/* Greeting Message */}
      <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md rounded-[0.875rem] p-5 space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground tracking-tight">Greeting Message</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Customize what callers hear when they connect</p>
        </div>
        <Textarea
          value={localSettings.greeting}
          onChange={(e) => updateGreeting(e.target.value)}
          placeholder="Hello! Thank you for calling. How may I help you today?"
          rows={3}
          className="bg-background/50"
        />
      </div>

      {/* Department Routing Rules */}
      <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md rounded-[0.875rem] p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-foreground tracking-tight">Department Routing Rules</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Define keywords that route calls to specific departments</p>
        </div>

        {Array.isArray(localSettings.routingRules) && localSettings.routingRules.map((rule, ruleIndex) => (
          <div key={ruleIndex} className="border border-border/50 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold text-foreground">{rule.department}</Label>
              <button
                onClick={() => removeDepartment(ruleIndex)}
                className="text-muted-foreground hover:text-destructive transition-colors"
              >
                <FiTrash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Array.isArray(rule.keywords) && rule.keywords.map((kw, ki) => (
                <Badge
                  key={ki}
                  variant="secondary"
                  className="gap-1 pl-2 pr-1 py-0.5 text-xs"
                >
                  {kw}
                  <button
                    onClick={() => removeKeyword(ruleIndex, ki)}
                    className="ml-0.5 hover:text-destructive transition-colors"
                  >
                    <FiTrash2 className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Add keyword..."
                value={newKeyword[ruleIndex] ?? ''}
                onChange={(e) => setNewKeyword((prev) => ({ ...prev, [ruleIndex]: e.target.value }))}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addKeyword(ruleIndex) } }}
                className="text-sm bg-background/50"
              />
              <Button variant="outline" size="sm" onClick={() => addKeyword(ruleIndex)}>
                <FiPlus className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}

        {/* Add Department */}
        <div className="flex gap-2">
          <Input
            placeholder="New department name..."
            value={newDepartment}
            onChange={(e) => setNewDepartment(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addDepartment() } }}
            className="text-sm bg-background/50"
          />
          <Button variant="outline" onClick={addDepartment} className="gap-1.5 whitespace-nowrap">
            <FiPlus className="w-3.5 h-3.5" />
            Add Department
          </Button>
        </div>
      </div>

      {/* Business Hours */}
      <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md rounded-[0.875rem] p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-foreground tracking-tight">Business Hours</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Set active hours and after-hours message</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Start Time</Label>
            <Input
              type="time"
              value={localSettings.businessHours.start}
              onChange={(e) => updateBusinessHours('start', e.target.value)}
              className="bg-background/50"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">End Time</Label>
            <Input
              type="time"
              value={localSettings.businessHours.end}
              onChange={(e) => updateBusinessHours('end', e.target.value)}
              className="bg-background/50"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Timezone</Label>
            <Input
              value={localSettings.businessHours.timezone}
              onChange={(e) => updateBusinessHours('timezone', e.target.value)}
              placeholder="America/New_York"
              className="bg-background/50"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">After-Hours Message</Label>
          <Textarea
            value={localSettings.businessHours.afterHoursMessage}
            onChange={(e) => updateBusinessHours('afterHoursMessage', e.target.value)}
            placeholder="Thank you for calling. Our office is currently closed..."
            rows={2}
            className="bg-background/50"
          />
        </div>
      </div>

      {/* Agent Info */}
      <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md rounded-[0.875rem] p-5">
        <h2 className="text-sm font-semibold text-foreground tracking-tight mb-3">Agent Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-muted-foreground">Agent Name</span>
            <p className="text-foreground font-medium mt-0.5">Voice Receptionist Agent</p>
          </div>
          <div>
            <span className="text-muted-foreground">Agent ID</span>
            <p className="text-foreground font-medium mt-0.5 font-mono text-[11px]">69a1d61395336657ed197756</p>
          </div>
          <div>
            <span className="text-muted-foreground">Type</span>
            <p className="text-foreground font-medium mt-0.5">Voice (WebSocket Audio)</p>
          </div>
          <div>
            <span className="text-muted-foreground">Knowledge Base</span>
            <p className="text-foreground font-medium mt-0.5 font-mono text-[11px]">69a1d5faf572c99c0ffbe29b</p>
          </div>
        </div>
      </div>
    </div>
  )
}
