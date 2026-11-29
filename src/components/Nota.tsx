import { forwardRef } from "react";
import IkonWhatsApp from "@/components/IkonWhatsApp";
import { formatAngka, kapital, tanggalNota } from "@/lib/format";
import { uraiKepala } from "@/lib/kepala";
import type { NotaData } from "@/lib/tipe";
import { hitungKembali, hitungPesanan } from "@/store/order";
import { usePengaturanStore } from "@/store/pengaturan";

function Garis({ char }: { char: "=" | "-" }) {
  return (
    <div className="overflow-hidden whitespace-nowrap" aria-hidden="true">
      {char.repeat(80)}
    </div>
  );
}

function Baris({
  kiri,
  kanan,
  tebal,
}: {
  kiri: string;
  kanan: string;
  tebal?: boolean;
}) {
  return (
    <div className={"flex justify-between gap-2" + (tebal ? " font-bold" : "")}>
      <span>{kiri}</span>
      <span className="whitespace-nowrap">{kanan}</span>
    </div>
  );
}

function BarisWa({ nomor }: { nomor: string }) {
  return (
    <div className="flex items-center justify-center gap-1">
      <IkonWhatsApp className="h-3 w-3 shrink-0" />
      <span>{nomor}</span>
    </div>
  );
}

/** Nota gaya struk kasir. Lebar mengikuti pengaturan (bawaan 7 cm). */
const Nota = forwardRef<HTMLDivElement, { data: NotaData }>(function Nota(
  { data },
  ref
) {
  const { kepala, ucapan, lebarCm } = usePengaturanStore();
  const h = hitungPesanan(data.items, data.ongkir, data.dp, data.jenis);
  // Nota lunas: kolom dp berisi uang diterima
  const kembali = h.lunas ? hitungKembali(h.total, data.dp) : 0;
  const { baris } = uraiKepala(kepala);

  return (
    <div
      ref={ref}
      className="bg-white p-3 text-black"
      style={{
        width: `${lebarCm}cm`,
        fontFamily: '"Courier New", Courier, ui-monospace, monospace',
        fontSize: "11px",
        lineHeight: 1.35,
      }}
    >
      <div className="flex justify-center">
        <img
          src={`${import.meta.env.BASE_URL}logo.png`}
          alt="eat.sago"
          style={{
            width: "55%",
            marginBottom: "-1.6%",
            filter: "drop-shadow(0 1.5px 1.5px rgba(0,0,0,0.3))",
          }}
        />
      </div>

      <div className="pb-1 text-center">
        {baris.map((b, i) =>
          b.wa ? (
            <BarisWa key={i} nomor={b.teks} />
          ) : (
            <div key={i}>{b.teks}</div>
          )
        )}
      </div>

      <Garis char="=" />
      <div className="py-0.5">
        <div className="flex">
          <span className="w-16 shrink-0">Tanggal</span>
          <span>: {tanggalNota(data.tanggal)}</span>
        </div>
        <div className="flex">
          <span className="w-16 shrink-0">Jam</span>
          <span>: {data.jam}</span>
        </div>
        <div className="flex">
          <span className="w-16 shrink-0">Cust</span>
          <span className="break-words">: {data.nama ? kapital(data.nama) : "-"}</span>
        </div>
      </div>
      <Garis char="=" />

      <div className="space-y-1 py-1">
        {data.items.map((i, idx) => (
          <div key={idx}>
            <div className="break-words">
              {kapital(i.nama)} ({kapital(i.satuan)})
            </div>
            <Baris
              kiri={`  ${i.jumlah} x @ ${formatAngka(i.harga)}`}
              kanan={formatAngka(i.harga * i.jumlah)}
            />
          </div>
        ))}
      </div>

      <Garis char="-" />
      <div className="py-0.5">
        {data.ongkir > 0 && (
          <>
            <Baris kiri="Sub Total :" kanan={formatAngka(h.subtotal)} />
            <Baris kiri="Ongkir :" kanan={formatAngka(data.ongkir)} />
          </>
        )}
        <Baris kiri="Total :" kanan={formatAngka(h.total)} tebal />
        {h.lunas ? (
          <>
            <Baris kiri="Pembayaran :" kanan={data.metode ?? "Cash"} />
            {data.dp > 0 && (
              <Baris kiri="Uang Diterima :" kanan={formatAngka(data.dp)} />
            )}
            {kembali > 0 && (
              <Baris kiri="Kembali :" kanan={formatAngka(kembali)} tebal />
            )}
            <Baris kiri="Status :" kanan="LUNAS" tebal />
          </>
        ) : (
          <>
            {data.dp > 0 && <Baris kiri="DP :" kanan={formatAngka(data.dp)} />}
            <Baris kiri="Sisa :" kanan={formatAngka(h.sisa)} tebal />
            <Baris kiri="Status :" kanan="BELUM LUNAS" tebal />
          </>
        )}
      </div>
      <Garis char="=" />

      <div className="whitespace-pre-line pt-2 text-center">{ucapan}</div>
    </div>
  );
});

export default Nota;
