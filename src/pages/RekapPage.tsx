import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Segmen } from "@/components/ui/segmen";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRupiah, tanggalNota, tanggalSekarang } from "@/lib/format";
import { ambilNota } from "@/lib/nota";
import { geser, hitungRekap, rentang, type Periode } from "@/lib/rekap";
import { pesanGalat } from "@/lib/supabase";
import type { NotaTersimpan } from "@/lib/tipe";

function Tile({
  judul,
  nilai,
  catatan,
}: {
  judul: string;
  nilai: string;
  catatan?: string;
}) {
  return (
    <Card className="p-3.5">
      <p className="text-xs text-muted-foreground">{judul}</p>
      <p className="mt-0.5 text-base font-semibold">{nilai}</p>
      {catatan && <p className="text-xs text-muted-foreground">{catatan}</p>}
    </Card>
  );
}

export default function RekapPage() {
  const [periode, setPeriode] = useState<Periode>("hari");
  const [acuan, setAcuan] = useState(tanggalSekarang);
  const [data, setData] = useState<NotaTersimpan[] | null>(null);
  const [galat, setGalat] = useState("");
  const [muatUlang, setMuatUlang] = useState(0);

  const { dari, sampai, label } = rentang(periode, acuan);

  useEffect(() => {
    let batal = false;
    setData(null);
    setGalat("");
    ambilNota({ dari, sampai, batas: 1000 })
      .then((d) => {
        if (!batal) setData(d);
      })
      .catch((e) => {
        if (!batal) setGalat(pesanGalat(e));
      });
    return () => {
      batal = true;
    };
  }, [dari, sampai, muatUlang]);

  const r = useMemo(() => (data ? hitungRekap(data) : null), [data]);
  const terlarisMaks = r?.terlaris[0]?.jumlah ?? 1;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold leading-tight">Rekap Penjualan</h2>
        <p className="text-xs text-muted-foreground">
          Dihitung dari nota yang tersimpan.
        </p>
      </div>

      <Segmen
        nilai={periode}
        onPilih={setPeriode}
        opsi={[
          { nilai: "hari", teks: "Hari" },
          { nilai: "minggu", teks: "Minggu" },
          { nilai: "bulan", teks: "Bulan" },
        ]}
      />

      <div className="flex items-center justify-between gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label="Sebelumnya"
          onClick={() => setAcuan(geser(periode, acuan, -1))}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="text-center">
          <p className="text-sm font-semibold">{label}</p>
          {acuan !== tanggalSekarang() && (
            <button
              type="button"
              className="text-xs text-muted-foreground underline"
              onClick={() => setAcuan(tanggalSekarang())}
            >
              Kembali ke hari ini
            </button>
          )}
        </div>
        <Button
          variant="outline"
          size="icon"
          aria-label="Berikutnya"
          onClick={() => setAcuan(geser(periode, acuan, 1))}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {galat ? (
        <div className="space-y-2 rounded-2xl border p-4">
          <p className="text-sm text-destructive">Gagal memuat rekap: {galat}</p>
          <Button variant="outline" size="sm" onClick={() => setMuatUlang((n) => n + 1)}>
            Coba lagi
          </Button>
        </div>
      ) : r === null ? (
        <div className="space-y-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-20" />
          <Skeleton className="h-32" />
        </div>
      ) : r.jumlah === 0 ? (
        <div className="rounded-2xl border border-dashed py-12 text-center text-sm text-muted-foreground">
          Belum ada nota pada periode ini.
        </div>
      ) : (
        <>
          <div className="rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm">
            <p className="text-xs opacity-80">Total penjualan</p>
            <p className="mt-1 text-3xl font-bold tracking-tight">
              {formatRupiah(r.total)}
            </p>
            <p className="mt-1 text-xs opacity-80">{r.jumlah} nota</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Tile judul="Sudah diterima" nilai={formatRupiah(r.diterima)} />
            <Tile
              judul="Belum diterima"
              nilai={formatRupiah(r.belumDiterima)}
              catatan="Sisa dari nota tagihan"
            />
            <Tile
              judul="Nota lunas"
              nilai={formatRupiah(r.lunas.total)}
              catatan={`${r.lunas.jumlah} nota`}
            />
            <Tile
              judul="Nota tagihan"
              nilai={formatRupiah(r.tagihan.total)}
              catatan={`${r.tagihan.jumlah} nota`}
            />
            <Tile judul="Cash" nilai={formatRupiah(r.cash)} catatan="Nota lunas" />
            <Tile
              judul="Transfer"
              nilai={formatRupiah(r.transfer)}
              catatan="Nota lunas"
            />
          </div>

          <Card className="p-4">
            <h3 className="mb-3 text-sm font-semibold">Menu terlaris</h3>
            <ul className="space-y-3">
              {r.terlaris.map((m) => (
                <li key={m.nama} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="truncate">{m.nama}</span>
                    <span className="whitespace-nowrap font-medium">
                      {m.jumlah} terjual
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${(m.jumlah / terlarisMaks) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatRupiah(m.omzet)}
                  </p>
                </li>
              ))}
            </ul>
          </Card>

          {periode !== "hari" && (
            <Card className="p-4">
              <h3 className="mb-2 text-sm font-semibold">Per hari</h3>
              <ul className="divide-y">
                {r.perHari.map((h) => (
                  <li
                    key={h.tanggal}
                    className="flex items-center justify-between py-2 text-sm"
                  >
                    <div>
                      <p>{tanggalNota(h.tanggal)}</p>
                      <p className="text-xs text-muted-foreground">
                        {h.jumlah} nota
                      </p>
                    </div>
                    <span className="font-medium">{formatRupiah(h.total)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
