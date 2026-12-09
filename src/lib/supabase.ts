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
  child_paying_age: number;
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
  family_id: string | null;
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
  family_id: string | null;
};

// ✅ NOVO v11
export type ConfirmTokenRow = {
  id: string;
  token: string;
  event_id: string;
  family_id: string | null; // null = link único do evento (grupo)
  created_by: string | null;
  expires_at: string | null;
  created_at: string;
};

export type SubscriptionRow = {
  id: string;
  user_id: string;
  plan: "free" | "single" | "annual";
  events_remaining: number | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  valid_until: string | null;
  created_at: string;
  updated_at: string;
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

// ✅ Teste de 1 dia (v12)
export type TrialCodeRow = {
  code: string;
  note: string | null;
  created_at: string;
  active: boolean;
  uses: number;
};

export type RedeemTrialResult = {
  ok: boolean;
  valid_until?: string;
  error?: string;
};

// ✅ Webhook da Kiwify (v13)
export type ClaimPendingResult = {
  ok: boolean;
  claimed: number;
};

export type Database = {
  public: {
    Tables: {
      events: {
        Row: EventRow;
        Insert: Omit<EventRow, "id" | "created_at">;
        Update: Partial<Omit<EventRow, "id" | "created_at">>;
        Relationships: [];
      };
      event_members: {
        Row: EventMemberRow;
        Insert: Omit<EventMemberRow, "id" | "created_at">;
        Update: Partial<Omit<EventMemberRow, "id" | "created_at">>;
        Relationships: [];
      };
      guests: {
        Row: GuestRow;
        Insert: Omit<GuestRow, "id" | "created_at">;
        Update: Partial<Omit<GuestRow, "id" | "created_at">>;
        Relationships: [];
      };
      children: {
        Row: ChildRow;
        Insert: Omit<ChildRow, "id" | "created_at">;
        Update: Partial<Omit<ChildRow, "id" | "created_at">>;
        Relationships: [];
      };
      invites: {
        Row: InviteRow;
        Insert: Omit<InviteRow, "id" | "created_at" | "token" | "used_by" | "used_at">;
        Update: Partial<InviteRow>;
        Relationships: [];
      };
      confirm_tokens: {
        Row: ConfirmTokenRow;
        Insert: Omit<ConfirmTokenRow, "id" | "created_at">;
        Update: Partial<Omit<ConfirmTokenRow, "id" | "created_at">>;
        Relationships: [];
      };
      subscriptions: {
        Row: SubscriptionRow;
        Insert: Omit<SubscriptionRow, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<SubscriptionRow, "id" | "created_at" | "updated_at">>;
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      create_event: { Args: Record<string, unknown>; Returns: string };
      accept_invite: { Args: { p_token: string }; Returns: AcceptInviteResult };
      get_my_subscription: { Args: Record<string, never>; Returns: SubscriptionRow[] };
      consume_event_credit: { Args: { p_user_id: string }; Returns: boolean };
      get_my_events_summary: { Args: Record<string, never>; Returns: unknown[] };
      // ✅ NOVO v11
      create_family_link: {
        Args: { p_event_id: string; p_family_id: string | null };
        Returns: { token: string; family_id: string; expires_at: string | null };
      };
      create_event_link: {
        Args: { p_event_id: string };
        Returns: { token: string; expires_at: string | null };
      };
      get_family_by_token: {
        Args: { p_token: string };
        Returns: {
          event: { event_id: string; title: string; birthday_person: string; date: string; time: string; location_name: string; address: string };
          family_id: string | null;
          is_event_link: boolean;
          adults: { id: string; name: string; role: string; phone: string | null; status: string }[];
          children: { id: string; name: string; age: number | null; gender: string; needs_gift: boolean; slot: string | null }[];
          expires_at: string | null;
        };
      };
      submit_family_registration: {
        Args: { p_token: string; p_adults: unknown; p_children: unknown };
        Returns: { ok: boolean; adults_saved: number; children_saved: number; family_id: string; personal_token: string | null };
      };
      // ✅ Teste de 1 dia (v12)
      create_trial_code: { Args: { p_note: string }; Returns: string };
      redeem_trial_code: { Args: { p_code: string }; Returns: RedeemTrialResult };
      list_trial_codes: { Args: Record<string, never>; Returns: TrialCodeRow[] };
      deactivate_trial_code: { Args: { p_code: string }; Returns: boolean };
      // ✅ Webhook da Kiwify (v13)
      claim_pending_purchases: { Args: Record<string, never>; Returns: ClaimPendingResult };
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
