'use client'

import React, { useState, useRef, useCallback, useEffect } from 'react'
import { FiPhoneCall, FiPhoneOff, FiMic, FiMicOff } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

import Sidebar from './sections/Sidebar'
import DashboardView from './sections/DashboardView'
import CallLogView from './sections/CallLogView'
import SettingsView from './sections/SettingsView'
import type { AppSettings } from './sections/SettingsView'

// ─── Types ────────────────────────────────────────────────────────────────────

interface CallRecord {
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

interface TranscriptEntry {
  role: string
  text: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const AGENT_ID = '69a1d61395336657ed197756'
const STORAGE_KEY_CALLS = 'lyzr_receptionist_calls'
const STORAGE_KEY_SETTINGS = 'lyzr_receptionist_settings'

// ─── Mock Data ────────────────────────────────────────────────────────────────

function dateOffset(hoursAgo: number): string {
  const d = new Date(Date.now() - hoursAgo * 3600000)
  return d.toISOString()
}

function getMockCalls(): CallRecord[] {
  return [
    {
      id: 'c1',
      timestamp: dateOffset(0.5),
      callerName: 'Sarah Mitchell',
      callerEmail: 'sarah.m@techcorp.io',
      callerCompany: 'TechCorp Solutions',
      callerPhone: '+1 (415) 555-0102',
      purpose: 'Interested in enterprise pricing for the AI agent platform',
      departmentRouted: 'Sales',
      duration: '4:32',
      status: 'Completed',
      transcript: 'Receptionist: Hello! Thank you for calling. How may I help you today?\nCaller: Hi, I am Sarah from TechCorp. I would like to learn about your enterprise pricing plans.\nReceptionist: Of course, Sarah! I would be happy to help. Let me connect you with our sales team. Could you share your email so they can follow up?\nCaller: Sure, it is sarah.m@techcorp.io\nReceptionist: Thank you! I am routing you to our Sales department now. They will be able to provide detailed pricing information.',
      followedUp: false,
    },
    {
      id: 'c2',
      timestamp: dateOffset(1.2),
      callerName: 'James Park',
      callerEmail: 'jpark@innovate.co',
      callerCompany: 'Innovate Co',
      callerPhone: '+1 (212) 555-0198',
      purpose: 'Reporting a bug with API integration',
      departmentRouted: 'Support',
      duration: '7:15',
      status: 'Pending Follow-up',
      transcript: 'Receptionist: Hello! Thank you for calling. How may I assist you?\nCaller: Hi, I am James from Innovate Co. We are having issues with the API returning 500 errors intermittently.\nReceptionist: I am sorry to hear that, James. Let me get some details. Which API endpoint are you using?\nCaller: The chat completion endpoint. It works fine most of the time but fails randomly.\nReceptionist: I understand. I will route you to our Support team and create a ticket. Could you provide your account email?\nCaller: Sure, jpark@innovate.co\nReceptionist: Thank you, James. Connecting you to Support now.',
      followedUp: false,
    },
    {
      id: 'c3',
      timestamp: dateOffset(2),
      callerName: 'Emma Rodriguez',
      callerEmail: 'emma@brightfuture.org',
      callerCompany: 'BrightFuture Foundation',
      callerPhone: '+1 (310) 555-0147',
      purpose: 'Exploring partnership opportunities for education sector',
      departmentRouted: 'Partnerships',
      duration: '5:48',
      status: 'Completed',
      transcript: 'Receptionist: Hello! Thank you for calling. How can I help you today?\nCaller: Hi, I am Emma from BrightFuture Foundation. We are looking for AI partners for our education initiatives.\nReceptionist: That sounds wonderful, Emma. We do have partnership programs. Let me connect you with our Partnerships team.\nCaller: That would be great. We are particularly interested in voice AI for student support.\nReceptionist: I will note that down. Connecting you now.',
      followedUp: true,
    },
    {
      id: 'c4',
      timestamp: dateOffset(3.5),
      callerName: 'Michael Chen',
      callerEmail: 'mchen@globalfinance.com',
      callerCompany: 'Global Finance Ltd',
      callerPhone: '+1 (646) 555-0231',
      purpose: 'Demo request for customer service automation',
      departmentRouted: 'Sales',
      duration: '3:22',
      status: 'Completed',
      transcript: 'Receptionist: Hello! Thank you for calling. How may I help you?\nCaller: Hi there, Michael Chen from Global Finance. We would like to schedule a demo of your customer service AI.\nReceptionist: Absolutely, Michael! I can help arrange that. Let me route you to our Sales team for scheduling.\nCaller: Perfect, thank you.\nReceptionist: You are welcome! Transferring now.',
      followedUp: true,
    },
    {
      id: 'c5',
      timestamp: dateOffset(4),
      callerName: 'Unknown Caller',
      callerEmail: '',
      callerCompany: '',
      callerPhone: '+1 (555) 555-0000',
      purpose: 'No voicemail left',
      departmentRouted: 'General',
      duration: '0:12',
      status: 'Missed',
      transcript: '',
      followedUp: false,
    },
    {
      id: 'c6',
      timestamp: dateOffset(5),
      callerName: 'Lisa Wang',
      callerEmail: 'lwang@nextera.ai',
      callerCompany: 'NextEra AI',
      callerPhone: '+1 (408) 555-0312',
      purpose: 'Technical support for voice agent configuration',
      departmentRouted: 'Support',
      duration: '9:45',
      status: 'Completed',
      transcript: 'Receptionist: Hello! Thank you for calling. How can I assist you?\nCaller: Hi, Lisa from NextEra AI. I need help configuring custom voice prompts for our agent.\nReceptionist: I would be happy to help, Lisa. Let me connect you with our Support team who can guide you through the configuration.\nCaller: Great, also is there documentation for the voice API?\nReceptionist: Yes, absolutely. Our Support team can share the latest docs. Connecting you now.',
      followedUp: true,
    },
    {
      id: 'c7',
      timestamp: dateOffset(6.5),
      callerName: 'Robert Davis',
      callerEmail: 'rdavis@stackbuild.io',
      callerCompany: 'StackBuild',
      callerPhone: '+1 (512) 555-0421',
      purpose: 'Inquiry about reseller program',
      departmentRouted: 'Partnerships',
      duration: '6:10',
      status: 'Pending Follow-up',
      transcript: 'Receptionist: Hello! Thank you for calling. How may I help you?\nCaller: Hi, Robert from StackBuild. We are a dev tools company and interested in your reseller program.\nReceptionist: That is great to hear, Robert! We do have a reseller program. Let me connect you with Partnerships.\nCaller: Before that, can you tell me the commission structure?\nReceptionist: Our Partnerships team can provide all those details. Let me route you to them now.',
      followedUp: false,
    },
    {
      id: 'c8',
      timestamp: dateOffset(8),
      callerName: 'Amanda Foster',
      callerEmail: 'afoster@greenleaf.com',
      callerCompany: 'GreenLeaf Inc',
      callerPhone: '+1 (503) 555-0189',
      purpose: 'Billing inquiry about recent invoice',
      departmentRouted: 'Support',
      duration: '3:55',
      status: 'Completed',
      transcript: 'Receptionist: Hello! Thank you for calling. How can I help?\nCaller: Hi, Amanda Foster from GreenLeaf. I have a question about our latest invoice.\nReceptionist: Sure, Amanda. Let me connect you with our Support team who handles billing inquiries.\nCaller: Thank you.',
      followedUp: true,
    },
    {
      id: 'c9',
      timestamp: dateOffset(10),
      callerName: 'David Kim',
      callerEmail: 'dkim@apexventures.co',
      callerCompany: 'Apex Ventures',
      callerPhone: '+1 (213) 555-0567',
      purpose: 'Investment discussion and platform overview',
      departmentRouted: 'Sales',
      duration: '12:30',
      status: 'Completed',
      transcript: 'Receptionist: Hello! Thank you for calling. How may I assist you today?\nCaller: Hi, David Kim from Apex Ventures. We are evaluating AI platforms for potential investment.\nReceptionist: Welcome, David! I will connect you with our Sales leadership who can provide a comprehensive platform overview.\nCaller: That would be excellent. We are particularly interested in your voice AI capabilities.\nReceptionist: Noted. Routing you now to our Senior Sales team.',
      followedUp: true,
    },
    {
      id: 'c10',
      timestamp: dateOffset(12),
      callerName: 'Unknown Caller',
      callerEmail: '',
      callerCompany: '',
      callerPhone: '+1 (555) 555-9999',
      purpose: 'Hung up before connecting',
      departmentRouted: 'General',
      duration: '0:05',
      status: 'Missed',
      transcript: '',
      followedUp: false,
    },
    {
      id: 'c11',
      timestamp: dateOffset(14),
      callerName: 'Priya Sharma',
      callerEmail: 'psharma@cloudnine.tech',
      callerCompany: 'CloudNine Technologies',
      callerPhone: '+1 (650) 555-0789',
      purpose: 'Interested in white-label AI receptionist solution',
      departmentRouted: 'Sales',
      duration: '8:20',
      status: 'Pending Follow-up',
      transcript: 'Receptionist: Hello! Thank you for calling. How can I help you today?\nCaller: Hi, Priya Sharma from CloudNine. We are looking for a white-label AI receptionist we can offer to our clients.\nReceptionist: That is a great use case, Priya! We do offer white-label solutions. Let me connect you with Sales.\nCaller: Can you also ask them about custom branding options?\nReceptionist: Absolutely, I will note that. Connecting you now.',
      followedUp: false,
    },
    {
      id: 'c12',
      timestamp: dateOffset(18),
      callerName: 'Thomas Wright',
      callerEmail: 'twright@legaledge.com',
      callerCompany: 'LegalEdge Partners',
      callerPhone: '+1 (202) 555-0345',
      purpose: 'Compliance and data privacy questions',
      departmentRouted: 'Support',
      duration: '5:10',
      status: 'Completed',
      transcript: 'Receptionist: Hello! Thank you for calling. How may I help?\nCaller: Thomas Wright from LegalEdge. We need to understand your data handling and compliance certifications.\nReceptionist: Of course, Thomas. Our Support team can provide detailed compliance documentation. Let me route you.\nCaller: Thank you, we also need SOC 2 attestation details.\nReceptionist: Noted. Connecting you now.',
      followedUp: true,
    },
    {
      id: 'c13',
      timestamp: dateOffset(22),
      callerName: 'Nina Petrov',
      callerEmail: 'nina@mediahub.io',
      callerCompany: 'MediaHub',
      callerPhone: '+1 (305) 555-0654',
      purpose: 'Content partnership and co-marketing opportunity',
      departmentRouted: 'Partnerships',
      duration: '4:45',
      status: 'Completed',
      transcript: 'Receptionist: Hello! Thank you for calling. How can I assist you?\nCaller: Hi, Nina from MediaHub. We are interested in a co-marketing partnership.\nReceptionist: Wonderful, Nina! Let me connect you with our Partnerships team.\nCaller: Thank you!',
      followedUp: false,
    },
    {
      id: 'c14',
      timestamp: dateOffset(26),
      callerName: 'Carlos Mendez',
      callerEmail: 'cmendez@retailpro.com',
      callerCompany: 'RetailPro',
      callerPhone: '+1 (786) 555-0432',
      purpose: 'Product demo for retail customer service use case',
      departmentRouted: 'Sales',
      duration: '6:55',
      status: 'Completed',
      transcript: 'Receptionist: Hello! Thank you for calling. How may I help you today?\nCaller: Carlos Mendez from RetailPro. We need AI for our retail customer service channels.\nReceptionist: Great to hear, Carlos! Let me connect you with Sales for a personalized demo.\nCaller: Sounds good.',
      followedUp: true,
    },
    {
      id: 'c15',
      timestamp: dateOffset(30),
      callerName: 'Jessica Turner',
      callerEmail: 'jturner@healthfirst.org',
      callerCompany: 'HealthFirst',
      callerPhone: '+1 (312) 555-0876',
      purpose: 'HIPAA compliance inquiry for healthcare deployment',
      departmentRouted: 'Support',
      duration: '11:20',
      status: 'Pending Follow-up',
      transcript: 'Receptionist: Hello! Thank you for calling. How can I help?\nCaller: Jessica Turner from HealthFirst. We need to know if your platform is HIPAA compliant for patient-facing use.\nReceptionist: That is an important question, Jessica. Let me route you to our Support team who can discuss compliance certifications.\nCaller: We also need a BAA. Can that be arranged?\nReceptionist: I will make sure our team is prepared to discuss that. Connecting you now.',
      followedUp: false,
    },
    {
      id: 'c16',
      timestamp: dateOffset(36),
      callerName: 'Unknown Caller',
      callerEmail: '',
      callerCompany: '',
      callerPhone: '+1 (555) 555-1234',
      purpose: 'No message left',
      departmentRouted: 'General',
      duration: '0:08',
      status: 'Missed',
      transcript: '',
      followedUp: false,
    },
  ]
}

const DEFAULT_SETTINGS: AppSettings = {
  greeting: 'Hello! Thank you for calling. How may I help you today?',
  routingRules: [
    { department: 'Sales', keywords: ['pricing', 'demo', 'enterprise', 'buy', 'quote', 'plan'] },
    { department: 'Support', keywords: ['bug', 'error', 'issue', 'help', 'billing', 'compliance'] },
    { department: 'Partnerships', keywords: ['partner', 'reseller', 'integration', 'co-marketing', 'affiliate'] },
  ],
  agentOnline: true,
  businessHours: {
    start: '09:00',
    end: '18:00',
    timezone: 'America/New_York',
    afterHoursMessage: 'Thank you for calling. Our office is currently closed. Please leave a message and we will return your call during business hours.',
  },
}

// ─── ErrorBoundary ────────────────────────────────────────────────────────────

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Voice Agent Component ────────────────────────────────────────────────────

function VoiceAgent() {
  const [isConnecting, setIsConnecting] = useState(false)
  const [isCallActive, setIsCallActive] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([])
  const [thinking, setThinking] = useState(false)
  const [callError, setCallError] = useState<string | null>(null)
  const [callDuration, setCallDuration] = useState(0)

  const wsRef = useRef<WebSocket | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const processorRef = useRef<ScriptProcessorNode | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const nextPlayTimeRef = useRef(0)
  const sampleRateRef = useRef(24000)
  const isMutedRef = useRef(false)
  const durationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const transcriptEndRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    isMutedRef.current = isMuted
  }, [isMuted])

