import { cn } from "@/lib/utils";

const pilihan = (n: number) =>
  Array.from({ length: n }, (_, i) => String(i).padStart(2, "0"));

const gaya =
  "h-10 w-full rounded-md border border-input bg-background px-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm";

/** Pilih jam dalam format 24 jam (00-23) dan menit (00-59). Nilai: "HH:MM". */
export default function JamPicker({
  id,
  value,
  onChange,
  className,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  className?: string;
}) {
  const [jam = "00", menit = "00"] = value.split(":");

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <select
        id={id}
        aria-label="Jam"
        className={gaya}
        value={jam}
        onChange={(e) => onChange(`${e.target.value}:${menit}`)}
      >
        {pilihan(24).map((j) => (
          <option key={j} value={j}>
            {j}
          </option>
        ))}
      </select>
      <span className="font-medium">:</span>
      <select
        aria-label="Menit"
        className={gaya}
        value={menit}
        onChange={(e) => onChange(`${jam}:${e.target.value}`)}
      >
        {pilihan(60).map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>
    </div>
  );
}
