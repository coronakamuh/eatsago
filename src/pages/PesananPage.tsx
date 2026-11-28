import { Minus, Plus, ReceiptText, RotateCcw } from "lucide-react";
import { useKonfirmasi } from "@/components/konfirmasi";
import TanggalPicker from "@/components/TanggalPicker";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { InputRupiah } from "@/components/ui/input-rupiah";
import { Label } from "@/components/ui/label";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useMenuStore } from "@/store/menu";
import { hitungPesanan, useOrderStore } from "@/store/order";

function Baris({
  label,
  nilai,
  tebal,
}: {
  label: string;
  nilai: string;
  tebal?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between text-sm",
        tebal && "font-semibold"
      )}
    >
      <span>{label}</span>
      <span>{nilai}</span>
    </div>
  );
}

function Pilihan<T extends string>({
  label,
  nilai,
  onPilih,
  opsi,
}: {
  label: string;
  nilai: T;
  onPilih: (v: T) => void;
  opsi: { nilai: T; teks: string }[];
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="grid grid-cols-2 gap-2">
        {opsi.map((p) => (
          <Button
            key={p.nilai}
            type="button"
            variant={nilai === p.nilai ? "default" : "outline"}
            aria-pressed={nilai === p.nilai}
            onClick={() => onPilih(p.nilai)}
          >
            {p.teks}
          </Button>
        ))}
      </div>
    </div>
  );
}

export default function PesananPage({
  onBukaMenu,
  onLihatNota,
}: {
  onBukaMenu: () => void;
  onLihatNota: () => void;
}) {
  const menu = useMenuStore((s) => s.items);
  const o = useOrderStore();
  const konfirmasi = useKonfirmasi();

  const hasil = hitungPesanan(o.items, o.ongkir, o.dp, o.jenis);
  const totalPorsi = o.items.reduce((t, i) => t + i.jumlah, 0);

  // Daftar baris: semua menu, ditambah item pesanan yang menunya sudah dihapus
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

  async function pesananBaru() {
    const ya = await konfirmasi({
      judul: "Mulai pesanan baru?",
      isi: "Isian pesanan saat ini akan dihapus.",
      ya: "Ya, mulai baru",
      bahaya: true,
    });
    if (ya) o.reset();
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Data Pesanan</CardTitle>
          <CardDescription>
            Jam terisi otomatis (W.I.B) saat nota dibuka.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="pelanggan">Nama pelanggan</Label>
            <Input
              id="pelanggan"
              placeholder="Contoh: Budi"
              value={o.nama}
              onChange={(e) => o.setNama(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tanggal">Tanggal</Label>
            <TanggalPicker
              id="tanggal"
              value={o.tanggal}
              onChange={o.setTanggal}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pilih Pesanan</CardTitle>
          <CardDescription>
            Tekan tombol + pada menu yang dipesan.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {baris.length === 0 ? (
            <div className="space-y-2 px-5 pb-5">
              <p className="text-sm text-muted-foreground">
                Belum ada menu. Tambahkan menu dulu di halaman Menu.
              </p>
              <Button variant="outline" size="sm" onClick={onBukaMenu}>
                Buka halaman Menu
              </Button>
            </div>
          ) : (
            <ul className="divide-y border-y">
              {baris.map(({ menu: m, jumlah }) => (
                <li
                  key={m.id}
                  className={cn(
                    "flex items-center gap-3 px-5 py-3 transition-colors",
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
          {totalPorsi > 0 && (
            <p className="px-5 py-3 text-sm text-muted-foreground">
              Total dipesan: <span className="font-semibold">{totalPorsi}</span>{" "}
              item
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pembayaran</CardTitle>
          <CardDescription>
            Pilih jenis nota. Lunas: pilih Cash atau Transfer. Tagihan: isi DP
            kalau ada.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Pilihan
            label="Jenis nota"
            nilai={o.jenis}
            onPilih={o.setJenis}
            opsi={[
              { nilai: "lunas", teks: "Lunas" },
              { nilai: "tagihan", teks: "Tagihan" },
            ]}
          />

          {o.jenis === "lunas" && (
            <Pilihan
              label="Pembayaran"
              nilai={o.metode}
              onPilih={o.setMetode}
              opsi={[
                { nilai: "Cash", teks: "Cash" },
                { nilai: "Transfer", teks: "Transfer" },
              ]}
            />
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ongkir">Ongkir</Label>
              <InputRupiah
                id="ongkir"
                value={o.ongkir}
                onChange={o.setOngkir}
              />
            </div>
            {o.jenis === "tagihan" && (
              <div className="space-y-1.5">
                <Label htmlFor="dp">DP</Label>
                <InputRupiah id="dp" value={o.dp} onChange={o.setDp} />
              </div>
            )}
          </div>

          <div className="space-y-2 rounded-md bg-secondary p-4">
            <Baris label="Sub Total" nilai={formatRupiah(hasil.subtotal)} />
            <Baris label="Ongkir" nilai={formatRupiah(o.ongkir)} />
            <Baris label="Total" nilai={formatRupiah(hasil.total)} tebal />
            {hasil.lunas ? (
              <Baris label="Pembayaran" nilai={o.metode} />
            ) : (
              <Baris label="DP" nilai={formatRupiah(o.dp)} />
            )}
            <div className="space-y-2 border-t pt-2">
              <Baris
                label={hasil.lunas ? "Sisa Bayar" : "Sisa Tagihan"}
                nilai={formatRupiah(hasil.sisa)}
                tebal
              />
              <Baris
                label="Status"
                nilai={hasil.lunas ? "LUNAS" : "BELUM LUNAS"}
                tebal
              />
            </div>
            {hasil.dpMelebihi && (
              <p className="text-xs text-destructive">
                DP melebihi total. Periksa lagi nominalnya.
              </p>
            )}
          </div>

          <Button
            className="w-full"
            onClick={onLihatNota}
            disabled={o.items.length === 0}
          >
            <ReceiptText className="h-4 w-4" /> Lihat Nota
          </Button>

          <Button variant="outline" className="w-full" onClick={pesananBaru}>
            <RotateCcw className="h-4 w-4" /> Pesanan baru
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
