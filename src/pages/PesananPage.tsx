import { useState } from "react";
import { Clock, Minus, Plus, ReceiptText, RotateCcw, Trash2 } from "lucide-react";
import JamPicker from "@/components/JamPicker";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatRupiah, keAngka } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useMenuStore } from "@/store/menu";
import { hitungPesanan, useOrderStore } from "@/store/order";

function Baris({
  label,
  nilai,
  tebal,
  className,
}: {
  label: string;
  nilai: string;
  tebal?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between text-sm",
        tebal && "font-semibold",
        className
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

  const [pilihId, setPilihId] = useState("");
  const [jumlahPilih, setJumlahPilih] = useState(1);

  const hasil = hitungPesanan(o.items, o.ongkir, o.dp, o.jenis);

  function tambahKePesanan() {
    const m = menu.find((x) => x.id === pilihId);
    if (!m) return;
    o.tambahItem(m, jumlahPilih);
    setJumlahPilih(1);
  }

  function pesananBaru() {
    if (window.confirm("Mulai pesanan baru? Isian pesanan saat ini dihapus.")) {
      o.reset();
      setPilihId("");
      setJumlahPilih(1);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Data Pesanan</CardTitle>
          <CardDescription>Nama pelanggan, tanggal, dan jam.</CardDescription>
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
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="tanggal">Tanggal</Label>
              <Input
                id="tanggal"
                type="date"
                value={o.tanggal}
                onChange={(e) => o.setTanggal(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="jam">Jam</Label>
              <JamPicker id="jam" value={o.jam} onChange={o.setJam} />
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={o.setSekarang}>
            <Clock className="h-4 w-4" /> Isi waktu sekarang
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Item Pesanan</CardTitle>
          <CardDescription>Pilih menu lalu atur jumlahnya.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {menu.length === 0 ? (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Belum ada menu. Tambahkan menu dulu di halaman Menu.
              </p>
              <Button variant="outline" size="sm" onClick={onBukaMenu}>
                Buka halaman Menu
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <select
                value={pilihId}
                onChange={(e) => setPilihId(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm"
              >
                <option value="">Pilih menu...</option>
                {menu.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nama} - {formatRupiah(m.harga)}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Kurangi jumlah"
                    onClick={() => setJumlahPilih((n) => Math.max(1, n - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-8 text-center text-sm font-medium">
                    {jumlahPilih}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Tambah jumlah"
                    onClick={() => setJumlahPilih((n) => n + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Button
                  className="flex-1"
                  onClick={tambahKePesanan}
                  disabled={!pilihId}
                >
                  <Plus className="h-4 w-4" /> Tambah ke pesanan
                </Button>
              </div>
            </div>
          )}

          {o.items.length > 0 && (
            <ul className="divide-y rounded-md border">
              {o.items.map((i) => (
                <li key={i.menuId} className="space-y-2 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {i.nama} ({i.satuan})
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {i.jumlah} x {formatRupiah(i.harga)}
                      </p>
                    </div>
                    <p className="whitespace-nowrap text-sm font-medium">
                      {formatRupiah(i.harga * i.jumlah)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={`Kurangi ${i.nama}`}
                        onClick={() => o.ubahJumlah(i.menuId, -1)}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </Button>
                      <span className="w-8 text-center text-sm">
                        {i.jumlah}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={`Tambah ${i.nama}`}
                        onClick={() => o.ubahJumlah(i.menuId, 1)}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      aria-label={`Hapus ${i.nama}`}
                      onClick={() => o.hapusItem(i.menuId)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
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
              <Label htmlFor="ongkir">Ongkir (Rp)</Label>
              <Input
                id="ongkir"
                inputMode="numeric"
                placeholder="0"
                value={o.ongkir === 0 ? "" : String(o.ongkir)}
                onChange={(e) => o.setOngkir(keAngka(e.target.value))}
              />
            </div>
            {o.jenis === "tagihan" && (
              <div className="space-y-1.5">
                <Label htmlFor="dp">DP (Rp)</Label>
                <Input
                  id="dp"
                  inputMode="numeric"
                  placeholder="0"
                  value={o.dp === 0 ? "" : String(o.dp)}
                  onChange={(e) => o.setDp(keAngka(e.target.value))}
                />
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
