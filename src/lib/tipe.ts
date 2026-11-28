export type JenisNota = "lunas" | "tagihan";
export type MetodeBayar = "Cash" | "Transfer";

export interface NotaItem {
  nama: string;
  harga: number;
  satuan: string;
  jumlah: number;
}

/** Isi nota yang ditampilkan (dan diunduh). */
export interface NotaData {
  nama: string;
  tanggal: string; // YYYY-MM-DD
  jam: string; // HH:MM:SS (W.I.B)
  jenis: JenisNota;
  metode: MetodeBayar | null;
  ongkir: number;
  dp: number;
  items: NotaItem[];
}

/** Nota yang sudah tersimpan di database. */
export interface NotaTersimpan extends NotaData {
  id: string;
  nomor: number;
  subtotal: number;
  total: number;
  sisa: number;
}
