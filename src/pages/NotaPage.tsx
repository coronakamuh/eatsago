import { ArrowLeft } from "lucide-react";
import Nota from "@/components/Nota";
import { Button } from "@/components/ui/button";
import { useOrderStore } from "@/store/order";

export default function NotaPage({ onKembali }: { onKembali: () => void }) {
  const adaItem = useOrderStore((s) => s.items.length > 0);

  return (
    <div className="space-y-4">
      <Button variant="outline" size="sm" onClick={onKembali}>
        <ArrowLeft className="h-4 w-4" /> Kembali ke pesanan
      </Button>

      {adaItem ? (
        <div className="overflow-x-auto rounded-lg bg-muted p-4">
          <div className="mx-auto w-fit shadow-md">
            <Nota />
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Belum ada item di pesanan. Tambahkan item dulu.
        </p>
      )}

      <p className="text-center text-xs text-muted-foreground">
        Tombol unduh PNG dan PDF hadir di versi berikutnya.
      </p>
    </div>
  );
}
