// src/store/niver-store.ts
import { create } from "zustand";
import { supabase } from "@/lib/supabase";
import type { EventRow, GuestRow, ChildRow, EventMemberRow, AcceptInviteResult } from "@/lib/supabase";

// ── Tipos públicos ─────────────────────────────────────────────────────────────

export type GuestStatus = "confirmed" | "pending" | "declined";
export type GuestRole = "pai" | "mae" | "outro";
export type ChildSlot = "crianca1" | "crianca2" | "crianca3";
export type MemberRole = "owner" | "editor" | "viewer";

export interface NiverEvent {
  id: string;
  title: string;
  birthdayPerson: string;
  date?: string;
  time?: string;
  locationName?: string;
  address?: string;
  notes?: string;
  maxGuests?: number | null;
  adultFreeLimit: number;
  childFreeLimit: number;
  giftExtraPercentage: number;
  giftManualOverride?: number | null;
  adultOveragePrice: number;
  childOveragePrice: number;
  childPayingAge: number; // ✅ NOVO v9
  createdAt: string;
  myRole?: MemberRole;
}

export interface Guest {
  id: string;
  eventId: string;
  name: string;
  phone?: string;
  status: GuestStatus;
  notes?: string;
  role?: GuestRole;
  attended?: boolean;
  familyId: string | null;
}

export interface Child {
  id: string;
  guestId: string;
  familyId: string | null;
  name: string;
  age: number | null;
  gender?: "M" | "F" | "";
  needsGift: boolean;
  slot?: ChildSlot;
  attended?: boolean;
}

// ✅ NOVO v11 — família convidada por link, ainda sem cadastro preenchido
export interface PendingFamilyLink {
  familyId: string;
  eventId: string;
  token: string;
  expiresAt: string | null;
}

// ── Mapeamento DB → modelo local ──────────────────────────────────────────────

function rowToEvent(row: EventRow, myRole?: MemberRole): NiverEvent {
  return {
    id: row.id,
    title: row.title,
    birthdayPerson: row.birthday_person,
    date: row.date ?? undefined,
    time: row.time ?? undefined,
    locationName: row.location_name ?? undefined,
    address: row.address ?? undefined,
    notes: row.notes ?? undefined,
    maxGuests: row.max_guests,
    adultFreeLimit: row.adult_free_limit,
    childFreeLimit: row.child_free_limit,
    giftExtraPercentage: row.gift_extra_pct,
    giftManualOverride: row.gift_manual_override,
    adultOveragePrice: row.adult_overage_price ?? 0,
    childOveragePrice: row.child_overage_price ?? 0,
    childPayingAge: row.child_paying_age ?? 5, // ✅ NOVO v9
    createdAt: row.created_at,
    myRole,
  };
}

function rowToGuest(row: GuestRow): Guest {
  return {
    id: row.id,
    eventId: row.event_id,
    name: row.name,
    phone: row.phone ?? undefined,
    status: row.status,
    notes: row.notes ?? undefined,
    role: (row.role as GuestRole) ?? undefined,
    attended: row.attended,
    familyId: row.family_id ?? null,
  };
}

function rowToChild(row: ChildRow): Child {
  return {
    id: row.id,
    guestId: row.guest_id,
    familyId: row.family_id ?? null,
    name: row.name,
    age: row.age,
    gender: (row.gender as "M" | "F" | "") ?? "",
    needsGift: row.needs_gift,
    slot: (row.slot as ChildSlot) ?? undefined,
    attended: row.attended,
  };
}

// ── Tipo do row com join de event_members ─────────────────────────────────────

type MemberWithEvent = EventMemberRow & { events: EventRow | null };

// ── Estado e store ─────────────────────────────────────────────────────────────

interface State {
  events: NiverEvent[];
  guests: Guest[];
  children: Child[];
  pendingFamilyLinks: PendingFamilyLink[]; // ✅ NOVO v11
  loading: boolean;
  error: string | null;

  loadAll: () => Promise<void>;
  loadEvent: (eventId: string) => Promise<void>;
  loadPendingFamilyLinks: (eventId: string) => Promise<void>; // ✅ NOVO v11
  createFamilyLink: (eventId: string, familyId?: string) => Promise<{ token: string; familyId: string; expiresAt: string | null }>; // ✅ NOVO v11
  createEventLink: (eventId: string) => Promise<{ token: string; expiresAt: string | null }>; // ✅ NOVO v11 (link único do grupo)
  cancelPendingFamilyLink: (familyId: string) => Promise<void>; // ✅ NOVO v11;

