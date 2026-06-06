import { create } from "zustand";
import { s as supabase } from "./useSession-DWaWgFr_.js";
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
    adultOveragePrice: row.adult_overage_price ?? 0,
    childOveragePrice: row.child_overage_price ?? 0,
    childPayingAge: row.child_paying_age ?? 5,
    // ✅ NOVO v9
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
    attended: row.attended,
    familyId: row.family_id ?? null
  };
}
function rowToChild(row) {
  return {
    id: row.id,
    guestId: row.guest_id,
    familyId: row.family_id ?? null,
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
      const seen = /* @__PURE__ */ new Set();
      const events = (data ?? []).sort((a, b) => {
        const priority = { owner: 0, editor: 1, viewer: 2 };
        return (priority[a.role] ?? 9) - (priority[b.role] ?? 9);
      }).flatMap((m) => {
        const row = m.events;
        if (!row || seen.has(row.id)) return [];
        seen.add(row.id);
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
    if (patch.giftManualOverride !== void 0) dbPatch.gift_manual_override = patch.giftManualOverride ?? null;
    if (patch.adultOveragePrice !== void 0) dbPatch.adult_overage_price = patch.adultOveragePrice;
    if (patch.childOveragePrice !== void 0) dbPatch.child_overage_price = patch.childOveragePrice;
    if (patch.childPayingAge !== void 0) dbPatch.child_paying_age = patch.childPayingAge;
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
      attended: g.attended ?? false,
      family_id: g.familyId ?? null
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
      family_id: c.familyId ?? null,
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
function getConfirmedFamilyIds(guests) {
  return new Set(
    guests.filter((g) => g.status === "confirmed" && g.familyId !== null).map((g) => g.familyId)
  );
}
function getEventMetrics(eventId, state) {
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
  const totalGifts = event?.giftManualOverride != null ? event.giftManualOverride : baseGifts + extraGifts;
  const ageBuckets = { "0-1": 0, "2-7": 0, "8-11": 0, "+12": 0, "?": 0 };
  for (const c of confirmedChildren) {
    if (c.age == null) ageBuckets["?"]++;
    else if (c.age <= 1) ageBuckets["0-1"]++;
    else if (c.age <= 7) ageBuckets["2-7"]++;
    else if (c.age <= 11) ageBuckets["8-11"]++;
    else ageBuckets["+12"]++;
  }
  new Set(confirmed.map((g) => g.id));
  const attendedAdults = confirmed.filter((g) => g.attended === true).length;
  const attendedChildren = confirmedChildren.filter((c) => c.attended === true).length;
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
    adultOverage,
    childOverage,
    adultOveragePrice,
    childOveragePrice,
    adultOverageTotal,
    childOverageTotal,
    totalOverageCost,
    childPayingAge,
    // ✅ NOVO v9
    baseGifts,
    extraGifts,
    totalGifts,
    ageBuckets,
    attendedAdults,
    // ✅ NOVO v10
    attendedChildren
    // ✅ NOVO v10
  };
}
export {
  getEventMetrics as g,
  useNiverStore as u
};
