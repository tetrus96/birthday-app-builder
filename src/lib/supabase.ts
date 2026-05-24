// src/lib/supabase.ts
import { createClient } from "@supabase/supabase-js";

// ── Tipos que espelham o schema ────────────────────────────────────────────────

export type EventRow = {
  id: string;
  title: string;
  birthday_person: string;
  date: string | null;
  time: string | null;
  location_name: string | null;
  address: string | null;
  notes: string | null;
  max_guests: number | null;
  adult_free_limit: number;
  child_free_limit: number;
  gift_extra_pct: number;
  gift_manual_override: number | null;
  created_at: string;
  adult_overage_price: number;
  child_overage_price: number;
};

export type EventMemberRow = {
  id: string;
  event_id: string;
  user_id: string;
  role: "owner" | "editor" | "viewer";
  created_at: string;
};

export type GuestRow = {
  id: string;
  event_id: string;
  name: string;
  phone: string | null;
  status: "confirmed" | "pending" | "declined";
  notes: string | null;
  role: "pai" | "mae" | "outro" | null;
  attended: boolean;
  created_at: string;
};

export type ChildRow = {
  id: string;
  guest_id: string;
  name: string;
  age: number | null;
  gender: "M" | "F" | "" | null;
  needs_gift: boolean;
  slot: string | null;
  attended: boolean;
  created_at: string;
};

export type InviteRow = {
  id: string;
  event_id: string;
  role: "editor" | "viewer";
  token: string;
  used_by: string | null;
  used_at: string | null;
  expires_at: string | null;
  created_at: string;
};

export type AcceptInviteResult = {
  ok: boolean;
  event_id?: string;
  error?: string;
};

export type Database = {
  public: {
    Tables: {
      events: {
        Row: EventRow;
        Insert: Omit<EventRow, "id" | "created_at">;
        Update: Partial<Omit<EventRow, "id" | "created_at">>;
      };
      event_members: {
        Row: EventMemberRow;
        Insert: Omit<EventMemberRow, "id" | "created_at">;
        Update: Partial<Omit<EventMemberRow, "id" | "created_at">>;
      };
      guests: {
        Row: GuestRow;
        Insert: Omit<GuestRow, "id" | "created_at">;
        Update: Partial<Omit<GuestRow, "id" | "created_at">>;
      };
      children: {
        Row: ChildRow;
        Insert: Omit<ChildRow, "id" | "created_at">;
        Update: Partial<Omit<ChildRow, "id" | "created_at">>;
      };
      invites: {
        Row: InviteRow;
        Insert: Omit<InviteRow, "id" | "created_at" | "token" | "used_by" | "used_at">;
        Update: Partial<InviteRow>;
      };
    };
    Functions: {
      create_event: { Args: Record<string, unknown>; Returns: string };
      accept_invite: { Args: { p_token: string }; Returns: AcceptInviteResult };
    };
  };
};

// ── Cliente singleton ──────────────────────────────────────────────────────────
// Lazy: não lança erro em build-time se as envs não existirem ainda.

const getUrl = () =>
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SUPABASE_URL) || "";

const getKey = () =>
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SUPABASE_ANON_KEY) || "";

export const supabase = createClient<Database>(getUrl(), getKey(), {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Re-exporta tipos úteis do Supabase
export type { Session } from "@supabase/supabase-js";