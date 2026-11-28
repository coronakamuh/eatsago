import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { useKonfirmasi } from "@/components/konfirmasi";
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
import { usePengaturanStore } from "@/store/pengaturan";

export default function PengaturanPage() {
  const p = usePengaturanStore();
  const konfirmasi = useKonfirmasi();
  const [lebarTeks, setLebarTeks] = useState(String(p.lebarCm));

  function ubahLebar(teks: string) {
    setLebarTeks(teks);
    const n = parseFloat(teks.replace(",", "."));
    if (!isNaN(n) && n >= 4 && n <= 21) p.setLebarCm(n);
  }

  async function pulihkan() {
    const ya = await konfirmasi({
      judul: "Kembalikan ke isi awal?",
      isi: "Kepala nota, ucapan penutup, dan lebar nota kembali seperti semula.",
      ya: "Ya, kembalikan",
      bahaya: true,
    });
    if (ya) {
      p.pulihkan();
      setLebarTeks("7");
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Kepala Nota</CardTitle>
          <CardDescription>
            Tulisan di bawah logo: alamat, IG, nomor WhatsApp. Satu baris
            untuk satu keterangan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <textarea
            rows={4}
            value={p.kepala}
            onChange={(e) => p.setKepala(e.target.value)}
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ucapan Penutup</CardTitle>
          <CardDescription>Tulisan di bagian bawah nota.</CardDescription>
        </CardHeader>
        <CardContent>
          <textarea
            rows={2}
            value={p.ucapan}
            onChange={(e) => p.setUcapan(e.target.value)}
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ukuran Nota</CardTitle>
          <CardDescription>
            Lebar nota dalam cm (bawaan 7 cm, boleh 4 sampai 21).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-1.5">
          <Label htmlFor="lebar">Lebar (cm)</Label>
          <Input
            id="lebar"
            inputMode="decimal"
            value={lebarTeks}
            onChange={(e) => ubahLebar(e.target.value)}
          />
        </CardContent>
      </Card>

      <Button variant="outline" className="w-full" onClick={pulihkan}>
        <RotateCcw className="h-4 w-4" /> Kembalikan ke isi awal
      </Button>
    </div>
  );
}
