import { forwardRef, useEffect, useState } from "react";
import { formatAngka, jamWib, tanggalNota } from "@/lib/format";
import { hitungPesanan, useOrderStore } from "@/store/order";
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

/** Nota gaya struk kasir. Lebar mengikuti pengaturan (bawaan 7 cm). */
const Nota = forwardRef<HTMLDivElement>(function Nota(_props, ref) {
  const o = useOrderStore();
  const { kepala, ucapan, lebarCm } = usePengaturanStore();
  const h = hitungPesanan(o.items, o.ongkir, o.dp, o.jenis);

  // Jam berjalan otomatis tiap detik (W.I.B) selama nota ditampilkan
  const [jam, setJam] = useState(jamWib);
  useEffect(() => {
    const t = setInterval(() => setJam(jamWib()), 1000);
    return () => clearInterval(t);
  }, []);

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
      <div className="flex justify-center pb-2">
        <img
          src={`${import.meta.env.BASE_URL}logo.png`}
          alt="eat.sago"
          style={{ width: "55%" }}
        />
      </div>

      <div className="whitespace-pre-line pb-1 text-center">{kepala}</div>

      <Garis char="=" />
      <div className="py-0.5">
        <div className="flex">
          <span className="w-16 shrink-0">Tanggal</span>
          <span>: {tanggalNota(o.tanggal)}</span>
        </div>
        <div className="flex">
          <span className="w-16 shrink-0">Jam</span>
          <span>: {jam} W.I.B</span>
        </div>
        <div className="flex">
          <span className="w-16 shrink-0">Nama</span>
          <span className="break-words">: {o.nama || "-"}</span>
        </div>
      </div>
      <Garis char="=" />

      <div className="space-y-1 py-1">
        {o.items.map((i) => (
          <div key={i.menuId}>
            <div className="break-words">
              {i.nama} ({i.satuan})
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
        <Baris kiri="Sub Total :" kanan={formatAngka(h.subtotal)} />
        {o.ongkir > 0 && <Baris kiri="Ongkir :" kanan={formatAngka(o.ongkir)} />}
        <Baris kiri="Total :" kanan={formatAngka(h.total)} tebal />
        {h.lunas ? (
          <>
            <Baris kiri="Pembayaran :" kanan={o.metode} />
            <Baris kiri="Sisa Bayar :" kanan={formatAngka(0)} />
            <Baris kiri="Status :" kanan="LUNAS" tebal />
          </>
        ) : (
          <>
            {o.dp > 0 && <Baris kiri="DP :" kanan={formatAngka(o.dp)} />}
            <Baris kiri="Sisa Tagihan :" kanan={formatAngka(h.sisa)} tebal />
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
