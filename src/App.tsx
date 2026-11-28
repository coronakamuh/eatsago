import { useState } from "react";
import { Receipt, UtensilsCrossed, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const APP_NAME = "Eat.Sago";
const APP_VERSION = "v0.1";

type TabId = "pesanan" | "menu" | "pengaturan";

const tabs: { id: TabId; label: string; icon: typeof Receipt }[] = [
  { id: "pesanan", label: "Pesanan", icon: Receipt },
  { id: "menu", label: "Menu", icon: UtensilsCrossed },
  { id: "pengaturan", label: "Pengaturan", icon: Settings },
];

function PesananPage() {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Buat Pesanan</CardTitle>
          <CardDescription>
            Form pesanan, ongkir, DP, dan pratinjau nota hadir di Tahap 3 dan 4.
          </CardDescription>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Pratinjau tema</CardTitle>
          <CardDescription>Warna pink pastel, polos dan elegan.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button>Utama</Button>
          <Button variant="secondary">Sekunder</Button>
          <Button variant="outline">Garis</Button>
          <Button variant="ghost">Ghost</Button>
        </CardContent>
      </Card>
    </div>
  );
}

function MenuPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Daftar Menu</CardTitle>
        <CardDescription>
          Tambah, ubah, dan hapus nama menu beserta harga hadir di Tahap 2.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}

function PengaturanPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pengaturan</CardTitle>
        <CardDescription>
          Nama toko, logo, kontak, ucapan terima kasih, dan lebar nota (bawaan 7
          cm) hadir di Tahap 6.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}

export default function App() {
  const [tab, setTab] = useState<TabId>("pesanan");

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
        {tab === "pesanan" && <PesananPage />}
        {tab === "menu" && <MenuPage />}
        {tab === "pengaturan" && <PengaturanPage />}
      </main>

      <nav className="fixed bottom-0 left-1/2 z-10 w-full max-w-md -translate-x-1/2 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <ul className="grid grid-cols-3">
          {tabs.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => setTab(id)}
                className={cn(
                  "flex w-full flex-col items-center gap-1 py-3 text-xs transition-colors",
                  tab === id
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "rounded-full px-4 py-1 transition-colors",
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
