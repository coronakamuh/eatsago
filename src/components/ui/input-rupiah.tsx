import { Input } from "@/components/ui/input";
import { formatAngka, keAngka } from "@/lib/format";

/** Kolom harga: otomatis diberi titik ribuan saat mengetik, contoh 15.000. */
export function InputRupiah({
  id,
  value,
  onChange,
  placeholder = "0",
}: {
  id?: string;
  value: number;
  onChange: (n: number) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-sm text-foreground/60">
        Rp
      </span>
      <Input
        id={id}
        inputMode="numeric"
        className="pl-9"
        placeholder={placeholder}
        value={value === 0 ? "" : formatAngka(value)}
        onChange={(e) => onChange(keAngka(e.target.value))}
      />
    </div>
  );
}