  useEffect(() => {
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [transcripts, thinking])

  useEffect(() => {
    return () => {
      cleanupCall()
    }
  }, [])

  const cleanupCall = () => {
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    if (processorRef.current) {
      processorRef.current.disconnect()
      processorRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {})
      audioContextRef.current = null
    }
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current)
      durationIntervalRef.current = null
    }
    nextPlayTimeRef.current = 0
    setIsCallActive(false)
    setIsConnecting(false)
  }

  const startCall = useCallback(async () => {
    setIsConnecting(true)
    setCallError(null)
    setTranscripts([])
    setCallDuration(0)

    try {
      const res = await fetch('https://voice-sip.studio.lyzr.ai/session/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: AGENT_ID }),
      })

      if (!res.ok) {
        throw new Error(`Session start failed: ${res.status}`)
      }

      const data = await res.json()
      const wsUrl = data?.wsUrl
      const serverSampleRate = data?.audioConfig?.sampleRate || 24000
      sampleRateRef.current = serverSampleRate

      if (!wsUrl) {
        throw new Error('No WebSocket URL returned from server')
      }

      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = async () => {
        setIsConnecting(false)
        setIsCallActive(true)

        durationIntervalRef.current = setInterval(() => {
          setCallDuration((prev) => prev + 1)
        }, 1000)

        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
          streamRef.current = stream

          const audioContext = new AudioContext({ sampleRate: sampleRateRef.current })
          audioContextRef.current = audioContext

          const source = audioContext.createMediaStreamSource(stream)
          const processor = audioContext.createScriptProcessor(4096, 1, 1)
          processorRef.current = processor

          // CRITICAL: Use silent GainNode to avoid mic echo
          const silentGain = audioContext.createGain()
          silentGain.gain.value = 0
          silentGain.connect(audioContext.destination)

          processor.onaudioprocess = (e) => {
            if (isMutedRef.current) return
            if (ws.readyState === WebSocket.OPEN) {
              const inputData = e.inputBuffer.getChannelData(0)
              const pcm16 = new Int16Array(inputData.length)
              for (let i = 0; i < inputData.length; i++) {
                const s = Math.max(-1, Math.min(1, inputData[i]))
                pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff
              }
              const base64 = btoa(String.fromCharCode(...new Uint8Array(pcm16.buffer)))
              ws.send(JSON.stringify({
                type: 'audio',
                audio: base64,
                sampleRate: sampleRateRef.current,
              }))
            }
          }

          source.connect(processor)
          processor.connect(silentGain)
        } catch {
          setCallError('Microphone access denied. Please allow microphone permission.')
          cleanupCall()
        }
      }

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)
          if (msg.type === 'audio' && msg.audio) {
            playAudioChunk(msg.audio)
          } else if (msg.type === 'transcript') {
            setTranscripts((prev) => {
              const updated = [...prev]
              if (msg.role && msg.text) {
                if (
                  updated.length > 0 &&
                  updated[updated.length - 1].role === msg.role &&
                  msg.final !== true
                ) {
                  updated[updated.length - 1] = { role: msg.role, text: msg.text }
                } else {
                  updated.push({ role: msg.role, text: msg.text })
                }
              }
              return updated
            })
            setThinking(false)
          } else if (msg.type === 'thinking') {
            setThinking(true)
          } else if (msg.type === 'clear') {
            setThinking(false)
          } else if (msg.type === 'error') {
            setCallError(msg.message || 'Voice agent error')
          }
        } catch {
          // ignore parse errors
        }
      }

      ws.onclose = () => {
        cleanupCall()
      }

      ws.onerror = () => {
        setIsConnecting(false)
        setCallError('Connection failed. Please try again.')
        cleanupCall()
      }
    } catch (err) {
      setIsConnecting(false)
      setCallError(err instanceof Error ? err.message : 'Failed to start call')
    }
  }, [])

  const playAudioChunk = useCallback((base64Audio: string) => {
    if (!audioContextRef.current) return
    const ctx = audioContextRef.current

    try {
      const binaryStr = atob(base64Audio)
      const bytes = new Uint8Array(binaryStr.length)
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i)
      }
      const pcm16 = new Int16Array(bytes.buffer)
      const float32 = new Float32Array(pcm16.length)
      for (let i = 0; i < pcm16.length; i++) {
        float32[i] = pcm16[i] / 32768
      }
      const buffer = ctx.createBuffer(1, float32.length, sampleRateRef.current)
      buffer.getChannelData(0).set(float32)
      const sourceNode = ctx.createBufferSource()
      sourceNode.buffer = buffer
      sourceNode.connect(ctx.destination)

      // CRITICAL: Schedule chunks sequentially
      const now = ctx.currentTime
      const startTime = Math.max(now, nextPlayTimeRef.current)
      nextPlayTimeRef.current = startTime + buffer.duration
      sourceNode.start(startTime)
    } catch {
      // ignore audio decode errors
    }
  }, [])

  const endCall = useCallback(() => {
    cleanupCall()
  }, [])

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev)
  }, [])

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m}:${String(s).padStart(2, '0')}`
  }

  return (
    <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md rounded-[0.875rem] overflow-hidden">
      {/* Call Header */}
      <div className="px-5 py-4 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-foreground tracking-tight">Voice Receptionist</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isCallActive
                ? `Call active -- ${formatDuration(callDuration)}`
                : isConnecting
                ? 'Connecting...'
                : 'Ready to receive calls'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isCallActive && (
              <Button
                variant="outline"
                size="sm"
                onClick={toggleMute}
                className={cn('h-8 w-8 p-0', isMuted && 'bg-destructive/10 border-destructive/30 text-destructive')}
              >
                {isMuted ? <FiMicOff className="w-3.5 h-3.5" /> : <FiMic className="w-3.5 h-3.5" />}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Call Interface */}
      <div className="p-5 flex flex-col items-center gap-4">
        {/* Animated Circle */}
        <div className="relative">
          <div
            className={cn(
              'w-24 h-24 rounded-full flex items-center justify-center transition-all duration-500',
              isCallActive
                ? 'bg-emerald-500 shadow-lg shadow-emerald-500/25'
                : isConnecting
                ? 'bg-amber-400 shadow-lg shadow-amber-400/25'
                : 'bg-primary/10'
            )}
          >
            {isCallActive ? (
              <FiPhoneCall className="w-8 h-8 text-white" />
            ) : isConnecting ? (
              <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <FiPhoneCall className="w-8 h-8 text-primary" />
            )}
          </div>
          {isCallActive && (
            <>
              <div className="absolute inset-0 rounded-full bg-emerald-500/30 animate-ping" />
              <div className="absolute -inset-2 rounded-full border-2 border-emerald-500/20 animate-pulse" />
            </>
          )}
        </div>

        {/* Call / End Button */}
        {isCallActive ? (
          <Button
            onClick={endCall}
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground gap-2 px-6"
          >
            <FiPhoneOff className="w-4 h-4" />
            End Call
          </Button>
        ) : (
          <Button
            onClick={startCall}
            disabled={isConnecting}
            className="gap-2 px-6"
          >
            <FiPhoneCall className="w-4 h-4" />
            {isConnecting ? 'Connecting...' : 'Test Call'}
          </Button>
        )}

        {callError && (
          <div className="w-full rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-2.5 text-xs text-destructive">
            {callError}
          </div>
        )}
      </div>

      {/* Transcript */}
      {(transcripts.length > 0 || thinking) && (
        <div className="border-t border-border/50">
          <div className="px-5 py-3 bg-muted/20">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Live Transcript</span>
          </div>
          <ScrollArea className="max-h-[240px] px-5 py-3">
            <div className="space-y-2.5">
              {transcripts.map((entry, i) => {
                const isAgent = (entry.role ?? '').toLowerCase() === 'agent' || (entry.role ?? '').toLowerCase() === 'assistant'
                return (
                  <div
                    key={i}
                    className={cn('flex gap-2', isAgent ? 'justify-start' : 'justify-end')}
                  >
                    <div
                      className={cn(
                        'max-w-[85%] px-3 py-2 rounded-xl text-sm leading-relaxed',
                        isAgent
                          ? 'bg-primary/5 text-foreground rounded-bl-sm'
                          : 'bg-primary text-primary-foreground rounded-br-sm'
                      )}
                    >
                      <span className={cn('text-[10px] font-medium uppercase block mb-0.5', isAgent ? 'text-muted-foreground' : 'text-primary-foreground/70')}>
                        {isAgent ? 'Agent' : 'You'}
                      </span>
                      {entry.text}
                    </div>
                  </div>
                )
              })}
              {thinking && (
                <div className="flex justify-start">
                  <div className="bg-primary/5 text-muted-foreground px-3 py-2 rounded-xl rounded-bl-sm text-sm">
                    <span className="text-[10px] font-medium uppercase block mb-0.5">Agent</span>
                    <span className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: '0.15s' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: '0.3s' }} />
                    </span>
                  </div>
                </div>
              )}
              <div ref={transcriptEndRef} />
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Page() {
  const [activeView, setActiveView] = useState<'dashboard' | 'calllog' | 'settings'>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [calls, setCalls] = useState<CallRecord[]>([])
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [sampleData, setSampleData] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    setMounted(true)
    try {
      const storedCalls = localStorage.getItem(STORAGE_KEY_CALLS)
      if (storedCalls) {
        const parsed = JSON.parse(storedCalls)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCalls(parsed)
          setSampleData(true)
        }
      }
    } catch {
      // ignore
    }
    try {
      const storedSettings = localStorage.getItem(STORAGE_KEY_SETTINGS)
      if (storedSettings) {
        const parsed = JSON.parse(storedSettings)
        if (parsed && typeof parsed === 'object') {
          setSettings(parsed)
        }
      }
    } catch {
      // ignore
    }
  }, [])

  // Persist calls to localStorage
  useEffect(() => {
    if (mounted && calls.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY_CALLS, JSON.stringify(calls))
      } catch {
        // ignore
      }
    }
  }, [calls, mounted])

  // Persist settings to localStorage
  useEffect(() => {
    if (mounted) {
      try {
        localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings))
      } catch {
        // ignore
      }
    }
  }, [settings, mounted])

  const handleToggleSampleData = (checked: boolean) => {
    setSampleData(checked)
    if (checked) {
      setCalls(getMockCalls())
    } else {
      setCalls([])
      try {
        localStorage.removeItem(STORAGE_KEY_CALLS)
      } catch {
        // ignore
      }
    }
  }

  const handleMarkFollowedUp = (callId: string) => {
    setCalls((prev) =>
      prev.map((c) =>
        c.id === callId ? { ...c, followedUp: true, status: 'Completed' as const } : c
      )
    )
  }

  const handleSettingsChange = (newSettings: AppSettings) => {
    setSettings(newSettings)
  }

  const handleViewTranscript = () => {
    setActiveView('calllog')
  }

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[hsl(210,20%,97%)] via-[hsl(220,25%,95%)] to-[hsl(230,15%,97%)] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-[hsl(210,20%,97%)] via-[hsl(220,25%,95%)] to-[hsl(230,15%,97%)] text-foreground flex">
        {/* Sidebar */}
        <Sidebar
          activeView={activeView}
          onViewChange={setActiveView}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          agentOnline={settings.agentOnline}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Top Bar */}
          <header className="flex items-center justify-between px-6 py-3 border-b border-border/30 bg-white/50 backdrop-blur-[16px]">
            <div className="flex items-center gap-3">
              <div className={cn('w-2 h-2 rounded-full', settings.agentOnline ? 'bg-emerald-500' : 'bg-red-400')} />
              <span className="text-sm font-medium text-foreground tracking-tight">
                AI Receptionist {settings.agentOnline ? 'Online' : 'Offline'}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="text-xs text-muted-foreground font-medium">Sample Data</span>
                <Switch checked={sampleData} onCheckedChange={handleToggleSampleData} />
              </label>
            </div>
          </header>

          {/* Content Area */}
          <main className="flex-1 overflow-y-auto">
            <div className="p-6 max-w-7xl mx-auto">
              {activeView === 'dashboard' && (
                <div className="space-y-6">
                  {/* Voice Agent + Dashboard */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1">
                      <VoiceAgent />
                    </div>
                    <div className="lg:col-span-2">
                      <DashboardView
                        calls={calls}
                        onViewTranscript={handleViewTranscript}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeView === 'calllog' && (
                <CallLogView
                  calls={calls}
                  onMarkFollowedUp={handleMarkFollowedUp}
                />
              )}

              {activeView === 'settings' && (
                <SettingsView
                  settings={settings}
                  onSettingsChange={handleSettingsChange}
                />
              )}
            </div>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
