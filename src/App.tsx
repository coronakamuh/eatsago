import { Fragment, useEffect, useRef, useState } from "react";
import {
  BarChart3,
  History,
  Receipt,
  Settings,
  UtensilsCrossed,
} from "lucide-react";
import IkonWhatsApp from "@/components/IkonWhatsApp";
import { uraiKepala } from "@/lib/kepala";
import { cn } from "@/lib/utils";
import type { NotaTersimpan } from "@/lib/tipe";
import MenuPage from "@/pages/MenuPage";
import NotaPage from "@/pages/NotaPage";
import PengaturanPage from "@/pages/PengaturanPage";
import PesananPage from "@/pages/PesananPage";
import RekapPage from "@/pages/RekapPage";
import RiwayatPage from "@/pages/RiwayatPage";
import { useMenuStore } from "@/store/menu";
import { useOrderStore } from "@/store/order";
import { usePengaturanStore } from "@/store/pengaturan";

const APP_NAME = "Eat.Sago";

type TabId = "pesanan" | "riwayat" | "rekap" | "menu" | "pengaturan";

const tabs: { id: TabId; label: string; icon: typeof Receipt }[] = [
  { id: "pesanan", label: "Pesanan", icon: Receipt },
  { id: "riwayat", label: "Riwayat", icon: History },
  { id: "rekap", label: "Rekap", icon: BarChart3 },
  { id: "menu", label: "Menu", icon: UtensilsCrossed },
  { id: "pengaturan", label: "Pengaturan", icon: Settings },
];

export default function App() {
  const [tab, setTab] = useState<TabId>("pesanan");
  // Nota yang sedang dibuka (baru disimpan, atau dipilih dari Riwayat)
  const [nota, setNota] = useState<NotaTersimpan | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  const muatMenu = useMenuStore((s) => s.muat);
  const muatPengaturan = usePengaturanStore((s) => s.muat);
  // Sub judul header sama dengan kepala nota
  const kepalaTersimpan = usePengaturanStore((s) => s.kepala);
  const pratinjau = usePengaturanStore((s) => s.pratinjauKepala);
  const kepala = pratinjau ?? kepalaTersimpan;
  const kepalaBaris = uraiKepala(kepala).baris;

  useEffect(() => {
    void muatMenu();
    void muatPengaturan();
  }, [muatMenu, muatPengaturan]);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [tab, nota]);

  function pindahTab(id: TabId) {
    setNota(null);
    setTab(id);
  }

  function bukaNota(n: NotaTersimpan, dari: TabId) {
    setTab(dari);
    setNota(n);
  }

  function editNota(n: NotaTersimpan) {
    useOrderStore.getState().muatNota(n, useMenuStore.getState().items);
    setNota(null);
    setTab("pesanan");
  }

  return (
    <div className="mx-auto flex h-[100dvh] max-w-md flex-col">
      <header className="kaca relative z-10 shrink-0 shadow-[0_10px_22px_-8px_rgb(50_80_60/0.4)] rounded-b-3xl border-x-0 border-t-0 px-5 pb-2.5 pt-[calc(env(safe-area-inset-top)+0.75rem)] text-center">
        <h1 className="m-0">
          <img
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt={APP_NAME}
            className="mx-auto h-8 w-auto drop-shadow-[0_2px_3px_hsl(340_45%_50%/0.35)]"
          />
        </h1>
        <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
          {kepalaBaris.map((b, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              <span className="whitespace-nowrap">
                {b.wa && <IkonWhatsApp className="mr-1 inline h-3 w-3 align-[-2px]" />}
                {b.teks}
                {i < kepalaBaris.length - 1 && (
                  <span aria-hidden="true" className="ml-1.5 mr-0.5">
                    •
                  </span>
                )}
              </span>
            </Fragment>
          ))}
        </p>
      </header>

      <main ref={mainRef} className="flex-1 overflow-y-auto overscroll-contain">
        {nota ? (
          <div className="px-5 py-5">
            <NotaPage
              key={nota.id}
              nota={nota}
              labelKembali={tab === "riwayat" ? "Riwayat" : "Selesai"}
              onKembali={() => setNota(null)}
              onEdit={editNota}
              onHapus={() => setNota(null)}
            />
          </div>
        ) : tab === "pesanan" ? (
          <PesananPage
            onBukaMenu={() => pindahTab("menu")}
            onTersimpan={(n) => bukaNota(n, "pesanan")}
          />
        ) : (
          <div className="px-5 py-5">
            {tab === "riwayat" && (
              <RiwayatPage onBuka={(n) => bukaNota(n, "riwayat")} />
            )}
            {tab === "rekap" && <RekapPage />}
            {tab === "menu" && <MenuPage />}
            {tab === "pengaturan" && <PengaturanPage />}
          </div>
        )}
      </main>

      <nav
        aria-label="Menu utama"
        className="relative z-10 shrink-0 px-3 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] pt-1"
      >
        <ul className="nav-bar grid grid-cols-5 kaca rounded-3xl border p-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => pindahTab(id)}
                aria-current={tab === id ? "page" : undefined}
                className={cn(
                  "flex w-full flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  tab === id
                    ? "bg-primary font-semibold text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
