import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";

interface OpsiKonfirmasi {
  judul: string;
  isi?: string;
  ya?: string;
  batal?: string;
  bahaya?: boolean;
}

type FungsiKonfirmasi = (opsi: OpsiKonfirmasi) => Promise<boolean>;

const KonfirmasiContext = createContext<FungsiKonfirmasi>(async () => false);

/** Dialog konfirmasi bertema, pengganti window.confirm bawaan browser. */
export function KonfirmasiProvider({ children }: { children: ReactNode }) {
  const [opsi, setOpsi] = useState<OpsiKonfirmasi | null>(null);
  const penyelesai = useRef<((v: boolean) => void) | null>(null);

  const konfirmasi = useCallback<FungsiKonfirmasi>((o) => {
    return new Promise<boolean>((selesai) => {
      penyelesai.current = selesai;
      setOpsi(o);
    });
  }, []);

  function tutup(jawaban: boolean) {
    penyelesai.current?.(jawaban);
    penyelesai.current = null;
    setOpsi(null);
  }

  return (
    <KonfirmasiContext.Provider value={konfirmasi}>
      {children}
      <Sheet
        open={opsi !== null}
        onClose={() => tutup(false)}
        judul={opsi?.judul ?? ""}
        tengah
      >
        {opsi?.isi && (
          <p className="mb-4 text-sm text-muted-foreground">{opsi.isi}</p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={() => tutup(false)}>
            {opsi?.batal ?? "Batal"}
          </Button>
          <Button
            variant={opsi?.bahaya ? "destructive" : "default"}
            onClick={() => tutup(true)}
          >
            {opsi?.ya ?? "Ya"}
          </Button>
        </div>
      </Sheet>
    </KonfirmasiContext.Provider>
  );
}

export function useKonfirmasi(): FungsiKonfirmasi {
  return useContext(KonfirmasiContext);
}
