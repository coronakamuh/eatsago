import { create } from "zustand";
import { persist } from "zustand/middleware";
import { kapital, tanggalSekarang } from "@/lib/format";
import type { JenisNota, MetodeBayar, NotaTersimpan } from "@/lib/tipe";
import type { MenuItem } from "@/store/menu";

export interface OrderItem {
  menuId: string;
  nama: string;
  harga: number;
  satuan: string;
  jumlah: number;
}

/** Draf pesanan yang sedang diisi (tersimpan di HP sampai nota disimpan). */
interface OrderState {
  editId: string | null; // terisi kalau sedang mengedit nota yang sudah tersimpan
  nomor: number | null;
  jam: string | null; // jam asli nota saat mengedit
  nama: string;
  tanggal: string;
  items: OrderItem[];
  ongkir: number;
  dp: number;
  uang: number; // uang diterima (nota lunas), dipakai untuk menghitung kembalian
  jenis: JenisNota;
  metode: MetodeBayar;
  setJenis: (v: JenisNota) => void;
  setMetode: (v: MetodeBayar) => void;
  setNama: (v: string) => void;
  setTanggal: (v: string) => void;
  tambahItem: (menu: MenuItem, jumlah: number) => void;
  ubahJumlah: (menuId: string, delta: number) => void;
  setJumlah: (menuId: string, jumlah: number) => void;
  hapusItem: (menuId: string) => void;
  setOngkir: (v: number) => void;
  setDp: (v: number) => void;
  setUang: (v: number) => void;
  muatNota: (n: NotaTersimpan, menu: MenuItem[]) => void;
  reset: () => void;
}

const awal = () => ({
  editId: null as string | null,
  nomor: null as number | null,
  jam: null as string | null,
  nama: "",
  tanggal: tanggalSekarang(),
  items: [] as OrderItem[],
  ongkir: 0,
  dp: 0,
  uang: 0,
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
      setJumlah: (menuId, jumlah) =>
        set((s) => ({
          items: s.items
            .map((i) => (i.menuId === menuId ? { ...i, jumlah } : i))
            .filter((i) => i.jumlah > 0),
        })),
      hapusItem: (menuId) =>
        set((s) => ({ items: s.items.filter((i) => i.menuId !== menuId) })),
      setOngkir: (ongkir) => set({ ongkir }),
      setDp: (dp) => set({ dp }),
      setUang: (uang) => set({ uang }),
      muatNota: (n, menu) => {
        const dipakai = new Set<string>();
        const items = n.items.map((i, idx) => {
          const m = menu.find(
            (x) => x.nama === kapital(i.nama) && x.harga === i.harga && !dipakai.has(x.id)
          );
          const menuId = m ? m.id : `lama-${idx}-${i.nama}`;
          dipakai.add(menuId);
          return {
            menuId,
            nama: kapital(i.nama),
            harga: i.harga,
            satuan: i.satuan,
            jumlah: i.jumlah,
          };
        });
        set({
          editId: n.id,
          nomor: n.nomor,
          jam: n.jam,
          nama: kapital(n.nama),
          tanggal: n.tanggal,
          items,
          ongkir: n.ongkir,
          // Kolom dp di database: DP untuk nota tagihan, uang diterima untuk nota lunas
          dp: n.jenis === "tagihan" ? n.dp : 0,
          uang: n.jenis === "lunas" ? n.dp : 0,
          jenis: n.jenis,
          metode: n.metode ?? "Cash",
        });
      },
      reset: () => set(awal()),
    }),
    { name: "eatsago-draf" }
  )
);

/** Kembalian: selisih uang diterima dengan total, 0 kalau uang tidak melebihi total. */
export function hitungKembali(total: number, uang: number) {
  return uang > total ? uang - total : 0;
}

/**
 * Nota lunas: seluruh total sudah dibayar, sisa selalu 0 (DP tidak dipakai).
 * Nota tagihan: sisa = total dikurangi DP.
 */
export function hitungPesanan(
  items: { harga: number; jumlah: number }[],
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