  createEvent: (e: Omit<NiverEvent, "id" | "createdAt" | "myRole">) => Promise<string>;
  updateEvent: (id: string, patch: Partial<NiverEvent>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;

  addGuest: (g: Omit<Guest, "id">) => Promise<string>;
  updateGuest: (id: string, patch: Partial<Guest>) => Promise<void>;
  deleteGuest: (id: string) => Promise<void>;

  addChild: (c: Omit<Child, "id">) => Promise<string>;
  updateChild: (id: string, patch: Partial<Child>) => Promise<void>;
  deleteChild: (id: string) => Promise<void>;

  createInvite: (eventId: string, role?: "editor" | "viewer") => Promise<string | null>;
}

export const useNiverStore = create<State>()((set, get) => ({
  events: [],
  guests: [],
  children: [],
  pendingFamilyLinks: [],
  loading: false,
  error: null,

  // ── loadAll ────────────────────────────────────────────────────────────────
  loadAll: async () => {
    set({ loading: true, error: null });
    try {
      // Só as MINHAS linhas: sem o filtro, a consulta devolve as linhas de
      // TODOS os membros da festa (a política RLS permite ver os membros
      // dos meus eventos) e o sort por prioridade + dedupe por festa
      // ficava com a linha do dono — todo membro virava "owner" no app.
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        set({ events: [], loading: false });
        return;
      }
      const { data, error } = await supabase
        .from("event_members")
        .select("user_id, role, events(*)")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const seen = new Set<string>();
      const events: NiverEvent[] = (data ?? [])
        .sort((a, b) => {
          const priority = { owner: 0, editor: 1, viewer: 2 };
          return (priority[a.role as MemberRole] ?? 9) - (priority[b.role as MemberRole] ?? 9);
        })
        .flatMap((m: MemberWithEvent) => {
          const row = m.events;
          if (!row || m.user_id !== user.id || seen.has(row.id)) return [];
          seen.add(row.id);
          return [rowToEvent(row, m.role as MemberRole)];
        });

      set({ events, loading: false });
    } catch (err: unknown) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  // ── loadEvent ──────────────────────────────────────────────────────────────
  loadEvent: async (eventId: string) => {
    set({ loading: true });
    try {
      const [{ data: gData, error: gErr }, { data: cData, error: cErr }] = await Promise.all([
        supabase.from("guests").select("*").eq("event_id", eventId).order("name"),
        supabase
          .from("children")
          .select("*, guests!inner(event_id)")
          .eq("guests.event_id", eventId)
          .order("name"),
      ]);

      if (gErr) throw gErr;
      if (cErr) throw cErr;

      const guests = (gData ?? []).map((r: GuestRow) => rowToGuest(r));
      const children = (cData ?? []).map((r: ChildRow) => rowToChild(r));

      const guestIds = new Set(guests.map((g) => g.id));
      set((s) => ({
        guests: [
          ...s.guests.filter((g) => g.eventId !== eventId),
          ...guests,
        ],
        children: [
          ...s.children.filter((c) => !guestIds.has(c.guestId)),
          ...children,
        ],
        loading: false,
      }));
    } catch (err: unknown) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  // ── createEvent ────────────────────────────────────────────────────────────
  createEvent: async (e) => {
    const { data, error } = await supabase.rpc("create_event", {
      p_title: e.title,
      p_birthday_person: e.birthdayPerson,
      p_date: e.date ?? null,
      p_time: e.time ?? null,
      p_location_name: e.locationName ?? null,
      p_address: e.address ?? null,
      p_notes: e.notes ?? null,
      p_max_guests: e.maxGuests ?? null,
      p_adult_free_limit: e.adultFreeLimit,
      p_child_free_limit: e.childFreeLimit,
      p_gift_extra_pct: e.giftExtraPercentage,
    });

    if (error) throw error;

    const id = data as string;
    const newEvent: NiverEvent = { ...e, id, createdAt: new Date().toISOString(), myRole: "owner" };
    set((s) => ({ events: [newEvent, ...s.events] }));
    return id;
  },

  // ── updateEvent ────────────────────────────────────────────────────────────
  updateEvent: async (id, patch) => {
    const dbPatch: Record<string, unknown> = {};
    if (patch.title !== undefined) dbPatch.title = patch.title;
    if (patch.birthdayPerson !== undefined) dbPatch.birthday_person = patch.birthdayPerson;
    if (patch.date !== undefined) dbPatch.date = patch.date || null;
    if (patch.time !== undefined) dbPatch.time = patch.time || null;
    if (patch.locationName !== undefined) dbPatch.location_name = patch.locationName || null;
    if (patch.address !== undefined) dbPatch.address = patch.address || null;
    if (patch.notes !== undefined) dbPatch.notes = patch.notes || null;
    if (patch.maxGuests !== undefined) dbPatch.max_guests = patch.maxGuests;
    if (patch.adultFreeLimit !== undefined) dbPatch.adult_free_limit = patch.adultFreeLimit;
    if (patch.childFreeLimit !== undefined) dbPatch.child_free_limit = patch.childFreeLimit;
    if (patch.giftExtraPercentage !== undefined) dbPatch.gift_extra_pct = patch.giftExtraPercentage;
    if (patch.giftManualOverride !== undefined) dbPatch.gift_manual_override = patch.giftManualOverride ?? null;
    if (patch.adultOveragePrice !== undefined) dbPatch.adult_overage_price = patch.adultOveragePrice;
    if (patch.childOveragePrice !== undefined) dbPatch.child_overage_price = patch.childOveragePrice;
    if (patch.childPayingAge !== undefined) dbPatch.child_paying_age = patch.childPayingAge; // ✅ NOVO v9

    const { error } = await supabase.from("events").update(dbPatch).eq("id", id);
    if (error) throw error;

    set((s) => ({
      events: s.events.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  },

  // ── deleteEvent ────────────────────────────────────────────────────────────
  deleteEvent: async (id) => {
    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) throw error;

    set((s) => {
      const guestIds = s.guests.filter((g) => g.eventId === id).map((g) => g.id);
      return {
        events: s.events.filter((e) => e.id !== id),
        guests: s.guests.filter((g) => g.eventId !== id),
        children: s.children.filter((c) => !guestIds.includes(c.guestId)),
      };
    });
  },

  // ── addGuest ───────────────────────────────────────────────────────────────
  addGuest: async (g) => {
    const { data, error } = await supabase
      .from("guests")
      .insert({
        event_id: g.eventId,
        name: g.name,
        phone: g.phone ?? null,
        status: g.status,
        notes: g.notes ?? null,
        role: g.role ?? null,
        attended: g.attended ?? false,
        family_id: g.familyId ?? null,
      })
      .select()
      .single();

    if (error) throw error;

    const guest = rowToGuest(data as GuestRow);
    set((s) => ({ guests: [...s.guests, guest] }));
    return guest.id;
  },

  // ── updateGuest ────────────────────────────────────────────────────────────
  updateGuest: async (id, patch) => {
    const dbPatch: Record<string, unknown> = {};
    if (patch.name !== undefined) dbPatch.name = patch.name;
    if (patch.phone !== undefined) dbPatch.phone = patch.phone;
    if (patch.status !== undefined) dbPatch.status = patch.status;
    if (patch.notes !== undefined) dbPatch.notes = patch.notes;
    if (patch.role !== undefined) dbPatch.role = patch.role;
    if (patch.attended !== undefined) dbPatch.attended = patch.attended;

    const { error } = await supabase.from("guests").update(dbPatch).eq("id", id);
    if (error) throw error;

    set((s) => ({
      guests: s.guests.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
  },

  // ── deleteGuest ────────────────────────────────────────────────────────────
  deleteGuest: async (id) => {
    const { error } = await supabase.from("guests").delete().eq("id", id);
    if (error) throw error;

    set((s) => ({
      guests: s.guests.filter((g) => g.id !== id),
      children: s.children.filter((c) => c.guestId !== id),
    }));
  },

  // ── addChild ───────────────────────────────────────────────────────────────
  addChild: async (c) => {
    const { data, error } = await supabase
      .from("children")
      .insert({
        guest_id: c.guestId,
        family_id: c.familyId ?? null,
        name: c.name,
        age: c.age,
        gender: c.gender ?? null,
        needs_gift: c.needsGift,
        slot: c.slot ?? null,
        attended: c.attended ?? false,
      })
      .select()
      .single();

    if (error) throw error;

    const child = rowToChild(data as ChildRow);
    set((s) => ({ children: [...s.children, child] }));
    return child.id;
  },

  // ── updateChild ────────────────────────────────────────────────────────────
  updateChild: async (id, patch) => {
    const dbPatch: Record<string, unknown> = {};
    if (patch.name !== undefined) dbPatch.name = patch.name;
    if (patch.age !== undefined) dbPatch.age = patch.age;
    if (patch.gender !== undefined) dbPatch.gender = patch.gender;
    if (patch.needsGift !== undefined) dbPatch.needs_gift = patch.needsGift;
    if (patch.slot !== undefined) dbPatch.slot = patch.slot;
    if (patch.attended !== undefined) dbPatch.attended = patch.attended;

    const { error } = await supabase.from("children").update(dbPatch).eq("id", id);
    if (error) throw error;

    set((s) => ({
      children: s.children.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  },

  // ── deleteChild ────────────────────────────────────────────────────────────
  deleteChild: async (id) => {
    const { error } = await supabase.from("children").delete().eq("id", id);
    if (error) throw error;

    set((s) => ({ children: s.children.filter((c) => c.id !== id) }));
  },

  // ── createInvite ───────────────────────────────────────────────────────────
  createInvite: async (eventId, role = "viewer") => {
    const { data, error } = await supabase
      .from("invites")
      .insert({ event_id: eventId, role })
      .select("token")
      .single();

    if (error) { console.error(error); return null; }
    return (data as { token: string }).token;
  },

  // ── loadPendingFamilyLinks ✅ NOVO v11 ──────────────────────────────────────
  // Busca links de confirmação do evento cuja família ainda não tem nenhum
  // guest cadastrado (ou seja, aguardando o convidado preencher pelo link).
  loadPendingFamilyLinks: async (eventId) => {
    const { data, error } = await supabase
      .from("confirm_tokens")
      .select("family_id, token, expires_at")
      .eq("event_id", eventId);

    if (error) { console.error(error); return; }

    const existingFamilyIds = new Set(
      get().guests.filter((g) => g.eventId === eventId).map((g) => g.familyId).filter(Boolean)
    );

    const pending: PendingFamilyLink[] = (data ?? [])
      .filter((row) => !existingFamilyIds.has(row.family_id))
      .map((row) => ({
        familyId: row.family_id as string,
        eventId,
        token: row.token as string,
        expiresAt: row.expires_at as string | null,
      }));

    set((s) => ({
      pendingFamilyLinks: [
        ...s.pendingFamilyLinks.filter((p) => p.eventId !== eventId),
        ...pending,
      ],
    }));
  },

  // ── createFamilyLink ✅ NOVO v11 ─────────────────────────────────────────────
  // Gera (ou reaproveita) um link de convite. Sem familyId, cria uma família
  // vazia nova para o convidado preencher tudo pelo link.
  createFamilyLink: async (eventId, familyId) => {
    const { data, error } = await supabase.rpc("create_family_link", {
      p_event_id: eventId,
      p_family_id: familyId ?? null,
    });

    if (error) throw error;

    const result = data as { token: string; family_id: string; expires_at: string | null };

    // só vira card "aguardando cadastro" se a família ainda não tem guests
    const hasGuests = get().guests.some((g) => g.familyId === result.family_id);
    if (!hasGuests) {
      set((s) => ({
        pendingFamilyLinks: [
          ...s.pendingFamilyLinks.filter((p) => p.familyId !== result.family_id),
          { familyId: result.family_id, eventId, token: result.token, expiresAt: result.expires_at },
        ],
      }));
    }

    return { token: result.token, familyId: result.family_id, expiresAt: result.expires_at };
  },

  // ── createEventLink ✅ NOVO v11 ──────────────────────────────────────────────
  // Link único do evento (pra mandar no grupo do WhatsApp). Qualquer pessoa
  // que preencher por esse link cria uma família nova — não edita famílias
  // existentes. Reaproveitado se já existir um pra este evento.
  createEventLink: async (eventId) => {
    const { data, error } = await supabase.rpc("create_event_link", { p_event_id: eventId });
    if (error) throw error;
    const result = data as { token: string; expires_at: string | null };
    return { token: result.token, expiresAt: result.expires_at };
  },

  // ── cancelPendingFamilyLink ✅ NOVO v11 ──────────────────────────────────────
  // Cancela um convite ainda não preenchido (apaga o token; a família vazia
  // não tem guests então não sobra nada órfão no banco).
  cancelPendingFamilyLink: async (familyId) => {
    const { error } = await supabase.from("confirm_tokens").delete().eq("family_id", familyId);
    if (error) throw error;
    set((s) => ({ pendingFamilyLinks: s.pendingFamilyLinks.filter((p) => p.familyId !== familyId) }));
  },
}));

// ── Seletores / métricas ───────────────────────────────────────────────────────

function getConfirmedFamilyIds(guests: Guest[]): Set<string> {
  return new Set(
    guests
      .filter((g) => g.status === "confirmed" && g.familyId !== null)
      .map((g) => g.familyId as string)
  );
}

export function getEventMetrics(eventId: string, state: Pick<State, "events" | "guests" | "children">) {
  const event = state.events.find((e) => e.id === eventId);
  const guests = state.guests.filter((g) => g.eventId === eventId);
  const guestIds = guests.map((g) => g.id);
  const children = state.children.filter((c) => guestIds.includes(c.guestId));

  const confirmed = guests.filter((g) => g.status === "confirmed");
  const pending = guests.filter((g) => g.status === "pending");
  const declined = guests.filter((g) => g.status === "declined");

  const confirmedFamilies = getConfirmedFamilyIds(guests);
  const confirmedChildren = children.filter(
    (c) => c.familyId !== null && confirmedFamilies.has(c.familyId)
  );

  const totalAdults = guests.length;
  const totalChildren = children.length;
  const totalConfirmedAdults = confirmed.length;
  const totalConfirmedChildren = confirmedChildren.length;

  const adultLimit = event?.adultFreeLimit ?? 0;
  const childLimit = event?.childFreeLimit ?? 0;
  const adultRemaining = Math.max(0, adultLimit - totalConfirmedAdults);
  const childRemaining = Math.max(0, childLimit - totalConfirmedChildren);

  // ✅ NOVO v9: apenas crianças com idade >= childPayingAge contam no excedente
  const childPayingAge = event?.childPayingAge ?? 5;
  const payingChildren = confirmedChildren.filter(
    (c) => c.age != null && c.age >= childPayingAge
  );

  const adultOverage = Math.max(0, totalConfirmedAdults - adultLimit);
  const childOverage = Math.max(0, payingChildren.length - childLimit);
  const adultOveragePrice = event?.adultOveragePrice ?? 0;
  const childOveragePrice = event?.childOveragePrice ?? 0;
  const adultOverageTotal = adultOverage * adultOveragePrice;
  const childOverageTotal = childOverage * childOveragePrice;
  const totalOverageCost = adultOverageTotal + childOverageTotal;

  const childrenNeedingGift = confirmedChildren.filter((c) => c.needsGift).length;
  const extraPct = event?.giftExtraPercentage ?? 0;
  const baseGifts = childrenNeedingGift;
  const extraGifts = Math.ceil(baseGifts * (extraPct / 100));
  const totalGifts = event?.giftManualOverride != null
    ? event.giftManualOverride
    : baseGifts + extraGifts;

  const ageBuckets: Record<string, number> = { "0-1": 0, "2-7": 0, "8-11": 0, "+12": 0, "?": 0 };
  for (const c of confirmedChildren) {
    if (c.age == null) ageBuckets["?"]++;
    else if (c.age <= 1) ageBuckets["0-1"]++;
    else if (c.age <= 7) ageBuckets["2-7"]++;
    else if (c.age <= 11) ageBuckets["8-11"]++;
    else ageBuckets["+12"]++;
  }

  // ✅ NOVO v10: presença no dia — calculada a partir do campo attended no store
  const confirmedGuestIds = new Set(confirmed.map((g) => g.id));
  const attendedAdults = confirmed.filter((g) => g.attended === true).length;
  const attendedChildren = confirmedChildren.filter((c) => c.attended === true).length;

  return {
    event, guests, children,
    confirmed: confirmed.length,
    pending: pending.length,
    declined: declined.length,
    totalAdults, totalChildren,
    totalConfirmedAdults, totalConfirmedChildren,
    totalPeople: totalConfirmedAdults + totalConfirmedChildren,
    adultLimit, childLimit, adultRemaining, childRemaining,
    adultPct: adultLimit ? totalConfirmedAdults / adultLimit : 0,
    childPct: childLimit ? totalConfirmedChildren / childLimit : 0,
    adultOverage, childOverage,
    adultOveragePrice, childOveragePrice,
    adultOverageTotal, childOverageTotal,
    totalOverageCost,
    childPayingAge, // ✅ NOVO v9
    baseGifts, extraGifts, totalGifts, ageBuckets,
    attendedAdults,   // ✅ NOVO v10
    attendedChildren, // ✅ NOVO v10
  };
}
