import { useState } from "react";
import { Minus, Plus, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { useKonfirmasi } from "@/components/konfirmasi";
import TanggalPicker from "@/components/TanggalPicker";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { InputRupiah } from "@/components/ui/input-rupiah";
import { Label } from "@/components/ui/label";
import { Segmen } from "@/components/ui/segmen";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRupiah, jamWib } from "@/lib/format";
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

  const hasil = hitungPesanan(o.items, o.ongkir, o.dp, o.jenis);
  const totalPorsi = o.items.reduce((t, i) => t + i.jumlah, 0);
  const mengedit = o.editId !== null;
  const kembali = o.jenis === "lunas" ? hitungKembali(hasil.total, o.uang) : 0;
  const uangKurang = o.jenis === "lunas" && o.uang > 0 && o.uang < hasil.total;

  // Semua menu, ditambah item pesanan yang menunya sudah dihapus dari daftar
  const baris = [
    ...menu.map((m) => ({
      menu: m,
      jumlah: o.items.find((i) => i.menuId === m.id)?.jumlah ?? 0,
    })),
    ...o.items
      .filter((i) => !menu.some((m) => m.id === i.menuId))
      .map((i) => ({
        menu: { id: i.menuId, nama: i.nama, harga: i.harga, satuan: i.satuan },
        jumlah: i.jumlah,
      })),
  ];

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
        nama: o.nama.trim(),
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
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold leading-tight">
              {mengedit ? `Edit Nota No. ${o.nomor}` : "Pesanan Baru"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {mengedit
                ? "Ubah isi nota lalu simpan perubahan."
                : "Jam dicatat otomatis saat nota disimpan."}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={kosongkan}>
            <RotateCcw className="h-4 w-4" />
            {mengedit ? "Batal" : "Kosongkan"}
          </Button>
        </div>

        <Card className="overflow-hidden">
          <div className="flex items-baseline justify-between px-4 pb-2 pt-4">
            <h3 className="text-sm font-semibold">Pilih menu</h3>
            {totalPorsi > 0 && (
              <span className="text-xs text-muted-foreground">
                {totalPorsi} item dipilih
              </span>
            )}
          </div>

          {status === "memuat" || status === "belum" ? (
            <div className="space-y-2 p-4 pt-1">
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
            </div>
          ) : status === "gagal" ? (
            <div className="space-y-2 px-4 pb-4">
              <p className="text-sm text-destructive">
                Menu gagal dimuat: {galat}
              </p>
              <Button variant="outline" size="sm" onClick={() => void muat()}>
                Coba lagi
              </Button>
            </div>
          ) : baris.length === 0 ? (
            <div className="space-y-2 px-4 pb-4">
              <p className="text-sm text-muted-foreground">
                Belum ada menu. Tambahkan menu dulu di halaman Menu.
              </p>
              <Button variant="outline" size="sm" onClick={onBukaMenu}>
                Buka halaman Menu
              </Button>
            </div>
          ) : (
            <ul className="divide-y border-t">
              {baris.map(({ menu: m, jumlah }) => (
                <li
                  key={m.id}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 transition-colors",
                    jumlah > 0 && "bg-secondary"
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{m.nama}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatRupiah(m.harga)} / {m.satuan}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9"
                      aria-label={`Kurangi ${m.nama}`}
                      disabled={jumlah === 0}
                      onClick={() => o.ubahJumlah(m.id, -1)}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-8 text-center text-sm font-semibold">
                      {jumlah}
                    </span>
                    <Button
                      size="icon"
                      className="h-9 w-9"
                      aria-label={`Tambah ${m.nama}`}
                      onClick={() => o.tambahItem(m, 1)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardContent className="grid grid-cols-[1fr_1.1fr] gap-3 p-4">
            <div className="space-y-1">
              <Label htmlFor="pelanggan" className="text-xs text-muted-foreground">
                Nama pelanggan
              </Label>
              <Input
                id="pelanggan"
                placeholder="Contoh: Budi"
                value={o.nama}
                onChange={(e) => o.setNama(e.target.value)}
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
              nilai={o.jenis}
              onPilih={o.setJenis}
              opsi={[
                { nilai: "lunas", teks: "Lunas" },
                { nilai: "tagihan", teks: "Tagihan" },
              ]}
            />
            {o.jenis === "lunas" && (
              <Segmen
                nilai={o.metode}
                onPilih={o.setMetode}
                opsi={[
                  { nilai: "Cash", teks: "Cash" },
                  { nilai: "Transfer", teks: "Transfer" },
                ]}
              />
            )}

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

      <div className="sticky bottom-0 border-t bg-background/90 px-5 py-3 backdrop-blur">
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
