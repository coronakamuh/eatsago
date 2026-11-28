import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface MenuItem {
  id: string;
  nama: string;
  harga: number;
  satuan: string;
}

interface MenuState {
  items: MenuItem[];
  tambah: (item: Omit<MenuItem, "id">) => void;
  ubah: (id: string, item: Omit<MenuItem, "id">) => void;
  hapus: (id: string) => void;
}

function buatId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export const useMenuStore = create<MenuState>()(
  persist(
    (set) => ({
      items: [],
      tambah: (item) =>
        set((s) => ({ items: [...s.items, { id: buatId(), ...item }] })),
      ubah: (id, item) =>
        set((s) => ({
          items: s.items.map((m) => (m.id === id ? { id, ...item } : m)),
        })),
      hapus: (id) => set((s) => ({ items: s.items.filter((m) => m.id !== id) })),
    }),
    { name: "eatsago-menu" }
  )
);
