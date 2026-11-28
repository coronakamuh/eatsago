import { useState } from "react";
import { Receipt, UtensilsCrossed, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import MenuPage from "@/pages/MenuPage";
import NotaPage from "@/pages/NotaPage";
import PengaturanPage from "@/pages/PengaturanPage";
import PesananPage from "@/pages/PesananPage";

const APP_NAME = "Eat.Sago";
const APP_VERSION = "v0.6";

type TabId = "pesanan" | "menu" | "pengaturan";
type HalamanId = TabId | "nota";

const tabs: { id: TabId; label: string; icon: typeof Receipt }[] = [
  { id: "pesanan", label: "Pesanan", icon: Receipt },
  { id: "menu", label: "Menu", icon: UtensilsCrossed },
  { id: "pengaturan", label: "Pengaturan", icon: Settings },
];

export default function App() {
  const [halaman, setHalaman] = useState<HalamanId>("pesanan");
  // Halaman nota dianggap bagian dari tab Pesanan
  const tabAktif: TabId = halaman === "nota" ? "pesanan" : halaman;

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col">
      <header className="sticky top-0 z-10 border-b bg-background/90 px-5 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] backdrop-blur">
        <h1 className="text-xl font-semibold tracking-tight">
          {APP_NAME}{" "}
          <span className="text-sm font-normal text-muted-foreground">
            {APP_VERSION}
          </span>
        </h1>
      </header>

      <main className="flex-1 px-5 py-5 pb-28">
        {halaman === "pesanan" && (
          <PesananPage
            onBukaMenu={() => setHalaman("menu")}
            onLihatNota={() => setHalaman("nota")}
          />
        )}
        {halaman === "nota" && (
          <NotaPage onKembali={() => setHalaman("pesanan")} />
        )}
        {halaman === "menu" && <MenuPage />}
        {halaman === "pengaturan" && <PengaturanPage />}
      </main>

      <nav className="fixed bottom-0 left-1/2 z-10 w-full max-w-md -translate-x-1/2 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <ul className="grid grid-cols-3">
          {tabs.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => setHalaman(id)}
                className={cn(
                  "flex w-full flex-col items-center gap-1 py-3 text-xs transition-colors",
                  tabAktif === id
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "rounded-full px-4 py-1 transition-colors",
                    tabAktif === id && "bg-primary"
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
