import { create } from "zustand";
import { persist } from "zustand/middleware";
import { jamSekarang, tanggalSekarang } from "@/lib/format";
import type { MenuItem } from "@/store/menu";

export interface OrderItem {
  menuId: string;
  nama: string;
  harga: number;
  satuan: string;
  jumlah: number;
}

export type JenisNota = "lunas" | "tagihan";
export type MetodeBayar = "Cash" | "Transfer";

interface OrderState {
  nama: string;
  tanggal: string;
  jam: string;
  items: OrderItem[];
  ongkir: number;
  dp: number;
  jenis: JenisNota;
  metode: MetodeBayar;
  setJenis: (v: JenisNota) => void;
  setMetode: (v: MetodeBayar) => void;
  setNama: (v: string) => void;
  setTanggal: (v: string) => void;
  setJam: (v: string) => void;
  setSekarang: () => void;
  tambahItem: (menu: MenuItem, jumlah: number) => void;
  ubahJumlah: (menuId: string, delta: number) => void;
  hapusItem: (menuId: string) => void;
  setOngkir: (v: number) => void;
  setDp: (v: number) => void;
  reset: () => void;
}

const awal = () => ({
  nama: "",
  tanggal: tanggalSekarang(),
  jam: jamSekarang(),
  items: [] as OrderItem[],
  ongkir: 0,
  dp: 0,
  jenis: "lunas" as JenisNota,
  metode: "Cash" as MetodeBayar,
});

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      ...awal(),
      setJenis: (jenis) => set({ jenis }),
      setMetode: (metode) => set({ metode }),
      setNama: (nama) => set({ nama }),
      setTanggal: (tanggal) => set({ tanggal }),
      setJam: (jam) => set({ jam }),
      setSekarang: () =>
        set({ tanggal: tanggalSekarang(), jam: jamSekarang() }),
      tambahItem: (menu, jumlah) =>
        set((s) => {
          const ada = s.items.find((i) => i.menuId === menu.id);
          if (ada) {
            return {
              items: s.items.map((i) =>
                i.menuId === menu.id ? { ...i, jumlah: i.jumlah + jumlah } : i
              ),
            };
          }
          return {
            items: [
              ...s.items,
              {
                menuId: menu.id,
                nama: menu.nama,
                harga: menu.harga,
                satuan: menu.satuan,
                jumlah,
              },
            ],
          };
        }),
      ubahJumlah: (menuId, delta) =>
        set((s) => ({
          items: s.items
            .map((i) =>
              i.menuId === menuId ? { ...i, jumlah: i.jumlah + delta } : i
            )
            .filter((i) => i.jumlah > 0),
        })),
      hapusItem: (menuId) =>
        set((s) => ({ items: s.items.filter((i) => i.menuId !== menuId) })),
      setOngkir: (ongkir) => set({ ongkir }),
      setDp: (dp) => set({ dp }),
      reset: () => set(awal()),
    }),
    { name: "eatsago-pesanan" }
  )
);

/**
 * Nota lunas: seluruh total sudah dibayar, sisa selalu 0 (DP tidak dipakai).
 * Nota tagihan: sisa = total dikurangi DP.
 */
export function hitungPesanan(
  items: OrderItem[],
  ongkir: number,
  dp: number,
  jenis: JenisNota
) {
  const subtotal = items.reduce((t, i) => t + i.harga * i.jumlah, 0);
  const total = subtotal + ongkir;
  const lunas = jenis === "lunas";
  return {
    subtotal,
    total,
    lunas,
    sisa: lunas ? 0 : Math.max(total - dp, 0),
    dpMelebihi: !lunas && dp > total,
  };
}
