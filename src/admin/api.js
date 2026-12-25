/** Memanggil API CMS. Kegagalan dilempar sebagai Error dengan pesan yang siap ditampilkan. */
async function call(method, url, body) {
  let res;
  try {
    const raw = body instanceof Blob;
    res = await fetch(`../api/${url}`, { method, body: body === undefined || raw ? body : JSON.stringify(body), headers: { "X-CMS": "1" } });
  } catch {
    throw Object.assign(new Error("Server CMS tidak bisa dihubungi. Periksa koneksi, lalu coba lagi."), { status: 0 });
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw Object.assign(new Error(data?.message ?? "Server CMS tidak menjawab dengan benar. Coba lagi sebentar."), { status: res.status, errors: data?.errors });
  return data;
}

export const api = {
  session: () => call("GET", "sesi"),
  signIn: (sandi) => call("POST", "masuk", { sandi }),
  signOut: () => call("POST", "keluar", {}),
  read: () => call("GET", "konten"),
  publish: (rev, content) => call("PUT", "konten", { rev, content }),
  history: () => call("GET", "riwayat"),
  version: (id) => call("GET", `versi?id=${id}`),
  letters: () => call("GET", "pesan"),
  mark: (id, dibaca) => call("PUT", "pesan", { id, dibaca }),
  discard: (id) => call("DELETE", `pesan?id=${id}`),
  songs: (link) => call("GET", `lagu?url=${encodeURIComponent(link)}`),
  upload: (blob, name, kind) => call("POST", `berkas?jenis=${kind}&nama=${encodeURIComponent(name)}`, blob),
};
/** Alamat berkas di konten dihitung dari halaman utama, sedangkan admin berada satu folder di dalamnya. */
export const asset = (path) => (path ? `../${path}` : undefined);

const WIDE = 1200;
/** Gambar dikecilkan dan diubah ke WebP di browser, supaya halaman utama tetap ringan. */
export async function shrink(file) {
  const im = await createImageBitmap(file).catch(() => null);
  if (!im) throw new Error("Berkas ini tidak bisa dibuka sebagai gambar. Pakai JPG, PNG, atau WebP.");
  if (im.width <= WIDE && file.type === "image/webp") return file;
  const k = Math.min(1, WIDE / im.width), canvas = Object.assign(document.createElement("canvas"), { width: Math.round(im.width * k), height: Math.round(im.height * k) });
  const q = canvas.getContext("2d");
  q.imageSmoothingQuality = "high";
  q.drawImage(im, 0, 0, canvas.width, canvas.height);
  im.close();
  return new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error("Gambar gagal diolah. Coba gambar lain."))), "image/webp", 0.86));
}
