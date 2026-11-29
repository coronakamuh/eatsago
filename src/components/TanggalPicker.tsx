import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { tanggalNota, tanggalSekarang } from "@/lib/format";
import { cn } from "@/lib/utils";

const HARI = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const dua = (n: number) => String(n).padStart(2, "0");

/** Pemilih tanggal bertema (pengganti kalender bawaan browser). Nilai: "YYYY-MM-DD". */
export default function TanggalPicker({
  id,
  value,
  onChange,
}: {
  id?: string;
  value: string;
  onChange: (iso: string) => void;
}) {
  const [buka, setBuka] = useState(false);
  const [tahun, setTahun] = useState(2026);
  const [bulan, setBulan] = useState(0); // 0 = Januari

  const hariIni = tanggalSekarang();

  function bukaKalender() {
    const sumber = value || hariIni;
    const [t, b] = sumber.split("-").map(Number);
    setTahun(t);
    setBulan(b - 1);
    setBuka(true);
  }

  function geser(arah: number) {
    let b = bulan + arah;
    let t = tahun;
    if (b < 0) {
      b = 11;
      t -= 1;
    } else if (b > 11) {
      b = 0;
      t += 1;
    }
    setBulan(b);
    setTahun(t);
  }

  function pilih(iso: string) {
    onChange(iso);
    setBuka(false);
  }

  // Minggu dimulai hari Senin
  const awalMinggu = (new Date(Date.UTC(tahun, bulan, 1)).getUTCDay() + 6) % 7;
  const jumlahHari = new Date(Date.UTC(tahun, bulan + 1, 0)).getUTCDate();
  const sel: (number | null)[] = [
    ...Array<null>(awalMinggu).fill(null),
    ...Array.from({ length: jumlahHari }, (_, i) => i + 1),
  ];

  return (
    <>
      <button
        id={id}
        type="button"
        onClick={bukaKalender}
        className="flex h-11 w-full items-center justify-between rounded-xl border border-input bg-white/60 backdrop-blur-sm px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span>{value ? tanggalNota(value) : "Pilih tanggal"}</span>
        <CalendarDays className="h-4 w-4 text-muted-foreground" />
      </button>

      <Sheet open={buka} onClose={() => setBuka(false)} judul="Pilih tanggal">
        <div className="mb-3 flex items-center justify-between">
          <Button
            variant="outline"
            size="icon"
            aria-label="Bulan sebelumnya"
            onClick={() => geser(-1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <p className="text-sm font-semibold">
            {BULAN[bulan]} {tahun}
          </p>
          <Button
            variant="outline"
            size="icon"
            aria-label="Bulan berikutnya"
            onClick={() => geser(1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {HARI.map((h) => (
            <div key={h} className="py-1 text-xs text-muted-foreground">
              {h}
            </div>
          ))}
          {sel.map((hari, i) => {
            if (hari === null) return <div key={`k${i}`} />;
            const iso = `${tahun}-${dua(bulan + 1)}-${dua(hari)}`;
            const terpilih = iso === value;
            const adalahHariIni = iso === hariIni;
            return (
              <button
                key={iso}
                type="button"
                onClick={() => pilih(iso)}
                className={cn(
                  "h-10 rounded-md text-sm transition-colors",
                  terpilih
                    ? "bg-primary font-semibold text-primary-foreground"
                    : "hover:bg-accent",
                  !terpilih && adalahHariIni && "border border-primary"
                )}
              >
                {hari}
              </button>
            );
          })}
        </div>

        <Button
          variant="secondary"
          className="mt-4 w-full"
          onClick={() => pilih(hariIni)}
        >
          Hari ini
        </Button>
      </Sheet>
    </>
  );
}
