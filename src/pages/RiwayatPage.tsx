import { useEffect, useMemo, useState } from "react";
import { ChevronRight, ReceiptText, RefreshCw, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRupiah, tanggalNota } from "@/lib/format";
import { ambilNota } from "@/lib/nota";
import { pesanGalat } from "@/lib/supabase";
import type { NotaTersimpan } from "@/lib/tipe";

export default function RiwayatPage({
  onBuka,
}: {
  onBuka: (nota: NotaTersimpan) => void;
}) {
  const [daftar, setDaftar] = useState<NotaTersimpan[] | null>(null);
  const [galat, setGalat] = useState("");
  const [cari, setCari] = useState("");
  const [muatUlang, setMuatUlang] = useState(0);

  useEffect(() => {
    let batal = false;
    setDaftar(null);
    setGalat("");
    ambilNota({ batas: 300 })
      .then((d) => {
        if (!batal) setDaftar(d);
      })
      .catch((e) => {
        if (!batal) setGalat(pesanGalat(e));
      });
    return () => {
      batal = true;
    };
  }, [muatUlang]);

  const kelompok = useMemo(() => {
    const q = cari.trim().toLowerCase();
    const cocok = (daftar ?? []).filter(
      (n) =>
        q === "" ||
        n.nama.toLowerCase().includes(q) ||
        String(n.nomor).includes(q)
    );
    const peta = new Map<string, NotaTersimpan[]>();
    for (const n of cocok) {
      const a = peta.get(n.tanggal) ?? [];
      a.push(n);
      peta.set(n.tanggal, a);
    }
    return [...peta.entries()];
  }, [daftar, cari]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold leading-tight">Riwayat Nota</h2>
          <p className="text-xs text-muted-foreground">
            Ketuk nota untuk melihat, mengedit, atau menghapus.
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Muat ulang"
          onClick={() => setMuatUlang((n) => n + 1)}
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Cari nama atau nomor nota"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
        />
      </div>

      {galat ? (
        <div className="space-y-2 rounded-2xl border p-4">
          <p className="text-sm text-destructive">Gagal memuat nota: {galat}</p>
          <Button variant="outline" size="sm" onClick={() => setMuatUlang((n) => n + 1)}>
            Coba lagi
          </Button>
        </div>
      ) : daftar === null ? (
        <div className="space-y-2">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      ) : kelompok.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed py-12 text-center">
          <ReceiptText className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            {daftar.length === 0
              ? "Belum ada nota tersimpan."
              : "Tidak ada nota yang cocok."}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {kelompok.map(([tanggal, notas]) => (
            <section key={tanggal} className="space-y-2">
              <h3 className="px-1 text-xs font-medium text-muted-foreground">
                {tanggalNota(tanggal)}
              </h3>
              <ul className="space-y-2">
                {notas.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => onBuka(n)}
                      className="flex w-full items-center gap-3 rounded-2xl border bg-card p-3.5 text-left shadow-sm transition-transform active:scale-[0.99]"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          {n.nama || "Tanpa nama"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          No. {n.nomor} · {n.jam.slice(0, 5)} ·{" "}
                          {n.items.reduce((t, i) => t + i.jumlah, 0)} item
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-sm font-semibold">
                          {formatRupiah(n.total)}
                        </span>
                        <Badge variant={n.jenis === "lunas" ? "sukses" : "peringatan"}>
                          {n.jenis === "lunas"
                            ? n.metode ?? "Lunas"
                            : `Sisa ${formatRupiah(n.sisa)}`}
                        </Badge>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
