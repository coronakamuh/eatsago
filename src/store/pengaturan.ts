import { create } from "zustand";
import { pesanGalat, supabase } from "@/lib/supabase";

export interface DataPengaturan {
  kepala: string;
  ucapan: string;
  lebarCm: number;
}

export const BAWAAN: DataPengaturan = {
  kepala: "Alamat toko belum diisi\nIG : @eat.sago\nWA : 08xxxxxxxxxx",
  ucapan: "Terima kasih, selamat menikmati!",
  lebarCm: 7,
};

interface PengaturanState extends DataPengaturan {
  status: "belum" | "memuat" | "siap" | "gagal";
  galat: string;
  /** Isi kepala yang sedang diketik di Pengaturan (belum disimpan), untuk sub judul header */
  pratinjauKepala: string | null;
  setPratinjauKepala: (v: string | null) => void;
  muat: () => Promise<void>;
  simpan: (d: DataPengaturan) => Promise<void>;
}

const KUNCI_LAMA = "eatsago-pengaturan";

/** Pengaturan yang dulu tersimpan di HP (versi sebelum v0.8). */
function bacaLama(): DataPengaturan | null {
  try {
    const mentah = localStorage.getItem(KUNCI_LAMA);
    if (!mentah) return null;
    const s = JSON.parse(mentah)?.state;
    if (
      s &&
      typeof s.kepala === "string" &&
      typeof s.ucapan === "string" &&
      Number.isFinite(s.lebarCm)
    ) {
      return { kepala: s.kepala, ucapan: s.ucapan, lebarCm: Number(s.lebarCm) };
    }
  } catch {
    /* abaikan */
  }
  return null;
}

function samaDenganBawaan(d: DataPengaturan): boolean {
  return (
    d.kepala === BAWAAN.kepala &&
    d.ucapan === BAWAAN.ucapan &&
    d.lebarCm === BAWAAN.lebarCm
  );
}

async function tulis(d: DataPengaturan) {
  const { error } = await supabase
    .from("es_pengaturan")
    .update({ kepala: d.kepala, ucapan: d.ucapan, lebar_cm: d.lebarCm })
    .eq("id", 1);
  if (error) throw error;
}

export const usePengaturanStore = create<PengaturanState>()((set, get) => ({
  ...BAWAAN,
  status: "belum",
  galat: "",

  pratinjauKepala: null,
  setPratinjauKepala: (v) => set({ pratinjauKepala: v }),

  muat: async () => {
    if (get().status === "memuat") return;
    set({ status: "memuat", galat: "" });
    try {
      const { data, error } = await supabase
        .from("es_pengaturan")
        .select("kepala,ucapan,lebar_cm")
        .eq("id", 1)
        .single();
      if (error) throw error;
      let isi: DataPengaturan = {
        kepala: data.kepala,
        ucapan: data.ucapan,
        lebarCm: Number(data.lebar_cm),
      };
      // Pindahkan sekali pengaturan lama dari HP, kalau database masih isi awal
      const lama = bacaLama();
      if (lama && samaDenganBawaan(isi) && !samaDenganBawaan(lama)) {
        await tulis(lama);
        isi = lama;
      }
      if (lama) {
        try {
          localStorage.removeItem(KUNCI_LAMA);
        } catch {
          /* abaikan */
        }
      }
      set({ ...isi, status: "siap" });
    } catch (e) {
      set({ status: "gagal", galat: pesanGalat(e) });
    }
  },

  simpan: async (d) => {
    await tulis(d);
    set({ ...d });
  },
}));
