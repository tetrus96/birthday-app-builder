import { create } from "zustand";
import { s as supabase, c as signOut } from "./useSession-i_EK-wvR.js";
import { jsxs, jsx } from "react/jsx-runtime";
import { useRouterState, useNavigate, Link } from "@tanstack/react-router";
import { PartyPopper, Home, Plus, LogOut } from "lucide-react";
function rowToEvent(row, myRole) {
  return {
    id: row.id,
    title: row.title,
    birthdayPerson: row.birthday_person,
    date: row.date ?? void 0,
    time: row.time ?? void 0,
    locationName: row.location_name ?? void 0,
    address: row.address ?? void 0,
    notes: row.notes ?? void 0,
    maxGuests: row.max_guests,
    adultFreeLimit: row.adult_free_limit,
    childFreeLimit: row.child_free_limit,
    giftExtraPercentage: row.gift_extra_pct,
    giftManualOverride: row.gift_manual_override,
    createdAt: row.created_at,
    myRole
  };
}
function rowToGuest(row) {
  return {
    id: row.id,
    eventId: row.event_id,
    name: row.name,
    phone: row.phone ?? void 0,
    status: row.status,
    notes: row.notes ?? void 0,
    role: row.role ?? void 0,
    attended: row.attended
  };
}
function rowToChild(row) {
  return {
    id: row.id,
    guestId: row.guest_id,
    name: row.name,
    age: row.age,
    gender: row.gender ?? "",
    needsGift: row.needs_gift,
    slot: row.slot ?? void 0,
    attended: row.attended
  };
}
const useNiverStore = create()((set, get) => ({
  events: [],
  guests: [],
  children: [],
  loading: false,
  error: null,
  // ── loadAll ────────────────────────────────────────────────────────────────
  loadAll: async () => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase.from("event_members").select("role, events(*)").order("created_at", { ascending: false });
      if (error) throw error;
      const events = (data ?? []).flatMap((m) => {
        const row = m.events;
        if (!row) return [];
        return [rowToEvent(row, m.role)];
      });
      set({ events, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },
  // ── loadEvent ──────────────────────────────────────────────────────────────
  loadEvent: async (eventId) => {
    set({ loading: true });
    try {
      const [{ data: gData, error: gErr }, { data: cData, error: cErr }] = await Promise.all([
        supabase.from("guests").select("*").eq("event_id", eventId).order("name"),
        supabase.from("children").select("*, guests!inner(event_id)").eq("guests.event_id", eventId).order("name")
      ]);
      if (gErr) throw gErr;
      if (cErr) throw cErr;
      const guests = (gData ?? []).map((r) => rowToGuest(r));
      const children = (cData ?? []).map((r) => rowToChild(r));
      const guestIds = new Set(guests.map((g) => g.id));
      set((s) => ({
        guests: [
          ...s.guests.filter((g) => g.eventId !== eventId),
          ...guests
        ],
        children: [
          ...s.children.filter((c) => !guestIds.has(c.guestId)),
          ...children
        ],
        loading: false
      }));
    } catch (err) {
      set({ error: err.message, loading: false });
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
      p_gift_extra_pct: e.giftExtraPercentage
    });
    if (error) throw error;
    const id = data;
    const newEvent = { ...e, id, createdAt: (/* @__PURE__ */ new Date()).toISOString(), myRole: "owner" };
    set((s) => ({ events: [newEvent, ...s.events] }));
    return id;
  },
  // ── updateEvent ────────────────────────────────────────────────────────────
  updateEvent: async (id, patch) => {
    const dbPatch = {};
    if (patch.title !== void 0) dbPatch.title = patch.title;
    if (patch.birthdayPerson !== void 0) dbPatch.birthday_person = patch.birthdayPerson;
    if (patch.date !== void 0) dbPatch.date = patch.date || null;
    if (patch.time !== void 0) dbPatch.time = patch.time || null;
    if (patch.locationName !== void 0) dbPatch.location_name = patch.locationName || null;
    if (patch.address !== void 0) dbPatch.address = patch.address || null;
    if (patch.notes !== void 0) dbPatch.notes = patch.notes || null;
    if (patch.maxGuests !== void 0) dbPatch.max_guests = patch.maxGuests;
    if (patch.adultFreeLimit !== void 0) dbPatch.adult_free_limit = patch.adultFreeLimit;
    if (patch.childFreeLimit !== void 0) dbPatch.child_free_limit = patch.childFreeLimit;
    if (patch.giftExtraPercentage !== void 0) dbPatch.gift_extra_pct = patch.giftExtraPercentage;
    if (patch.giftManualOverride !== void 0) dbPatch.gift_manual_override = patch.giftManualOverride;
    const { error } = await supabase.from("events").update(dbPatch).eq("id", id);
    if (error) throw error;
    set((s) => ({
      events: s.events.map((e) => e.id === id ? { ...e, ...patch } : e)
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
        children: s.children.filter((c) => !guestIds.includes(c.guestId))
      };
    });
  },
  // ── addGuest ───────────────────────────────────────────────────────────────
  addGuest: async (g) => {
    const { data, error } = await supabase.from("guests").insert({
      event_id: g.eventId,
      name: g.name,
      phone: g.phone ?? null,
      status: g.status,
      notes: g.notes ?? null,
      role: g.role ?? null,
      attended: g.attended ?? false
    }).select().single();
    if (error) throw error;
    const guest = rowToGuest(data);
    set((s) => ({ guests: [...s.guests, guest] }));
    return guest.id;
  },
  // ── updateGuest ────────────────────────────────────────────────────────────
  updateGuest: async (id, patch) => {
    const dbPatch = {};
    if (patch.name !== void 0) dbPatch.name = patch.name;
    if (patch.phone !== void 0) dbPatch.phone = patch.phone;
    if (patch.status !== void 0) dbPatch.status = patch.status;
    if (patch.notes !== void 0) dbPatch.notes = patch.notes;
    if (patch.role !== void 0) dbPatch.role = patch.role;
    if (patch.attended !== void 0) dbPatch.attended = patch.attended;
    const { error } = await supabase.from("guests").update(dbPatch).eq("id", id);
    if (error) throw error;
    set((s) => ({
      guests: s.guests.map((g) => g.id === id ? { ...g, ...patch } : g)
    }));
  },
  // ── deleteGuest ────────────────────────────────────────────────────────────
  deleteGuest: async (id) => {
    const { error } = await supabase.from("guests").delete().eq("id", id);
    if (error) throw error;
    set((s) => ({
      guests: s.guests.filter((g) => g.id !== id),
      children: s.children.filter((c) => c.guestId !== id)
    }));
  },
  // ── addChild ───────────────────────────────────────────────────────────────
  addChild: async (c) => {
    const { data, error } = await supabase.from("children").insert({
      guest_id: c.guestId,
      name: c.name,
      age: c.age,
      gender: c.gender ?? null,
      needs_gift: c.needsGift,
      slot: c.slot ?? null,
      attended: c.attended ?? false
    }).select().single();
    if (error) throw error;
    const child = rowToChild(data);
    set((s) => ({ children: [...s.children, child] }));
    return child.id;
  },
  // ── updateChild ────────────────────────────────────────────────────────────
  updateChild: async (id, patch) => {
    const dbPatch = {};
    if (patch.name !== void 0) dbPatch.name = patch.name;
    if (patch.age !== void 0) dbPatch.age = patch.age;
    if (patch.gender !== void 0) dbPatch.gender = patch.gender;
    if (patch.needsGift !== void 0) dbPatch.needs_gift = patch.needsGift;
    if (patch.slot !== void 0) dbPatch.slot = patch.slot;
    if (patch.attended !== void 0) dbPatch.attended = patch.attended;
    const { error } = await supabase.from("children").update(dbPatch).eq("id", id);
    if (error) throw error;
    set((s) => ({
      children: s.children.map((c) => c.id === id ? { ...c, ...patch } : c)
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
    const { data, error } = await supabase.from("invites").insert({ event_id: eventId, role }).select("token").single();
    if (error) {
      console.error(error);
      return null;
    }
    return data.token;
  }
}));
function getEventMetrics(eventId, state) {
  const event = state.events.find((e) => e.id === eventId);
  const guests = state.guests.filter((g) => g.eventId === eventId);
  const guestIds = guests.map((g) => g.id);
  const children = state.children.filter((c) => guestIds.includes(c.guestId));
  const confirmed = guests.filter((g) => g.status === "confirmed");
  const pending = guests.filter((g) => g.status === "pending");
  const declined = guests.filter((g) => g.status === "declined");
  const confirmedIds = confirmed.map((g) => g.id);
  const confirmedChildren = children.filter((c) => confirmedIds.includes(c.guestId));
  const totalAdults = guests.length;
  const totalChildren = children.length;
  const totalConfirmedAdults = confirmed.length;
  const totalConfirmedChildren = confirmedChildren.length;
  const adultLimit = event?.adultFreeLimit ?? 0;
  const childLimit = event?.childFreeLimit ?? 0;
  const adultRemaining = Math.max(0, adultLimit - totalConfirmedAdults);
  const childRemaining = Math.max(0, childLimit - totalConfirmedChildren);
  const childrenNeedingGift = confirmedChildren.filter((c) => c.needsGift).length;
  const extraPct = event?.giftExtraPercentage ?? 0;
  const baseGifts = childrenNeedingGift;
  const extraGifts = Math.ceil(baseGifts * (extraPct / 100));
  const totalGifts = event?.giftManualOverride != null ? event.giftManualOverride : baseGifts + extraGifts;
  const ageBuckets = { "0-3": 0, "4-7": 0, "8-12": 0, "13+": 0, "?": 0 };
  for (const c of confirmedChildren) {
    if (c.age == null) ageBuckets["?"]++;
    else if (c.age <= 3) ageBuckets["0-3"]++;
    else if (c.age <= 7) ageBuckets["4-7"]++;
    else if (c.age <= 12) ageBuckets["8-12"]++;
    else ageBuckets["13+"]++;
  }
  return {
    event,
    guests,
    children,
    confirmed: confirmed.length,
    pending: pending.length,
    declined: declined.length,
    totalAdults,
    totalChildren,
    totalConfirmedAdults,
    totalConfirmedChildren,
    totalPeople: totalConfirmedAdults + totalConfirmedChildren,
    adultLimit,
    childLimit,
    adultRemaining,
    childRemaining,
    adultPct: adultLimit ? totalConfirmedAdults / adultLimit : 0,
    childPct: childLimit ? totalConfirmedChildren / childLimit : 0,
    baseGifts,
    extraGifts,
    totalGifts,
    ageBuckets
  };
}
function AppShell({ children }) {
  const { location } = useRouterState();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";
  async function handleSignOut() {
    await signOut();
    navigate({ to: "/auth" });
  }
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-gradient-soft", children: [
    /* @__PURE__ */ jsx("header", { className: "sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6", children: [
      /* @__PURE__ */ jsxs(Link, { to: "/", className: "flex items-center gap-2 group", children: [
        /* @__PURE__ */ jsx("div", { className: "flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary shadow-glow transition-transform group-hover:scale-105", children: /* @__PURE__ */ jsx(PartyPopper, { className: "h-5 w-5 text-primary-foreground" }) }),
        /* @__PURE__ */ jsxs("div", { className: "leading-tight", children: [
          /* @__PURE__ */ jsx("div", { className: "font-display text-lg font-bold tracking-tight", children: "Niver" }),
          /* @__PURE__ */ jsx("div", { className: "text-[11px] text-muted-foreground -mt-0.5", children: "Planeje sem estresse" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
        !isHome ? /* @__PURE__ */ jsxs(Link, { to: "/", className: "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors", children: [
          /* @__PURE__ */ jsx(Home, { className: "h-4 w-4" }),
          " Festas"
        ] }) : /* @__PURE__ */ jsxs(Link, { to: "/event/new", className: "inline-flex items-center gap-1.5 rounded-full bg-gradient-primary px-3.5 py-1.5 text-sm font-medium text-primary-foreground shadow-soft hover:shadow-glow transition-shadow", children: [
          /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }),
          " Nova"
        ] }),
        /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: handleSignOut,
            title: "Sair",
            className: "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors",
            children: [
              /* @__PURE__ */ jsx(LogOut, { className: "h-4 w-4" }),
              /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: "Sair" })
            ]
          }
        )
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("main", { className: "mx-auto max-w-5xl px-4 pb-24 pt-6 sm:px-6", children })
  ] });
}
export {
  AppShell as A,
  getEventMetrics as g,
  useNiverStore as u
};
