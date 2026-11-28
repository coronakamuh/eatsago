import { toPng } from "html-to-image";

const opsiGambar = {
  pixelRatio: 3,
  backgroundColor: "#ffffff",
  cacheBust: true,
};

/** Ubah elemen nota menjadi gambar PNG (data URL). */
export async function buatPng(node: HTMLElement): Promise<string> {
  // Render pertama sebagai pemanasan: Safari iPhone kadang belum memuat gambar logo.
  await toPng(node, opsiGambar);
  return toPng(node, opsiGambar);
}

export async function dataUrlKeBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

/** Buat PDF dengan ukuran halaman sama persis dengan nota. */
export async function buatPdf(
  node: HTMLElement,
  dataUrlPng: string
): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const MM_PER_PX = 25.4 / 96;
  const lebar = node.offsetWidth * MM_PER_PX;
  const tinggi = node.offsetHeight * MM_PER_PX;
  const pdf = new jsPDF({
    unit: "mm",
    format: [lebar, tinggi],
    orientation: tinggi >= lebar ? "portrait" : "landscape",
  });
  pdf.addImage(dataUrlPng, "PNG", 0, 0, lebar, tinggi);
  return pdf.output("blob");
}

export function namaFile(nama: string, tanggal: string): string {
  const bersih = nama
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `Nota-EatSago-${bersih || "pelanggan"}-${tanggal}`;
}

export function unduh(blob: Blob, nama: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nama;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/** Buka menu bagikan bawaan HP (simpan ke Foto, kirim WhatsApp, dll). */
export async function bagikan(
  blob: Blob,
  nama: string,
  tipe: string
): Promise<"ok" | "tidak-didukung" | "batal"> {
  const file = new File([blob], nama, { type: tipe });
  if (!navigator.canShare || !navigator.canShare({ files: [file] })) {
    return "tidak-didukung";
  }
  try {
    await navigator.share({ files: [file], title: "Nota Eat.Sago" });
    return "ok";
  } catch (e) {
    if ((e as DOMException).name === "AbortError") return "batal";
    throw e;
  }
}
