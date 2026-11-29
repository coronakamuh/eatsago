import { useEffect, useState } from "react";
import { Check, ChevronDown, Minus, Plus, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { useKonfirmasi } from "@/components/konfirmasi";
import TanggalPicker from "@/components/TanggalPicker";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { InputRupiah } from "@/components/ui/input-rupiah";
import { Label } from "@/components/ui/label";
import { Segmen } from "@/components/ui/segmen";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRupiah, jamWib, kapital } from "@/lib/format";
import { simpanNota, type PayloadNota } from "@/lib/nota";
import { pesanGalat } from "@/lib/supabase";
import type { NotaTersimpan } from "@/lib/tipe";
import { cn } from "@/lib/utils";
import { useMenuStore } from "@/store/menu";
import { hitungKembali, hitungPesanan, useOrderStore } from "@/store/order";

function Baris({
  label,
  nilai,
  tebal,
  redup,
}: {
  label: string;
  nilai: string;
  tebal?: boolean;
  redup?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between text-sm",
        redup && "text-muted-foreground",
        tebal && "font-semibold"
      )}
    >
      <span>{label}</span>
      <span>{nilai}</span>
    </div>
  );
}

/** Kolom jumlah: bisa diketik langsung. Kosong atau 0 saat selesai mengetik kembali ke jumlah semula. */
function JumlahInput({
  nilai,
  nama,
  onUbah,
}: {
  nilai: number;
  nama: string;
  onUbah: (n: number) => void;
}) {
  const [teks, setTeks] = useState(String(nilai));
  useEffect(() => setTeks(String(nilai)), [nilai]);
  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label={`Jumlah ${nama}`}
      value={teks}
      onChange={(e) => {
        const d = e.target.value.replace(/\D/g, "").slice(0, 4);
        setTeks(d);
        if (d && Number(d) > 0) onUbah(Number(d));
      }}
      onBlur={() => setTeks(String(nilai))}
      onFocus={(e) => e.target.select()}
      className="h-9 w-12 rounded-lg border border-input bg-white/60 text-center text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    />
  );
}

