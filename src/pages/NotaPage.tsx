import { useRef, useState } from "react";
import {
  ArrowLeft,
  Pencil,
  Share2,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useKonfirmasi } from "@/components/konfirmasi";
import Nota from "@/components/Nota";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  bagikan,
  buatPng,
  dataUrlKeBlob,
  namaFile,
  unduh,
} from "@/lib/ekspor";
import { hapusNota } from "@/lib/nota";
import { pesanGalat } from "@/lib/supabase";
import type { NotaTersimpan } from "@/lib/tipe";

type Aksi = "bagikan";

export default function NotaPage({
  nota,
  labelKembali,
  onKembali,
  onEdit,
  onHapus,
}: {
  nota: NotaTersimpan;
  labelKembali: string;
  onKembali: () => void;
  onEdit: (nota: NotaTersimpan) => void;
  onHapus: () => void;
}) {
  const konfirmasi = useKonfirmasi();
  const notaRef = useRef<HTMLDivElement>(null);
  const [sibuk, setSibuk] = useState<Aksi | null>(null);
  const [menghapus, setMenghapus] = useState(false);

  async function jalankan(aksi: Aksi) {
    const node = notaRef.current;
    if (!node || sibuk) return;
    setSibuk(aksi);
    try {
      const dasar = namaFile(nota.nama, nota.tanggal);
      const dataUrl = await buatPng(node);

      const hasil = await bagikan(
        await dataUrlKeBlob(dataUrl),
        `${dasar}.png`,
        "image/png"
      );
      if (hasil === "tidak-didukung") {
        // Perangkat tanpa menu bagikan (mis. komputer): simpan sebagai gambar
        unduh(await dataUrlKeBlob(dataUrl), `${dasar}.png`);
        toast.success("Gambar nota disimpan");
      } else if (hasil === "ok") {
        toast.success("Nota dibagikan");
      }
    } catch {
      toast.error("Gagal membuat nota. Coba lagi.");
    } finally {
      setSibuk(null);
    }
  }

  async function hapus() {
    const ya = await konfirmasi({
      judul: "Hapus nota?",
      isi: `Nota No. ${nota.nomor}${nota.nama ? ` (${nota.nama})` : ""} akan dihapus dari database dan rekap penjualan.`,
      ya: "Ya, hapus",
      bahaya: true,
    });
    if (!ya) return;
    setMenghapus(true);
    try {
      await hapusNota(nota.id);
      toast.success("Nota dihapus");
      onHapus();
    } catch (e) {
      toast.error("Gagal menghapus nota", { description: pesanGalat(e) });
      setMenghapus(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" className="-ml-2" onClick={onKembali}>
          <ArrowLeft className="h-4 w-4" /> {labelKembali}
        </Button>
        <div className="flex items-center gap-2">
          <Badge variant={nota.jenis === "lunas" ? "sukses" : "peringatan"}>
            {nota.jenis === "lunas" ? "Lunas" : "Belum lunas"}
          </Badge>
          <span className="text-sm font-semibold">No. {nota.nomor}</span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white/40 p-4 backdrop-blur-sm">
        <div className="mx-auto w-fit shadow-md">
          <Nota ref={notaRef} data={nota} />
        </div>
      </div>

      <div className="space-y-2">
        <Button
          className="w-full"
          size="lg"
          onClick={() => void jalankan("bagikan")}
          disabled={sibuk !== null}
        >
          <Share2 className="h-4 w-4" />
          {sibuk === "bagikan" ? "Menyiapkan..." : "Bagikan / Simpan ke Foto"}
        </Button>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button variant="outline" onClick={() => onEdit(nota)}>
            <Pencil className="h-4 w-4" /> Edit
          </Button>
          <Button
            variant="outline"
            className="text-destructive"
            onClick={() => void hapus()}
            disabled={menghapus}
          >
            <Trash2 className="h-4 w-4" />
            {menghapus ? "Menghapus..." : "Hapus"}
          </Button>
        </div>
      </div>
    </div>
  );
}
