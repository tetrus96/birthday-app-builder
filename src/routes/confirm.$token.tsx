// src/routes/confirm.$token.tsx
//
// Página PÚBLICA — sem AuthGuard.
// O convidado acessa pelo link, vê a família e confirma presença.
// Pode reconfirmar quantas vezes quiser antes da festa.

import { useEffect, useState, useCallback } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { supabase } from '../lib/supabase'

// ── Tipos ────────────────────────────────────────────────────

type Adult = {
  id: string
  name: string
  role: 'pai' | 'mae' | 'outro'
  status: 'confirmed' | 'pending' | 'declined'
}

type Child = {
  id: string
  name: string
  age: number | null
  needs_gift: boolean
}

type FamilyData = {
  eventName: string
  eventDate: string
  eventLocation: string
  adults: Adult[]
  children: Child[]
}

// ── Rota ─────────────────────────────────────────────────────

export const Route = createFileRoute('/confirm/$token')({
  component: ConfirmPage,
})

// ── Labels ───────────────────────────────────────────────────

const ROLE_LABEL: Record<string, string> = {
  pai: 'Pai',
  mae: 'Mãe',
  outro: 'Responsável',
}

const ROLE_COLOR: Record<string, string> = {
  pai:   'bg-blue-100 text-blue-700',
  mae:   'bg-purple-100 text-purple-700',
  outro: 'bg-gray-100 text-gray-600',
}

// ── Helpers ──────────────────────────────────────────────────

function toggle<T>(set: Set<T>, item: T): Set<T> {
  const next = new Set(set)
  next.has(item) ? next.delete(item) : next.add(item)
  return next
}

