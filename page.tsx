'use client'

import { useState } from 'react'
import { useOfficeStore } from '@/lib/store'
import { MEMBERS } from '@/lib/members'
import { cn } from '@/lib/utils'

// Components
import { TopBar }          from '@/components/ui/TopBar'
import { LoginOverlay }    from '@/components/ui/LoginOverlay'
import { DeskCard }        from '@/components/office/DeskCard'
import { CarShowcase }     from '@/components/office/CarShowcase'
import { KanbanBoard }     from '@/components/kanban/KanbanBoard'
import { FinancialPanel }  from '@/components/financial/FinancialPanel'
import { ChatBar }         from '@/components/chat/ChatBar'

export default function VirtualOfficePage() {
  const { currentMember } = useOfficeStore()
  const [panel, setPanel] = useState<'kanban' | 'financial' | null>(null)

  return (
    <div className="relative w-full h-screen overflow-hidden bg-void select-none">

      {/* ─── LOGIN ─── */}
      {!currentMember && <LoginOverlay />}

      {/* ─── TOP BAR ─── */}
      <TopBar
        onOpenKanban={() => setPanel('kanban')}
        onOpenFinancial={() => setPanel('financial')}
      />

      {/* ─── HALL ─── */}
      <main className="relative w-full h-full pt-14 pb-20 overflow-hidden">

        {/* Hall background */}
        <div className="absolute inset-0 bg-hall-gradient pointer-events-none" />

        {/* Ceiling light rays */}
        <CeilingLights />

        {/* Perspective floor */}
        <div className="absolute bottom-0 left-0 right-0 h-2/5 hall-perspective-floor
          hall-floor-grid pointer-events-none border-t border-white/5" />

        {/* Ambient glow center */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2
          w-[600px] h-[300px] bg-gold/3 rounded-full blur-3xl pointer-events-none" />

        {/* ─── DESKS GRID ─── */}
        <div className={cn(
          'relative z-10 h-full flex flex-col justify-center',
          'px-6 py-4 gap-4 max-w-6xl mx-auto',
        )}>

          {/* Row 1: CEO (center-spanning) + 1 member on each side */}
          <div className="grid grid-cols-4 gap-4">
            {/* Left: Cătălin */}
            <DeskCard
              member={MEMBERS.find(m => m.id === 'catalin')!}
              isCurrentUser={currentMember?.id === 'catalin'}
              onClick={() => setPanel('kanban')}
            />

            {/* Center: CEO spanning 2 cols */}
            <div className="col-span-2">
              <DeskCard
                member={MEMBERS.find(m => m.id === 'lucian')!}
                isCurrentUser={currentMember?.id === 'lucian'}
                onClick={() => currentMember?.id === 'lucian' && setPanel('kanban')}
              />
            </div>

            {/* Right: Saitama */}
            <DeskCard
              member={MEMBERS.find(m => m.id === 'saitama')!}
              isCurrentUser={currentMember?.id === 'saitama'}
              onClick={() => setPanel('kanban')}
            />
          </div>

          {/* Row 2: Beleaua, Liviu, Vlad, Cosmin */}
          <div className="grid grid-cols-4 gap-4">
            {['beleaua', 'liviu', 'vlad', 'cosmin'].map(id => {
              const m = MEMBERS.find(m => m.id === id)!
              return (
                <DeskCard
                  key={id}
                  member={m}
                  isCurrentUser={currentMember?.id === id}
                  onClick={() => setPanel('kanban')}
                />
              )
            })}
          </div>
        </div>

        {/* ─── CARS SHOWCASE ─── */}
        <CarShowcase />

      </main>

      {/* ─── PANELS ─── */}
      {panel === 'kanban'    && <KanbanBoard    onClose={() => setPanel(null)} />}
      {panel === 'financial' && <FinancialPanel onClose={() => setPanel(null)} />}

      {/* ─── CHAT BAR ─── */}
      <ChatBar />

      {/* ─── PAYMENT ALERT (CEO only, when due payments exist) ─── */}
      {currentMember?.role === 'ceo' && <PaymentAlert onOpen={() => setPanel('financial')} />}
    </div>
  )
}

// ─── Ceiling light rays ────────────────────────────────────────
function CeilingLights() {
  return (
    <div className="absolute top-14 left-0 right-0 flex justify-around pointer-events-none">
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="w-px h-48 opacity-40"
          style={{
            background: 'linear-gradient(180deg, rgba(201,168,76,0.6) 0%, rgba(201,168,76,0.05) 60%, transparent 100%)',
            filter: 'blur(1px)',
          }}
        />
      ))}
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 h-px
        bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
    </div>
  )
}

// ─── Payment due alert ─────────────────────────────────────────
function PaymentAlert({ onOpen }: { onOpen: () => void }) {
  const { payments } = useOfficeStore()
  const duePayments = payments.filter(p => p.status === 'due')
  if (duePayments.length === 0) return null

  return (
    <button
      onClick={onOpen}
      className="fixed bottom-20 right-5 z-40 flex items-center gap-2
        bg-ember/15 border border-ember/40 text-ember
        font-mono text-[10px] px-3 py-2 rounded-lg
        hover:bg-ember/25 transition-all shadow-ember
        animate-pulse"
    >
      ⚠️ {duePayments.length} plată scadentă!
    </button>
  )
}