export default function PesananPage({
  onBukaMenu,
  onTersimpan,
}: {
  onBukaMenu: () => void;
  onTersimpan: (nota: NotaTersimpan) => void;
}) {
  const { items: menu, status, galat, muat } = useMenuStore();
  const o = useOrderStore();
  const konfirmasi = useKonfirmasi();
  const [menyimpan, setMenyimpan] = useState(false);
  const [pilihBuka, setPilihBuka] = useState(false);

  const hasil = hitungPesanan(o.items, o.ongkir, o.dp, o.jenis);
  const totalPorsi = o.items.reduce((t, i) => t + i.jumlah, 0);
  const mengedit = o.editId !== null;
  const kembali = o.jenis === "lunas" ? hitungKembali(hasil.total, o.uang) : 0;
  const uangKurang = o.jenis === "lunas" && o.uang > 0 && o.uang < hasil.total;

  async function kosongkan() {
    const ya = await konfirmasi({
      judul: mengedit ? "Batalkan edit nota?" : "Kosongkan pesanan?",
      isi: mengedit
        ? "Perubahan yang belum disimpan akan dibuang. Nota lama tetap aman."
        : "Isian pesanan saat ini akan dihapus.",
      ya: mengedit ? "Ya, batalkan" : "Ya, kosongkan",
      bahaya: true,
    });
    if (ya) o.reset();
  }

  async function simpan() {
    if (menyimpan) return;
    if (o.items.length === 0) {
      toast.error("Pilih menu dulu");
      return;
    }
    if (!o.nama.trim()) {
      toast.error("Isi nama customer dulu");
      document.getElementById("pelanggan")?.focus();
      return;
    }
    if (hasil.dpMelebihi) {
      toast.error("DP melebihi total", { description: "Periksa lagi nominalnya." });
      return;
    }
    if (uangKurang) {
      toast.error("Uang diterima kurang dari total", {
        description: "Periksa lagi nominalnya.",
      });
      return;
    }
    setMenyimpan(true);
    try {
      const payload: PayloadNota = {
        id: o.editId ?? undefined,
        nama: kapital(o.nama.trim()),
        tanggal: o.tanggal,
        // Nota baru: jam W.I.B saat tombol ditekan. Edit: jam asli nota dipertahankan.
        jam: mengedit ? (o.jam ?? jamWib()) : jamWib(),
        jenis: o.jenis,
        metode: o.jenis === "lunas" ? o.metode : null,
        ongkir: o.ongkir,
        // Kolom dp di database: DP untuk nota tagihan, uang diterima untuk nota lunas
        dp: o.jenis === "tagihan" ? o.dp : o.uang,
        subtotal: hasil.subtotal,
        total: hasil.total,
        sisa: hasil.sisa,
        items: o.items.map(({ nama, harga, satuan, jumlah }) => ({
          nama,
          harga,
          satuan,
          jumlah,
        })),
      };
      const { id, nomor } = await simpanNota(payload);
      toast.success(mengedit ? "Nota diperbarui" : "Nota tersimpan", {
        description: `No. ${nomor}`,
      });
      o.reset();
      onTersimpan({ ...payload, id, nomor });
    } catch (e) {
      toast.error("Gagal menyimpan nota", { description: pesanGalat(e) });
    } finally {
      setMenyimpan(false);
    }
  }

  return (
    <>
      <div className="space-y-4 px-5 py-5">
        <div>
          <h2 className="font-display text-xl font-bold leading-tight">
            {mengedit ? `Edit Nota No. ${o.nomor}` : "Pesanan Baru"}
          </h2>
          {mengedit && (
            <p className="text-xs text-muted-foreground">
              Ubah isi nota lalu simpan perubahan.
            </p>
          )}
        </div>

        <Card className="overflow-hidden">
          <div className="space-y-2 p-4">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-semibold">Menu</h3>
              {totalPorsi > 0 && (
                <span className="text-xs text-muted-foreground">
                  {totalPorsi} item dipilih
                </span>
              )}
            </div>
            {status === "memuat" || status === "belum" ? (
              <Skeleton className="h-11" />
            ) : status === "gagal" ? (
              <div className="space-y-2">
                <p className="text-sm text-destructive">
                  Menu gagal dimuat: {galat}
                </p>
                <Button variant="outline" size="sm" onClick={() => void muat()}>
                  Coba lagi
                </Button>
              </div>
            ) : menu.length === 0 ? (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Belum ada menu. Tambahkan menu dulu di halaman Menu.
                </p>
                <Button variant="outline" size="sm" onClick={onBukaMenu}>
                  Buka halaman Menu
                </Button>
              </div>
            ) : (
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => setPilihBuka(true)}
                className="flex h-11 w-full items-center justify-between rounded-xl border border-input bg-white/60 backdrop-blur-sm px-3 text-sm text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Pilih menu
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {o.items.length > 0 && (
            <ul className="divide-y border-t">
              {o.items.map((i) => (
                <li key={i.menuId} className="flex items-center gap-3 px-4 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{i.nama}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatRupiah(i.harga)} / {i.satuan}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9"
                      aria-label={`Kurangi ${i.nama}`}
                      onClick={() => o.ubahJumlah(i.menuId, -1)}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <JumlahInput
                      nilai={i.jumlah}
                      nama={i.nama}
                      onUbah={(n) => o.setJumlah(i.menuId, n)}
                    />
                    <Button
                      size="icon"
                      className="h-9 w-9"
                      aria-label={`Tambah ${i.nama}`}
                      onClick={() => o.ubahJumlah(i.menuId, 1)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="flex justify-center border-t border-white/60 py-1.5">
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={kosongkan}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {mengedit ? "Batal edit" : "Kosongkan"}
            </Button>
          </div>
        </Card>

        <Sheet open={pilihBuka} onClose={() => setPilihBuka(false)} judul="Pilih menu">
          <ul className="-mx-2 space-y-1">
            {menu.map((m) => {
              const dipilih = o.items.some((i) => i.menuId === m.id);
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => {
                      o.tambahItem(m, 1);
                      setPilihBuka(false);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{m.nama}</span>
                      <span className="block text-xs text-muted-foreground">
                        {formatRupiah(m.harga)} / {m.satuan}
                      </span>
                    </span>
                    {dipilih && <Check className="h-4 w-4 shrink-0 text-brand" aria-label="Sudah dipilih" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </Sheet>

        <Card>
          <CardContent className="grid grid-cols-[1fr_1.1fr] gap-3 p-4">
            <div className="space-y-1">
              <Label htmlFor="pelanggan" className="text-xs text-muted-foreground">
                Customer
              </Label>
              <Input
                id="pelanggan"
                value={o.nama}
                onChange={(e) => o.setNama(kapital(e.target.value))}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="tanggal" className="text-xs text-muted-foreground">
                Tanggal
              </Label>
              <TanggalPicker
                id="tanggal"
                value={o.tanggal}
                onChange={o.setTanggal}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-4">
            <Segmen
              nilai={o.jenis === "tagihan" ? "tagihan" : o.metode}
              onPilih={(v) => {
                if (v === "tagihan") {
                  o.setJenis("tagihan");
                } else {
                  o.setJenis("lunas");
                  o.setMetode(v);
                }
              }}
              opsi={[
                { nilai: "Cash", teks: "Lunas Cash" },
                { nilai: "Transfer", teks: "Lunas Transfer" },
                { nilai: "tagihan", teks: "Tagihan" },
              ]}
            />

            <div
              className={cn(
                "grid gap-3",
                "grid-cols-2"
              )}
            >
              <div className="space-y-1">
                <Label htmlFor="ongkir" className="text-xs text-muted-foreground">
                  Ongkir
                </Label>
                <InputRupiah id="ongkir" value={o.ongkir} onChange={o.setOngkir} />
              </div>
              {o.jenis === "tagihan" && (
                <div className="space-y-1">
                  <Label htmlFor="dp" className="text-xs text-muted-foreground">
                    DP
                  </Label>
                  <InputRupiah id="dp" value={o.dp} onChange={o.setDp} />
                </div>
              )}
              {o.jenis === "lunas" && (
                <div className="space-y-1">
                  <Label htmlFor="uang" className="text-xs text-muted-foreground">
                    Uang diterima
                  </Label>
                  <InputRupiah id="uang" value={o.uang} onChange={o.setUang} />
                </div>
              )}
            </div>

            <div className="space-y-1 border-t pt-3">
              {o.ongkir > 0 && (
                <>
                  <Baris
                    redup
                    label="Subtotal"
                    nilai={formatRupiah(hasil.subtotal)}
                  />
                  <Baris redup label="Ongkir" nilai={formatRupiah(o.ongkir)} />
                </>
              )}
              {hasil.lunas ? (
                <>
                  <Baris tebal label="Total" nilai={formatRupiah(hasil.total)} />
                  {o.uang > 0 && (
                    <Baris redup label="Uang diterima" nilai={formatRupiah(o.uang)} />
                  )}
                  {kembali > 0 && (
                    <Baris tebal label="Kembali" nilai={formatRupiah(kembali)} />
                  )}
                </>
              ) : (
                <>
                  <Baris redup label="Total" nilai={formatRupiah(hasil.total)} />
                  {o.dp > 0 && (
                    <Baris redup label="DP" nilai={formatRupiah(o.dp)} />
                  )}
                  <Baris
                    tebal
                    label="Sisa tagihan"
                    nilai={formatRupiah(hasil.sisa)}
                  />
                </>
              )}
              {hasil.dpMelebihi && (
                <p className="pt-1 text-xs text-destructive">
                  DP melebihi total. Periksa lagi nominalnya.
                </p>
              )}
              {uangKurang && (
                <p className="pt-1 text-xs text-destructive">
                  Uang diterima kurang dari total. Periksa lagi nominalnya.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="sticky bottom-0 kaca border-t px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted-foreground">
              {totalPorsi} item ·{" "}
              {o.jenis === "lunas" ? `Lunas (${o.metode})` : "Tagihan"}
            </p>
            <p className="text-lg font-bold leading-tight">
              {formatRupiah(hasil.total)}
            </p>
          </div>
          <Button
            size="lg"
            className="px-5"
            onClick={() => void simpan()}
            disabled={menyimpan || o.items.length === 0}
          >
            <Save className="h-4 w-4" />
            {menyimpan
              ? "Menyimpan..."
              : mengedit
                ? "Simpan Perubahan"
                : "Simpan Nota"}
          </Button>
        </div>
      </div>
    </>
  );
}
