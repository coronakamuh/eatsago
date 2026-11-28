import { create } from "zustand";
import { persist } from "zustand/middleware";

interface PengaturanState {
  kepala: string;
  ucapan: string;
  lebarCm: number;
  setKepala: (v: string) => void;
  setUcapan: (v: string) => void;
  setLebarCm: (v: number) => void;
  pulihkan: () => void;
}

const bawaan = {
  kepala: "Alamat toko belum diisi\nIG : @eat.sago\nWA : 08xxxxxxxxxx",
  ucapan: "Terima kasih, selamat menikmati!",
  lebarCm: 7,
};

export const usePengaturanStore = create<PengaturanState>()(
  persist(
    (set) => ({
      ...bawaan,
      setKepala: (kepala) => set({ kepala }),
      setUcapan: (ucapan) => set({ ucapan }),
      setLebarCm: (lebarCm) => set({ lebarCm }),
      pulihkan: () => set({ ...bawaan }),
    }),
    { name: "eatsago-pengaturan" }
  )
);
