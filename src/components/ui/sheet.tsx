import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Panel yang muncul di atas halaman, mengikuti tema aplikasi.
 * Dari bawah (bawaan) atau di tengah layar (untuk konfirmasi).
 */
export function Sheet({
  open,
  onClose,
  judul,
  tengah,
  children,
}: {
  open: boolean;
  onClose: () => void;
  judul: string;
  tengah?: boolean;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const tekan = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", tekan);
    const lama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", tekan);
      document.body.style.overflow = lama;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-50 flex justify-center",
        tengah ? "items-center px-5" : "items-end"
      )}
      role="dialog"
      aria-modal="true"
      aria-label={judul}
    >
      <div className="absolute inset-0 bg-foreground/30 backdrop-blur-sm" onClick={onClose} />
      <div
        className={cn(
          "relative max-h-[85vh] w-full max-w-md overflow-y-auto kaca-tebal border p-5",
          tengah
            ? "rounded-2xl"
            : "rounded-t-2xl pb-[calc(env(safe-area-inset-bottom)+1.25rem)]"
        )}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold">{judul}</h2>
          <Button
            variant="ghost"
            size="icon"
            className="-mr-2 h-8 w-8"
            aria-label="Tutup"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}
