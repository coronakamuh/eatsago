import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Delete } from "lucide-react";
import { cn } from "@/lib/utils";

const PIN = "252525";
const KUNCI = "eatsago-buka";

function sudahBuka(): boolean {
  try {
    return localStorage.getItem(KUNCI) === "1";
  } catch {
    return false;
  }
}

/** Layar PIN: aplikasi baru terbuka setelah PIN benar, dan diingat di perangkat ini. */
export default function KunciPin({ children }: { children: ReactNode }) {
  const [buka, setBuka] = useState(sudahBuka);
  const [isi, setIsi] = useState("");
  const [salah, setSalah] = useState(false);

  const tekan = useCallback((d: string) => {
    setSalah(false);
    setIsi((x) => (x.length < PIN.length ? x + d : x));
  }, []);

  const hapus = useCallback(() => {
    setSalah(false);
    setIsi((x) => x.slice(0, -1));
  }, []);

  useEffect(() => {
    if (buka || isi.length < PIN.length) return;
    if (isi === PIN) {
      try {
        localStorage.setItem(KUNCI, "1");
      } catch {
        /* abaikan */
      }
      setBuka(true);
      return;
    }
    setSalah(true);
    const t = window.setTimeout(() => {
      setIsi("");
      setSalah(false);
    }, 600);
    return () => window.clearTimeout(t);
  }, [isi, buka]);

  useEffect(() => {
    if (buka) return;
    const k = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) tekan(e.key);
      else if (e.key === "Backspace") hapus();
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [buka, tekan, hapus]);

  if (buka) return <>{children}</>;

  const tombol = "kaca flex h-16 items-center justify-center rounded-2xl border font-display text-2xl font-semibold transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95";

  return (
    <div className="mx-auto flex h-[100dvh] max-w-md flex-col items-center justify-center px-8 pb-[env(safe-area-inset-bottom)]">
      <img
        src={`${import.meta.env.BASE_URL}logo.png`}
        alt="Eat.Sago"
        className="mb-8 h-14 w-auto drop-shadow-[0_2px_3px_hsl(340_45%_50%/0.35)]"
      />

      <div
        role="status"
        aria-label={`PIN, ${isi.length} dari ${PIN.length} angka${salah ? ", salah" : ""}`}
        className={cn("mb-8 flex gap-3", salah && "animate-[goyang_0.4s]")}
      >
        {Array.from({ length: PIN.length }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-3.5 w-3.5 rounded-full border-2 transition-colors",
              salah
                ? "border-destructive bg-destructive"
                : i < isi.length
                  ? "border-brand bg-brand"
                  : "border-input bg-white/50"
            )}
          />
        ))}
      </div>

      <div className="grid w-full max-w-[17rem] grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} type="button" className={tombol} onClick={() => tekan(d)}>
            {d}
          </button>
        ))}
        <span aria-hidden="true" />
        <button type="button" className={tombol} onClick={() => tekan("0")}>
          0
        </button>
        <button type="button" aria-label="Hapus angka" className={tombol} onClick={hapus}>
          <Delete className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
