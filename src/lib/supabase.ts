import { createClient } from "@supabase/supabase-js";

// Kunci "publishable" memang dirancang untuk dipakai di aplikasi web.
// Akses data dibatasi oleh aturan RLS di database (hanya tabel es_ milik Eat.Sago).
const SUPABASE_URL = "https://lebwxqkbpjqqszzvmnas.supabase.co";
const SUPABASE_KUNCI = "sb_publishable_-ZI4t9ZuLF9LuIee8W_7Fg_EUrgXFat";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KUNCI, {
  auth: { persistSession: false },
});

/** Ambil teks pesan dari error apa pun. */
export function pesanGalat(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === "object" && e !== null && "message" in e) {
    return String((e as { message: unknown }).message);
  }
  return "Terjadi kesalahan";
}
