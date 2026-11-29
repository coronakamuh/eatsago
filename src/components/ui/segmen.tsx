import { cn } from "@/lib/utils";

/** Pilihan satu dari beberapa (seperti tombol geser), mengikuti tema aplikasi. */
export function Segmen<T extends string>({
  nilai,
  onPilih,
  opsi,
  className,
}: {
  nilai: T;
  onPilih: (v: T) => void;
  opsi: { nilai: T; teks: string }[];
  className?: string;
}) {
  return (
    <div
      role="group"
      className={cn(
        "grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-white/40 p-1",
        className
      )}
    >
      {opsi.map((p) => (
        <button
          key={p.nilai}
          type="button"
          aria-pressed={nilai === p.nilai}
          onClick={() => onPilih(p.nilai)}
          className={cn(
            "h-9 rounded-lg text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
            nilai === p.nilai
              ? "bg-white/85 text-foreground shadow-sm ring-1 ring-primary"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {p.teks}
        </button>
      ))}
    </div>
  );
}
