import { useState } from "react";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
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
import { useKonfirmasi } from "@/components/konfirmasi";
import { formatRupiah } from "@/lib/format";
import { useMenuStore } from "@/store/menu";

export default function MenuPage() {
  const { items, tambah, ubah, hapus } = useMenuStore();
  const konfirmasi = useKonfirmasi();

  const [editId, setEditId] = useState<string | null>(null);
  const [nama, setNama] = useState("");
  const [harga, setHarga] = useState(0);
  const [satuan, setSatuan] = useState("Pcs");

  const sedangEdit = editId !== null;
  const bisaSimpan = nama.trim() !== "" && harga > 0;

  function reset() {
    setEditId(null);
    setNama("");
    setHarga(0);
    setSatuan("Pcs");
  }

  function simpan() {
    if (!bisaSimpan) return;
    const data = {
      nama: nama.trim(),
      harga,
      satuan: satuan.trim() || "Pcs",
    };
    if (editId) ubah(editId, data);
    else tambah(data);
    reset();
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
      isi: `Menu "${namaMenu}" akan dihapus dari daftar.`,
      ya: "Ya, hapus",
      bahaya: true,
    });
    if (ya) {
      hapus(id);
      if (editId === id) reset();
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{sedangEdit ? "Ubah Menu" : "Tambah Menu"}</CardTitle>
          <CardDescription>
            Menu tersimpan di HP ini dan siap dipakai saat membuat pesanan.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="nama">Nama menu</Label>
            <Input
              id="nama"
              placeholder="Contoh: Sago Mangga Keju"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="harga">Harga</Label>
              <InputRupiah id="harga" value={harga} onChange={setHarga} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="satuan">Satuan</Label>
              <Input
                id="satuan"
                value={satuan}
                onChange={(e) => setSatuan(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button className="flex-1" onClick={simpan} disabled={!bisaSimpan}>
              {sedangEdit ? (
                <>
                  <Save className="h-4 w-4" /> Simpan perubahan
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> Tambah menu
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

      <Card>
        <CardHeader>
          <CardTitle>Daftar Menu</CardTitle>
          <CardDescription>
            {items.length === 0
              ? "Belum ada menu. Tambahkan menu pertama di atas."
              : `${items.length} menu tersimpan`}
          </CardDescription>
        </CardHeader>
        {items.length > 0 && (
          <CardContent className="p-0">
            <ul className="divide-y">
              {items.map((m) => (
                <li key={m.id} className="flex items-center gap-2 px-5 py-3">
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
                    onClick={() => hapusMenu(m.id, m.nama)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
