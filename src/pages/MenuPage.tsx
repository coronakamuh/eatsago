import { useState } from "react";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useKonfirmasi } from "@/components/konfirmasi";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { InputRupiah } from "@/components/ui/input-rupiah";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRupiah } from "@/lib/format";
import { pesanGalat } from "@/lib/supabase";
import { useMenuStore } from "@/store/menu";

export default function MenuPage() {
  const { items, status, galat, muat, tambah, ubah, hapus } = useMenuStore();
  const konfirmasi = useKonfirmasi();

  const [editId, setEditId] = useState<string | null>(null);
  const [nama, setNama] = useState("");
  const [harga, setHarga] = useState(0);
  const [satuan, setSatuan] = useState("Pcs");
  const [menyimpan, setMenyimpan] = useState(false);

  const sedangEdit = editId !== null;
  const bisaSimpan = nama.trim() !== "" && harga > 0 && !menyimpan;

  function reset() {
    setEditId(null);
    setNama("");
    setHarga(0);
    setSatuan("Pcs");
  }

  async function simpan() {
    if (!bisaSimpan) return;
    const data = {
      nama: nama.trim(),
      harga,
      satuan: satuan.trim() || "Pcs",
    };
    setMenyimpan(true);
    try {
      if (editId) await ubah(editId, data);
      else await tambah(data);
      toast.success(editId ? "Menu diperbarui" : "Menu ditambahkan");
      reset();
    } catch (e) {
      toast.error("Gagal menyimpan menu", { description: pesanGalat(e) });
    } finally {
      setMenyimpan(false);
    }
  }

  function mulaiEdit(id: string) {
    const m = items.find((x) => x.id === id);
    if (!m) return;
    setEditId(m.id);
    setNama(m.nama);
    setHarga(m.harga);
    setSatuan(m.satuan);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function hapusMenu(id: string, namaMenu: string) {
    const ya = await konfirmasi({
      judul: "Hapus menu?",
      isi: `Menu "${namaMenu}" akan dihapus dari daftar. Nota yang sudah tersimpan tidak berubah.`,
      ya: "Ya, hapus",
      bahaya: true,
    });
    if (!ya) return;
    try {
      await hapus(id);
      if (editId === id) reset();
      toast.success("Menu dihapus");
    } catch (e) {
      toast.error("Gagal menghapus menu", { description: pesanGalat(e) });
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold leading-tight">Daftar Menu</h2>
        <p className="text-xs text-muted-foreground">
          Tersimpan di database, sama di semua HP.
        </p>
      </div>

      <Card>
        <CardContent className="space-y-3 p-4">
          <p className="text-sm font-semibold">
            {sedangEdit ? "Ubah menu" : "Tambah menu"}
          </p>
          <div className="space-y-1.5">
            <Label htmlFor="nama" className="text-xs text-muted-foreground">
              Nama menu
            </Label>
            <Input
              id="nama"
              placeholder="Contoh: Sago Mangga Keju"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="harga" className="text-xs text-muted-foreground">
                Harga
              </Label>
              <InputRupiah id="harga" value={harga} onChange={setHarga} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="satuan" className="text-xs text-muted-foreground">
                Satuan
              </Label>
              <Input
                id="satuan"
                value={satuan}
                onChange={(e) => setSatuan(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              className="flex-1"
              onClick={() => void simpan()}
              disabled={!bisaSimpan}
            >
              {sedangEdit ? (
                <>
                  <Save className="h-4 w-4" />
                  {menyimpan ? "Menyimpan..." : "Simpan perubahan"}
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  {menyimpan ? "Menyimpan..." : "Tambah menu"}
                </>
              )}
            </Button>
            {sedangEdit && (
              <Button variant="outline" onClick={reset}>
                <X className="h-4 w-4" /> Batal
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <div className="px-4 pb-2 pt-4">
          <p className="text-sm font-semibold">
            Menu tersimpan
            {status === "siap" && (
              <span className="ml-2 font-normal text-muted-foreground">
                {items.length}
              </span>
            )}
          </p>
        </div>
        {status === "memuat" || status === "belum" ? (
          <div className="space-y-2 p-4 pt-1">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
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
        ) : items.length === 0 ? (
          <p className="px-4 pb-4 text-sm text-muted-foreground">
            Belum ada menu. Tambahkan menu pertama di atas.
          </p>
        ) : (
          <ul className="divide-y border-t">
            {items.map((m) => (
              <li key={m.id} className="flex items-center gap-2 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{m.nama}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatRupiah(m.harga)} / {m.satuan}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Ubah ${m.nama}`}
                  onClick={() => mulaiEdit(m.id)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Hapus ${m.nama}`}
                  onClick={() => void hapusMenu(m.id, m.nama)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
