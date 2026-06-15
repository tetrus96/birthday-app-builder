// ─────────────────────────────────────────────────────────────────────────────
// Trecho para adicionar ao componente de listagem de convidados
// (ex: src/components/niver/GuestList.tsx ou dentro de event.$eventId.tsx)
//
// Requisitos no contexto do componente:
//   • eventId   : string  — ID do evento atual
//   • userId    : string  — auth.uid() do owner
//   • event.date: string  — data da festa (para expires_at)
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from 'react'
import { supabase } from '../../lib/supabase'

// ── Hook: gera ou reutiliza token por família ────────────────
//
// Se já existe um token para este family_id neste evento, retorna o mesmo link
// (ON CONFLICT DO NOTHING + SELECT). Assim o mesmo link funciona para
// reconfirmação sem gerar tokens duplicados.
// ─────────────────────────────────────────────────────────────

type GenerateLinkState = 'idle' | 'loading' | 'copied' | 'error'

function useConfirmLink(eventId: string, userId: string, eventDate: string) {
  const [stateByFamily, setStateByFamily] = useState<Record<string, GenerateLinkState>>({})

  async function generateAndCopy(familyId: string) {
    setStateByFamily(prev => ({ ...prev, [familyId]: 'loading' }))

    // expires_at = fim do dia da festa (23:59:59 horário de Brasília)
    const expiresAt = new Date(eventDate + 'T23:59:59-03:00').toISOString()

    // Tenta inserir; se já existe para este family_id + event_id, ignora
    const { error: insertError } = await supabase
      .from('confirm_tokens')
      .insert({
        event_id:   eventId,
        family_id:  familyId,
        created_by: userId,
        expires_at: expiresAt,
      })
      // Ignora duplicata silenciosamente
      .on('conflict', 'family_id, event_id', { ignoreDuplicates: true } as never)

    // Busca o token (seja o recém-criado ou o já existente)
    const { data, error: selectError } = await supabase
      .from('confirm_tokens')
      .select('token')
      .eq('event_id',  eventId)
      .eq('family_id', familyId)
      .single()

    if (insertError && !data || selectError) {
      setStateByFamily(prev => ({ ...prev, [familyId]: 'error' }))
      setTimeout(() => setStateByFamily(prev => ({ ...prev, [familyId]: 'idle' })), 2500)
      return
    }

    const url = `${window.location.origin}/confirm/${data!.token}`

    try {
      await navigator.clipboard.writeText(url)
      setStateByFamily(prev => ({ ...prev, [familyId]: 'copied' }))
    } catch {
      // Fallback: abre prompt com o link para copiar manualmente
      window.prompt('Copie o link abaixo:', url)
      setStateByFamily(prev => ({ ...prev, [familyId]: 'copied' }))
    }

    setTimeout(() => setStateByFamily(prev => ({ ...prev, [familyId]: 'idle' })), 2500)
  }

  return { stateByFamily, generateAndCopy }
}

// ── Botão de link de confirmação ────────────────────────────
// Cole este botão dentro do card/linha de cada família na listagem.
//
// Props:
//   familyId  — guest.family_id
//   isOwner   — só o owner vê o botão (Viewer não gera links)
// ─────────────────────────────────────────────────────────────

type ConfirmLinkButtonProps = {
  familyId:  string
  eventId:   string
  userId:    string
  eventDate: string
  isOwner:   boolean
}

export function ConfirmLinkButton({
  familyId,
  eventId,
  userId,
  eventDate,
  isOwner,
}: ConfirmLinkButtonProps) {
  const { stateByFamily, generateAndCopy } = useConfirmLink(eventId, userId, eventDate)
  const state = stateByFamily[familyId] ?? 'idle'

  if (!isOwner) return null

  const LABEL: Record<GenerateLinkState, string> = {
    idle:    '📲 Copiar link',
    loading: 'Gerando...',
    copied:  '✓ Copiado!',
    error:   'Erro — tentar de novo',
  }

  return (
    <button
      onClick={() => generateAndCopy(familyId)}
      disabled={state === 'loading'}
      title="Gerar link de confirmação de presença para esta família"
      className={`
        inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5
        rounded-lg border transition-all duration-200 select-none
        ${state === 'copied'
          ? 'bg-green-50 text-green-700 border-green-300 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700'
          : state === 'error'
            ? 'bg-red-50 text-red-600 border-red-300 dark:bg-red-900/30 dark:text-red-400 dark:border-red-700'
            : 'bg-white text-gray-600 border-gray-200 hover:border-violet-400 hover:text-violet-600 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 dark:hover:border-violet-500'
        }
        disabled:opacity-60 disabled:cursor-wait
      `}
    >
      {LABEL[state]}
    </button>
  )
}

// ─────────────────────────────────────────────────────────────
// EXEMPLO DE USO dentro do card de família na GuestList:
//
// import { ConfirmLinkButton } from './ConfirmLinkButton'
//
// <div className="flex items-center justify-between">
//   <span className="font-medium">{guest.name}</span>
//   <ConfirmLinkButton
//     familyId={guest.family_id}
//     eventId={eventId}
//     userId={userId}
//     eventDate={event.date}       // ex: '2026-08-15'
//     isOwner={userRole === 'owner'}
//   />
// </div>
// ─────────────────────────────────────────────────────────────