import { useRef, useState } from "react";
import { ArrowLeft, FileDown, Image as GambarIcon, Share2 } from "lucide-react";
import Nota from "@/components/Nota";
import { Button } from "@/components/ui/button";
import {
  bagikan,
  buatPdf,
  buatPng,
  dataUrlKeBlob,
  namaFile,
  unduh,
} from "@/lib/ekspor";
import { useOrderStore } from "@/store/order";

type Aksi = "png" | "pdf" | "bagikan";

export default function NotaPage({ onKembali }: { onKembali: () => void }) {
  const adaItem = useOrderStore((s) => s.items.length > 0);
  const nama = useOrderStore((s) => s.nama);
  const tanggal = useOrderStore((s) => s.tanggal);

  const notaRef = useRef<HTMLDivElement>(null);
  const [sibuk, setSibuk] = useState<Aksi | null>(null);
  const [pesan, setPesan] = useState("");

  async function jalankan(aksi: Aksi) {
    const node = notaRef.current;
    if (!node || sibuk) return;
    setSibuk(aksi);
    setPesan("");
    try {
      const dasar = namaFile(nama, tanggal);
      const dataUrl = await buatPng(node);

      if (aksi === "png") {
        unduh(await dataUrlKeBlob(dataUrl), `${dasar}.png`);
        setPesan("Gambar nota diunduh.");
      } else if (aksi === "pdf") {
        unduh(await buatPdf(node, dataUrl), `${dasar}.pdf`);
        setPesan("PDF nota diunduh.");
      } else {
        const hasil = await bagikan(
          await dataUrlKeBlob(dataUrl),
          `${dasar}.png`,
          "image/png"
        );
        if (hasil === "tidak-didukung") {
          setPesan(
            "Perangkat ini belum mendukung menu bagikan. Pakai tombol Unduh Gambar."
          );
        } else if (hasil === "ok") {
          setPesan("Nota dibagikan.");
        }
      }
    } catch {
      setPesan("Gagal membuat nota. Coba lagi.");
    } finally {
      setSibuk(null);
    }
  }

  return (
    <div className="space-y-4">
      <Button variant="outline" size="sm" onClick={onKembali}>
        <ArrowLeft className="h-4 w-4" /> Kembali ke pesanan
      </Button>

      {adaItem ? (
        <>
          <div className="overflow-x-auto rounded-lg bg-muted p-4">
            <div className="mx-auto w-fit shadow-md">
              <Nota ref={notaRef} />
            </div>
          </div>

          <div className="space-y-2">
            <Button
              className="w-full"
              onClick={() => jalankan("bagikan")}
              disabled={sibuk !== null}
            >
              <Share2 className="h-4 w-4" />
              {sibuk === "bagikan" ? "Menyiapkan..." : "Bagikan / Simpan ke Foto"}
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                onClick={() => jalankan("png")}
                disabled={sibuk !== null}
              >
                <GambarIcon className="h-4 w-4" />
                {sibuk === "png" ? "Menyiapkan..." : "Unduh Gambar"}
              </Button>
              <Button
                variant="secondary"
                onClick={() => jalankan("pdf")}
                disabled={sibuk !== null}
              >
                <FileDown className="h-4 w-4" />
                {sibuk === "pdf" ? "Menyiapkan..." : "Unduh PDF"}
              </Button>
            </div>
            {pesan && (
              <p className="text-center text-xs text-muted-foreground">
                {pesan}
              </p>
            )}
          </div>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          Belum ada item di pesanan. Tambahkan item dulu.
        </p>
      )}
    </div>
  );
}
