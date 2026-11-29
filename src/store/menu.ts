import { create } from "zustand";
import { kapital } from "@/lib/format";
import { pesanGalat, supabase } from "@/lib/supabase";

export interface MenuItem {
  id: string;
  nama: string;
  harga: number;
  satuan: string;
}

type DataMenu = Omit<MenuItem, "id">;

interface MenuState {
  items: MenuItem[];
  status: "belum" | "memuat" | "siap" | "gagal";
  galat: string;
  muat: () => Promise<void>;
  tambah: (d: DataMenu) => Promise<void>;
  ubah: (id: string, d: DataMenu) => Promise<void>;
  hapus: (id: string) => Promise<void>;
}

const KOLOM = "id,nama,harga,satuan";
const KUNCI_LAMA = "eatsago-menu";

/** Menu yang dulu tersimpan di HP (versi sebelum v0.8), untuk dipindah sekali ke database. */
function bacaMenuLama(): DataMenu[] {
  try {
    const mentah = localStorage.getItem(KUNCI_LAMA);
    if (!mentah) return [];
    const data: unknown = JSON.parse(mentah)?.state?.items;
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (m) =>
          m &&
          typeof m.nama === "string" &&
          m.nama.trim() !== "" &&
          Number.isFinite(m.harga)
      )
      .map((m) => ({
        nama: m.nama.trim() as string,
        harga: Math.round(m.harga) as number,
        satuan: (m.satuan || "Pcs") as string,
      }));
  } catch {
    return [];
  }
}

async function ambil(): Promise<MenuItem[]> {
  const { data, error } = await supabase
    .from("es_menu")
    .select(KOLOM)
    .order("dibuat", { ascending: true });
  if (error) throw error;
  return ((data ?? []) as MenuItem[]).map((m) => ({ ...m, nama: kapital(m.nama), satuan: kapital(m.satuan) }));
}

export const useMenuStore = create<MenuState>()((set, get) => ({
  items: [],
  status: "belum",
  galat: "",

  muat: async () => {
    if (get().status === "memuat") return;
    set({ status: "memuat", galat: "" });
    try {
      let items = await ambil();
      if (items.length === 0) {
        const lama = bacaMenuLama();
        if (lama.length > 0) {
          const { error } = await supabase.from("es_menu").insert(lama);
          if (error) throw error;
          try {
            localStorage.removeItem(KUNCI_LAMA);
          } catch {
            /* abaikan */
          }
          items = await ambil();
        }
      }
      set({ items, status: "siap" });
    } catch (e) {
      set({ status: "gagal", galat: pesanGalat(e) });
    }
  },

  tambah: async (d) => {
    const { data, error } = await supabase
      .from("es_menu")
      .insert({ ...d, nama: kapital(d.nama), satuan: kapital(d.satuan) })
      .select(KOLOM)
      .single();
    if (error) throw error;
    set((s) => ({
      items: [...s.items, { ...(data as MenuItem), nama: kapital((data as MenuItem).nama), satuan: kapital((data as MenuItem).satuan) }],
    }));
  },

  ubah: async (id, d) => {
    d = { ...d, nama: kapital(d.nama), satuan: kapital(d.satuan) };
    const { error } = await supabase.from("es_menu").update(d).eq("id", id);
    if (error) throw error;
    set((s) => ({
      items: s.items.map((m) => (m.id === id ? { id, ...d } : m)),
    }));
  },

  hapus: async (id) => {
    const { error } = await supabase.from("es_menu").delete().eq("id", id);
    if (error) throw error;
    set((s) => ({ items: s.items.filter((m) => m.id !== id) }));
  },
}));
