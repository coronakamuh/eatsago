import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Segmen } from "@/components/ui/segmen";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatAngka,
  formatRupiah,
  kapital,
  tanggalPendek,
  tanggalSekarang,
} from "@/lib/format";
import { ambilNota } from "@/lib/nota";
import { geser, hitungRekap, rentang, type Periode } from "@/lib/rekap";
import { pesanGalat } from "@/lib/supabase";
import type { NotaTersimpan } from "@/lib/tipe";

const HALAMAN = 10; // jumlah hari per halaman

function Statistik({ judul, nilai }: { judul: string; nilai: string }) {
  return (
    <Card className="px-3.5 py-3">
      <p className="text-xs text-muted-foreground">{judul}</p>
      <p className="mt-0.5 font-display text-base font-semibold">{nilai}</p>
    </Card>
  );
}

interface Grup {
  tanggal: string;
  item: { nama: string; harga: number; qty: number }[];
  qty: number;
  total: number;
}

export default function RekapPage() {
  const [periode, setPeriode] = useState<Periode>("hari");
  const [acuan, setAcuan] = useState(tanggalSekarang);
  const [data, setData] = useState<NotaTersimpan[] | null>(null);
  const [galat, setGalat] = useState("");
  const [muatUlang, setMuatUlang] = useState(0);
  const [terbaruDulu, setTerbaruDulu] = useState(true);
  const [tampil, setTampil] = useState(HALAMAN);

  const { dari, sampai, label } = rentang(periode, acuan);

  useEffect(() => {
    let batal = false;
    setData(null);
    setGalat("");
    setTampil(HALAMAN);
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

  // Satu grup = satu tanggal; item yang sama pada hari itu digabung
  const grup = useMemo<Grup[]>(() => {
    if (!data) return [];
    const peta = new Map<string, Map<string, { nama: string; harga: number; qty: number }>>();
    for (const n of data) {
      const hari = peta.get(n.tanggal) ?? new Map();
      for (const i of n.items) {
        const nm = kapital(i.nama);
        const k = `${nm}|${i.harga}`;
        const ada = hari.get(k) ?? { nama: nm, harga: i.harga, qty: 0 };
        ada.qty += i.jumlah;
        hari.set(k, ada);
      }
      peta.set(n.tanggal, hari);
    }
    const hasil: Grup[] = [...peta.entries()].map(([tanggal, h]) => {
      const item = [...h.values()];
      return {
        tanggal,
        item,
        qty: item.reduce((t, i) => t + i.qty, 0),
        total: item.reduce((t, i) => t + i.qty * i.harga, 0),
      };
    });
    hasil.sort((a, b) =>
      terbaruDulu ? b.tanggal.localeCompare(a.tanggal) : a.tanggal.localeCompare(b.tanggal)
    );
    return hasil;
  }, [data, terbaruDulu]);

  const ongkir = data ? data.reduce((t, n) => t + n.ongkir, 0) : 0;
  const totalQty = grup.reduce((t, g) => t + g.qty, 0);
  const terlihat = grup.slice(0, tampil);
  const Panah = terbaruDulu ? ArrowDown : ArrowUp;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold leading-tight">
          Rekap penjualan
        </h2>
        <p className="text-sm text-muted-foreground">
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
          aria-label="Periode sebelumnya"
          onClick={() => setAcuan(geser(periode, acuan, -1))}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="text-center">
          <p className="text-sm font-semibold">{label}</p>
          {acuan !== tanggalSekarang() && (
            <button
              type="button"
              className="rounded text-xs text-brand underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setAcuan(tanggalSekarang())}
            >
              Kembali ke hari ini
            </button>
          )}
        </div>
        <Button
          variant="outline"
          size="icon"
          aria-label="Periode berikutnya"
          onClick={() => setAcuan(geser(periode, acuan, 1))}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {galat ? (
        <div role="alert" className="space-y-2 rounded-2xl border border-destructive/40 kaca p-4">
          <p className="text-sm text-destructive">Rekap gagal dimuat: {galat}</p>
          <Button variant="outline" size="sm" onClick={() => setMuatUlang((n) => n + 1)}>
            Muat ulang
          </Button>
        </div>
      ) : r === null ? (
        <div className="space-y-3" aria-busy="true" aria-label="Memuat rekap">
          <Skeleton className="h-24" />
          <Skeleton className="h-16" />
          <Skeleton className="h-56" />
        </div>
      ) : r.jumlah === 0 ? (
        <div className="rounded-2xl border border-dashed border-input py-12 text-center">
          <p className="text-sm font-medium">Belum ada nota pada periode ini</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Nota yang disimpan akan muncul di tabel ini.
          </p>
        </div>
      ) : (
        <>
          <div className="kaca rounded-3xl border bg-primary/70 px-5 py-4 text-primary-foreground">
            <p className="text-sm">Total penjualan, {r.jumlah} nota</p>
            <p className="mt-0.5 font-display text-3xl font-bold tracking-tight">
              {formatRupiah(r.total)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Statistik judul="Sudah diterima" nilai={formatRupiah(r.diterima)} />
            <Statistik judul="Belum diterima" nilai={formatRupiah(r.belumDiterima)} />
            <Statistik judul="Cash" nilai={formatRupiah(r.cash)} />
            <Statistik judul="Transfer" nilai={formatRupiah(r.transfer)} />
          </div>

          <section aria-labelledby="judul-tabel" className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <h3 id="judul-tabel" className="font-display text-base font-bold">
                Rincian penjualan
              </h3>
              <p className="text-xs text-muted-foreground" role="status">
                {grup.length === 0
                  ? "Tidak ada item"
                  : `1–${terlihat.length} dari ${grup.length} hari`}
              </p>
            </div>

            {grup.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-input py-8 text-center text-sm text-muted-foreground">
                Nota pada periode ini belum berisi item.
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border kaca">
                <table className="w-full table-fixed border-collapse text-[13px]">
                  <caption className="sr-only">Rincian item terjual per hari, {label}</caption>
                  <colgroup>
                    <col className="w-[3.75rem]" />
                    <col />
                    <col className="w-9" />
                    <col className="w-[3.75rem]" />
                    <col className="w-[4.5rem]" />
                  </colgroup>
                  <thead className="bg-white/40 text-left">
                    <tr className="text-xs font-semibold">
                      <th
                        scope="col"
                        className="py-2 pl-3 pr-1"
                        aria-sort={terbaruDulu ? "descending" : "ascending"}
                      >
                        <button
                          type="button"
                          onClick={() => setTerbaruDulu((v) => !v)}
                          className="inline-flex items-center gap-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          aria-label={`Tanggal, urut ${terbaruDulu ? "terbaru dulu" : "terlama dulu"}. Klik untuk membalik`}
                        >
                          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                          <Panah className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </th>
                      <th scope="col" className="px-1 py-2">Item</th>
                      <th scope="col" className="px-1 py-2 text-right">Qty</th>
                      <th scope="col" className="px-1 py-2 text-right">Harga</th>
                      <th scope="col" className="py-2 pl-1 pr-3 text-right">Total</th>
                    </tr>
                  </thead>
                  {terlihat.map((g) => (
                    <tbody key={g.tanggal} className="border-t">
                      {g.item.map((b, idx) => (
                        <tr key={`${b.nama}|${b.harga}`} className="align-top">
                          {idx === 0 && (
                            <th
                              scope="rowgroup"
                              rowSpan={g.item.length + 1}
                              className="border-r border-dashed py-2 pl-3 pr-1 text-left align-top text-xs font-semibold"
                            >
                              {tanggalPendek(g.tanggal)}
                            </th>
                          )}
                          <td className="break-words px-1 pt-2">{b.nama}</td>
                          <td className="px-1 pt-2 text-right tabular-nums">{b.qty}</td>
                          <td className="px-1 pt-2 text-right tabular-nums">
                            {formatAngka(b.harga)}
                          </td>
                          <td className="pl-1 pr-3 pt-2 text-right tabular-nums">
                            {formatAngka(b.qty * b.harga)}
                          </td>
                        </tr>
                      ))}
                      <tr className="font-semibold">
                        <td className="px-1 py-2 text-xs text-muted-foreground">Jumlah hari ini</td>
                        <td className="px-1 py-2 text-right tabular-nums">{g.qty}</td>
                        <td />
                        <td className="py-2 pl-1 pr-3 text-right tabular-nums">
                          {formatAngka(g.total)}
                        </td>
                      </tr>
                    </tbody>
                  ))}
                  <tfoot className="bg-white/40 text-[13px]">
                    {ongkir > 0 && (
                      <tr className="border-t">
                        <th scope="row" colSpan={4} className="py-2 pl-3 pr-1 text-left font-medium">
                          Ongkir
                        </th>
                        <td className="py-2 pl-1 pr-3 text-right tabular-nums">
                          {formatAngka(ongkir)}
                        </td>
                      </tr>
                    )}
                    <tr className="border-t font-bold">
                      <th scope="row" colSpan={2} className="py-2 pl-3 pr-1 text-left">
                        Total
                      </th>
                      <td className="px-1 py-2 text-right tabular-nums">{totalQty}</td>
                      <td />
                      <td className="py-2 pl-1 pr-3 text-right tabular-nums">
                        {formatAngka(r.total)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}

            {terlihat.length < grup.length && (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setTampil((n) => n + HALAMAN)}
              >
                Tampilkan {Math.min(HALAMAN, grup.length - terlihat.length)} hari lagi
              </Button>
            )}
          </section>
        </>
      )}
    </div>
  );
}
