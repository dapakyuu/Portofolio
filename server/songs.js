/**
 * Mengambil judul dan artis dari tautan YouTube, YouTube Music, atau Spotify, tanpa kunci API.
 * Alamat yang dihubungi selalu disusun dari id yang sudah diperiksa, jadi tautan kiriman tidak bisa mengarahkan server ke tempat lain.
 */
const YT = /^[\w-]{11}$/, YT_LIST = /^(PL|OLAK5uy_|UU|FL|RDCLAK5uy_)[\w-]{10,80}$/, SP = /^[0-9A-Za-z]{22}$/, MOST = 100;

/** Mengenali tautan: { from, kind, id } dengan kind "lagu" atau "daftar", atau null. */
export function readLink(raw) {
  let u;
  try {
    u = new URL(String(raw).trim());
  } catch {
    return null;
  }
  if (!["https:", "http:"].includes(u.protocol)) return null;
  const host = u.hostname.replace(/^(www|m|music)\./, ""), path = u.pathname.split("/").filter(Boolean);
  if (host === "youtube.com" || host === "youtu.be") {
    const v = host === "youtu.be" ? path[0] : ["shorts", "embed", "live"].includes(path[0]) ? path[1] : u.searchParams.get("v"), list = u.searchParams.get("list");
    if (path[0] === "playlist" && YT_LIST.test(list ?? "")) return { from: "youtube", kind: "daftar", id: list };
    return YT.test(v ?? "") ? { from: "youtube", kind: "lagu", id: v } : null;
  }
  if (host === "open.spotify.com") {
    const at = path.findIndex((p) => ["track", "playlist", "album"].includes(p)); // boleh didahului intl-id/
    return at >= 0 && at < 2 && SP.test(path[at + 1] ?? "") ? { from: "spotify", kind: path[at] === "track" ? "lagu" : "daftar", type: path[at], id: path[at + 1] } : null;
  }
  return null;
}
export const linkOf = (from, id) => (from === "spotify" ? `https://open.spotify.com/track/${id}` : `https://www.youtube.com/watch?v=${id}`);

const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const plain = (s) => s.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, d, x, n) => (d ? String.fromCodePoint(+d) : x ? String.fromCodePoint(parseInt(x, 16)) : NAMED[n] ?? all));
/** Judul video sering berbentuk "Artis - Judul (Official Video)"; nama kanal kadang berakhiran "- Topic" atau "VEVO". */
export function tidy(title, by) {
  let t = title.replace(/\s*[([][^()[\]]*\b(official|lyrics?|lirik|audio|video|mv|m\/v|visuali[sz]er|remaster(ed)?|hd|4k)\b[^()[\]]*[)\]]/gi, "").trim() || title, a = by.replace(/\s*-\s*Topic$/, "").replace(/VEVO$/, "").trim();
  const cut = /^(.{1,80}?)\s+[-–—]\s+(.+)$/.exec(t);
  if (cut && !/ - Topic$/.test(by)) [, a, t] = cut;
  return { title: t.slice(0, 160).trim(), artist: a.slice(0, 160).trim() };
}

const fail = (message) => Object.assign(new Error(message), { known: true });
async function load(ask, url) {
  let r;
  try {
    r = await ask(url, { headers: { "accept-language": "id,en;q=0.8", "user-agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(12_000), redirect: "error" });
  } catch {
    return { status: 0, text: "" };
  }
  return { status: r.status, text: r.ok ? await r.text() : "" };
}
const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
const song = (from, id, title, artist) => ({ url: linkOf(from, id), title: String(title ?? "").slice(0, 160).trim(), artist: String(artist ?? "").slice(0, 160).trim() });

/** Semua nilai dengan kunci tertentu di dalam data bertingkat. */
function* find(o, key) {
  if (!o || typeof o !== "object") return;
  for (const [k, v] of Object.entries(o)) { if (k === key) yield v; yield* find(v, key); }
}
async function youtube(ask, { kind, id }) {
  if (kind === "lagu") {
    const { status, text } = await load(ask, `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(linkOf("youtube", id))}`), d = json(text);
    if (status === 401 || status === 403) throw fail("Pemilik video ini tidak mengizinkannya diputar di situs lain. Pilih unggahan lain dari lagu yang sama.");
    if (!d?.title) throw fail(status === 400 || status === 404 ? "Video itu tidak ditemukan atau bersifat pribadi." : "YouTube sedang tidak bisa dihubungi. Coba lagi sebentar.");
    const { title, artist } = tidy(d.title, d.author_name ?? "");
    return [song("youtube", id, title, artist)];
  }
  const page = json(/var ytInitialData = (\{.*?\});<\/script>/s.exec((await load(ask, `https://www.youtube.com/playlist?list=${id}`)).text)?.[1] ?? ""), out = new Map();
  for (const v of find(page, "lockupViewModel")) {
    const m = v.metadata?.lockupMetadataViewModel, title = m?.title?.content;
    if (!YT.test(v.contentId ?? "") || !title) continue;
    const { title: t, artist } = tidy(title, find(m.metadata, "content").next().value ?? "");
    out.set(v.contentId, song("youtube", v.contentId, t, artist));
  }
  if (!out.size) { // halaman playlist berubah bentuk: umpan resminya hanya berisi 15 lagu pertama
    const { text } = await load(ask, `https://www.youtube.com/feeds/videos.xml?playlist_id=${id}`);
    for (const [, e] of text.matchAll(/<entry>(.*?)<\/entry>/gs)) {
      const pick = (tag) => plain(new RegExp(`<${tag}>(.*?)</${tag}>`, "s").exec(e)?.[1] ?? ""), v = pick("yt:videoId"), { title, artist } = tidy(pick("title"), pick("name"));
      if (YT.test(v) && title) out.set(v, song("youtube", v, title, artist));
    }
  }
  return [...out.values()];
}
async function spotify(ask, { type, id }) {
  const { status, text } = await load(ask, `https://open.spotify.com/embed/${type}/${id}`), d = json(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s.exec(text)?.[1] ?? "")?.props?.pageProps?.state?.data?.entity;
  if (!d) throw fail(status === 404 ? "Tautan Spotify itu tidak ditemukan atau bersifat pribadi." : "Spotify sedang tidak bisa dihubungi. Coba lagi sebentar.");
  if (type === "track") return [song("spotify", id, d.title ?? d.name, (d.artists ?? []).map((a) => a.name).join(", "))];
  return (d.trackList ?? []).map((t) => [t, /^spotify:track:(\w{22})$/.exec(t.uri ?? "")?.[1]]).filter(([t, v]) => v && t.title).map(([t, v]) => song("spotify", v, t.title, String(t.subtitle ?? "").replaceAll("\u00a0", " ")));
}

/** Daftar lagu di balik sebuah tautan. Kegagalan yang bisa dijelaskan ke pengguna bertanda `known`. */
export async function songsFrom(raw, ask = fetch) {
  const link = readLink(raw);
  if (!link) throw fail("Tempel tautan lagu atau playlist dari YouTube, YouTube Music, atau Spotify.");
  const list = (await (link.from === "spotify" ? spotify : youtube)(ask, link)).slice(0, MOST);
  if (!list.length) throw fail("Tidak ada lagu yang bisa dibaca dari playlist itu. Pastikan playlist-nya publik.");
  return list;
}
