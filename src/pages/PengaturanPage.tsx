import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { pesanGalat } from "@/lib/supabase";
import { usePengaturanStore } from "@/store/pengaturan";

const gayaTeks =
  "flex w-full rounded-xl border border-input bg-white/60 px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm";

export default function PengaturanPage() {
  const p = usePengaturanStore();

  const [kepala, setKepala] = useState(p.kepala);
  const [ucapan, setUcapan] = useState(p.ucapan);
  const [lebarTeks, setLebarTeks] = useState(String(p.lebarCm));
  const [menyimpan, setMenyimpan] = useState(false);

  // Isi form ikut berubah saat data dari database masuk atau tersimpan
  useEffect(() => {
    setKepala(p.kepala);
    setUcapan(p.ucapan);
    setLebarTeks(String(p.lebarCm));
  }, [p.kepala, p.ucapan, p.lebarCm]);

  // Sub judul header ikut berubah saat kepala diedit; kembali ke isi tersimpan saat halaman ditutup
  const setPratinjau = p.setPratinjauKepala;
  useEffect(() => () => setPratinjau(null), [setPratinjau]);

  const lebar = parseFloat(lebarTeks.replace(",", "."));
  const lebarValid = !isNaN(lebar) && lebar >= 4 && lebar <= 21;
  const berubah =
    kepala !== p.kepala || ucapan !== p.ucapan || (lebarValid && lebar !== p.lebarCm);

  async function simpan() {
    if (!lebarValid) {
      toast.error("Lebar nota harus antara 4 dan 21 cm");
      return;
    }
    setMenyimpan(true);
    try {
      await p.simpan({ kepala, ucapan, lebarCm: lebar });
      toast.success("Pengaturan tersimpan");
    } catch (e) {
      toast.error("Gagal menyimpan pengaturan", { description: pesanGalat(e) });
    } finally {
      setMenyimpan(false);
    }
  }

  if (p.status === "memuat" || p.status === "belum") {
    return (
      <div className="space-y-3">
        <Skeleton className="h-36" />
        <Skeleton className="h-24" />
      </div>
    );
  }

  if (p.status === "gagal") {
    return (
      <div className="space-y-2 rounded-2xl border p-4">
        <p className="text-sm text-destructive">
          Pengaturan gagal dimuat: {p.galat}
        </p>
        <Button variant="outline" size="sm" onClick={() => void p.muat()}>
          Coba lagi
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold leading-tight">Pengaturan Nota</h2>
      </div>

      <Card>
        <CardContent className="space-y-2 p-4">
          <Label htmlFor="kepala" className="text-sm font-semibold">
            Kepala nota
          </Label>
          <textarea
            id="kepala"
            rows={4}
            value={kepala}
            onChange={(e) => {
              setKepala(e.target.value);
              setPratinjau(e.target.value);
            }}
            className={gayaTeks}
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-2 p-4">
          <Label htmlFor="ucapan" className="text-sm font-semibold">
            Ucapan penutup
          </Label>
          <textarea
            id="ucapan"
            rows={2}
            value={ucapan}
            onChange={(e) => setUcapan(e.target.value)}
            className={gayaTeks}
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-2 p-4">
          <Label htmlFor="lebar" className="text-sm font-semibold">
            Lebar nota (cm)
          </Label>
          <Input
            id="lebar"
            inputMode="decimal"
            value={lebarTeks}
            onChange={(e) => setLebarTeks(e.target.value)}
          />
          {!lebarValid && (
            <p className="text-xs text-destructive">
              Isi angka antara 4 dan 21.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-center">
        <Button
          className="px-10"
          onClick={() => void simpan()}
          disabled={!berubah || menyimpan}
        >
          {menyimpan ? "Menyimpan..." : "Simpan"}
        </Button>
      </div>
    </div>
  );
}