function formatDate(dateStr: string): string {
  if (!dateStr) return ''
  // Supabase retorna ISO ou 'YYYY-MM-DD'
  const d = new Date(dateStr.includes('T') ? dateStr : dateStr + 'T12:00:00')
  return d.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

// ── Componente Principal ─────────────────────────────────────

function ConfirmPage() {
  const { token } = Route.useParams()
  const decodedToken = token ? decodeURIComponent(token) : token

  const [family,   setFamily]   = useState<FamilyData | null>(null)
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState<'token_invalid' | 'token_expired' | null>(null)
  const [saving,   setSaving]   = useState(false)
  const [submitted, setSubmitted] = useState(false)

  // Pré-selecionados com o status atual salvo no banco
  const [selectedAdults,   setSelectedAdults]   = useState<Set<string>>(new Set())
  const [selectedChildren, setSelectedChildren] = useState<Set<string>>(new Set())

  // ── Carrega família pelo token ──────────────────────────────
  useEffect(() => {
    async function load() {
      setLoading(true)
      const decodedToken = token ? decodeURIComponent(token) : token

      const { data, error: rpcError } = await supabase.rpc('get_family_by_token', {
        p_token: decodedToken,
      })

      let familyData: FamilyData | null = null
      let currentError: 'token_invalid' | 'token_expired' | null = null

      if (!rpcError && data?.ok) {
        familyData = data
      } else {
        console.warn('RPC get_family_by_token failed, falling back to direct query', rpcError, data)

        const { data: tokenRow, error: tokenError } = await supabase
          .from('confirm_tokens')
          .select('event_id, family_id, expires_at')
          .eq('token', decodedToken)
          .maybeSingle()

        if (tokenError || !tokenRow) {
          console.warn('confirm_tokens lookup failed', tokenError)
          currentError = 'token_invalid'
        } else if (tokenRow.expires_at && new Date(tokenRow.expires_at) < new Date()) {
          currentError = 'token_expired'
        } else {
          const [eventRes, guestsRes, childrenRes] = await Promise.all([
            supabase
              .from('events')
              .select('title, date, location_name')
              .eq('id', tokenRow.event_id)
              .single(),
            supabase
              .from('guests')
              .select('id, name, role, status')
              .eq('event_id', tokenRow.event_id)
              .eq('family_id', tokenRow.family_id),
            supabase
              .from('children')
              .select('id, name, age, needs_gift')
              .eq('family_id', tokenRow.family_id),
          ])

          if (eventRes.error || !eventRes.data) {
            console.warn('Event lookup failed', eventRes.error)
            currentError = 'token_invalid'
          } else if (guestsRes.error || !guestsRes.data) {
            console.warn('Guests lookup failed', guestsRes.error)
            currentError = 'token_invalid'
          } else if (childrenRes.error || !childrenRes.data) {
            console.warn('Children lookup failed', childrenRes.error)
            currentError = 'token_invalid'
          } else {
            familyData = {
              eventName: eventRes.data.title,
              eventDate: eventRes.data.date ?? '',
              eventLocation: eventRes.data.location_name ?? '',
              adults: guestsRes.data as Adult[],
              children: childrenRes.data as Child[],
            }
          }
        }
      }

      if (!familyData) {
        setError(currentError ?? 'token_invalid')
        setLoading(false)
        return
      }

      setFamily(familyData)

      // Pré-seleciona quem já estava confirmado / com lembrança
      setSelectedAdults(
        new Set(
          familyData.adults
            .filter(a => a.status === 'confirmed')
            .map(a => a.id)
        )
      )
      setSelectedChildren(
        new Set(
          familyData.children
            .filter(c => c.needs_gift)
            .map(c => c.id)
        )
      )
      setLoading(false)
    }
    load()
  }, [token])

  // ── Confirma presença ────────────────────────────────────────
  const handleConfirm = useCallback(async () => {
    if (!family) return
    console.log('handleConfirm', { decodedToken, selectedAdults: [...selectedAdults], selectedChildren: [...selectedChildren] })
    setSaving(true)

    try {
      const { data, error: rpcError } = await supabase.rpc('confirm_family_presence', {
        p_token:     decodedToken,
        p_adult_ids: [...selectedAdults],
        p_child_ids: [...selectedChildren],
      })

      console.log('confirm_family_presence result', { data, rpcError })

      if (rpcError || !data?.ok) {
        alert(`Erro ao salvar. ${rpcError?.message ?? data?.error ?? ''}`)
        setSaving(false)
        return
      }

      setSubmitted(true)
    } catch (error) {
      console.error('confirm_family_presence exception', error)
      alert(`Erro ao salvar. ${error}`)
    } finally {
      setSaving(false)
    }
  }, [family, token, selectedAdults, selectedChildren])

  // ── Recusa todos ─────────────────────────────────────────────
  const handleDecline = useCallback(async () => {
    if (!family) return
    if (!confirm('Deseja confirmar que nenhum membro da família vai comparecer?')) return
    console.log('handleDecline', { decodedToken })
    setSaving(true)

    try {
      const { data, error: rpcError } = await supabase.rpc('confirm_family_presence', {
        p_token:     decodedToken,
        p_adult_ids: [],   // array vazio → todos declined
        p_child_ids: [],
      })

      console.log('confirm_family_presence decline result', { data, rpcError })

      if (rpcError || !data?.ok) {
        alert(`Erro ao salvar. ${rpcError?.message ?? data?.error ?? ''}`)
        setSaving(false)
        return
      }

      setSubmitted(true)
    } catch (error) {
      console.error('confirm_family_presence decline exception', error)
      alert(`Erro ao salvar. ${error}`)
    } finally {
      setSaving(false)
    }
  }, [family, token])

  // ── Estados de carregamento / erro ───────────────────────────

  if (loading) {
    return (
      <Screen>
        <div className="flex flex-col items-center gap-3 py-16 text-gray-400">
          <span className="text-4xl animate-bounce">🎂</span>
          <p className="text-sm">Carregando...</p>
        </div>
      </Screen>
    )
  }

  if (error === 'token_expired') {
    return (
      <Screen>
        <StatusCard
          emoji="⏰"
          title="Link expirado"
          description="O prazo para confirmação encerrou. Entre em contato com quem organizou a festa."
          muted
        />
      </Screen>
    )
  }

  if (error || !family) {
    return (
      <Screen>
        <StatusCard
          emoji="🔗"
          title="Link inválido"
          description="Este link não existe ou já foi removido."
          muted
        />
      </Screen>
    )
  }

  if (submitted) {
    const ninguemVai = selectedAdults.size === 0
    return (
      <Screen>
        <StatusCard
          emoji={ninguemVai ? '😢' : '🎉'}
          title={ninguemVai ? 'Resposta salva!' : 'Presença confirmada!'}
          description={
            ninguemVai
              ? 'Avisamos aos organizadores que vocês não poderão ir. Até a próxima!'
              : `Nos vemos em ${formatDate(family.eventDate)} na festa de ${family.eventName}! 🥳`
          }
        />
        <button
          onClick={() => setSubmitted(false)}
          className="mt-4 text-sm text-violet-600 underline underline-offset-2"
        >
          Alterar resposta
        </button>
      </Screen>
    )
  }

  // ── Tela principal ────────────────────────────────────────────

  const noOneSelected = selectedAdults.size === 0

  return (
    <Screen>
      {/* Cabeçalho */}
      <div className="text-center mb-6">
        <p className="text-3xl mb-2">🎈</p>
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">
          {family.eventName}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 capitalize">
          {formatDate(family.eventDate)}
        </p>
        {family.eventLocation && (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            📍 {family.eventLocation}
          </p>
        )}
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 text-center">
        Marque quem vai comparecer à festa:
      </p>

      {/* Adultos */}
      <section className="mb-5">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
          Adultos
        </h2>
        <ul className="space-y-2">
          {family.adults.map(adult => (
            <li key={adult.id}>
              <label className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 cursor-pointer select-none hover:border-violet-400 transition-colors">
                <input
                  type="checkbox"
                  className="w-5 h-5 accent-violet-600 rounded"
                  checked={selectedAdults.has(adult.id)}
                  onChange={() => setSelectedAdults(prev => toggle(prev, adult.id))}
                />
                <span className="flex-1 font-medium text-gray-800 dark:text-gray-100">
                  {adult.name}
                </span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${ROLE_COLOR[adult.role]}`}>
                  {ROLE_LABEL[adult.role]}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      {/* Crianças */}
      {family.children.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
            Crianças
          </h2>
          <ul className="space-y-2">
            {family.children.map(child => (
              <li key={child.id}>
                <label className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 cursor-pointer select-none hover:border-violet-400 transition-colors">
                  <input
                    type="checkbox"
                    className="w-5 h-5 accent-violet-600 rounded"
                    checked={selectedChildren.has(child.id)}
                    onChange={() => setSelectedChildren(prev => toggle(prev, child.id))}
                  />
                  <span className="flex-1 font-medium text-gray-800 dark:text-gray-100">
                    {child.name}
                    {child.age != null && (
                      <span className="ml-1 text-sm text-gray-400 font-normal">
                        ({child.age} {child.age === 1 ? 'ano' : 'anos'})
                      </span>
                    )}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Aviso se ninguém selecionado */}
      {noOneSelected && (
        <p className="text-xs text-amber-600 dark:text-amber-400 text-center mb-3">
          Nenhum adulto selecionado — isso confirmará que a família não vai.
        </p>
      )}

      {/* Botões */}
      <div className="flex flex-col gap-2">
        <button
          onClick={handleConfirm}
          disabled={saving}
          className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold transition-colors disabled:opacity-60"
        >
          {saving ? 'Salvando...' : noOneSelected ? 'Confirmar que não vou' : 'Confirmar presença ✓'}
        </button>

        {!noOneSelected && (
          <button
            onClick={handleDecline}
            disabled={saving}
            className="w-full py-2 text-sm text-gray-400 hover:text-red-500 transition-colors"
          >
            Não vou conseguir ir 😔
          </button>
        )}
      </div>
    </Screen>
  )
}

// ── Sub-componentes ──────────────────────────────────────────

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-start justify-center px-4 py-10">
      <div className="w-full max-w-md">
        {/* Logo mínimo */}
        <div className="flex justify-center mb-6">
          <img src="/logo-niver.png" alt="Niver" className="h-8 opacity-80" />
        </div>
        {children}
        <p className="text-center text-xs text-gray-300 dark:text-gray-600 mt-8">
          Powered by Niver · niverfest.netlify.app
        </p>
      </div>
    </div>
  )
}

function StatusCard({
  emoji,
  title,
  description,
  muted = false,
}: {
  emoji: string
  title: string
  description: string
  muted?: boolean
}) {
  return (
    <div className={`rounded-2xl p-8 text-center border ${
      muted
        ? 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
        : 'bg-violet-50 dark:bg-violet-950 border-violet-200 dark:border-violet-800'
    }`}>
      <p className="text-5xl mb-4">{emoji}</p>
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-2">{title}</h2>
      <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
    </div>
  )
}