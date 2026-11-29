import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  History,
  Receipt,
  Settings,
  UtensilsCrossed,
} from "lucide-react";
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
const APP_VERSION = "v0.9.1";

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
      <header className="shrink-0 border-b bg-background/80 px-5 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] backdrop-blur">
        <h1 className="text-xl font-semibold tracking-tight">
          {APP_NAME}{" "}
          <span className="text-sm font-normal text-muted-foreground">
            {APP_VERSION}
          </span>
        </h1>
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

      <nav className="shrink-0 border-t bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <ul className="grid grid-cols-5">
          {tabs.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => pindahTab(id)}
                className={cn(
                  "flex w-full flex-col items-center gap-1 py-2.5 text-[11px] transition-colors",
                  tab === id
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "rounded-full px-3.5 py-1 transition-colors",
                    tab === id && "bg-primary"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
