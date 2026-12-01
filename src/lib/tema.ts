export type Tema = "material" | "kaca";

const KUNCI = "eatsago-tema";
const WARNA: Record<Tema, string> = { material: "#fff8f8", kaca: "#fff6ea" };

export function ambilTema(): Tema {
  try {
    return localStorage.getItem(KUNCI) === "kaca" ? "kaca" : "material";
  } catch {
    return "material";
  }
}

/** Terapkan tema ke halaman dan simpan pilihannya di perangkat ini. */
export function terapkanTema(t: Tema, simpan = true) {
  document.documentElement.dataset.tema = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", WARNA[t]);
  if (!simpan) return;
  try {
    localStorage.setItem(KUNCI, t);
  } catch {
    /* abaikan */
  }
}
