import { readLink } from "../../server/songs.js";

/**
 * Memutar lagu lewat pemutar resmi YouTube dan Spotify. Berkas keduanya baru diminta saat lagu pertama diputar.
 * Volume hanya bisa diatur di YouTube; pemutar Spotify tidak menyediakannya.
 * on: { state("play" | "pause" | "wait" | "tap"), end(), fail() }
 */
const once = {};
const script = (src, ready) => (once[src] ??= new Promise((done, fail) => {
  const s = Object.assign(document.createElement("script"), { src, async: true });
  ready(done);
  s.onerror = () => { delete once[src]; s.remove(); fail(new Error("Pemutar tidak bisa dimuat")); };
  document.head.append(s);
}));
const youtube = () => script("https://www.youtube.com/iframe_api", (done) => { window.onYouTubeIframeAPIReady = () => done(window.YT); });
const spotify = () => script("https://open.spotify.com/embed/iframe-api/v1", (done) => { window.onSpotifyIframeApiReady = done; });

function openYoutube(YT, spot, id, on, loud) {
  return new Promise((done) => {
    let timer = 0;
    const p = new YT.Player(spot, {
      host: "https://www.youtube-nocookie.com", videoId: id, width: "100%", height: "100%", playerVars: { playsinline: 1, rel: 0 },
      events: {
        onReady: () => {
          const volume = (v) => { p.setVolume(v); if (v) p.unMute(); else p.mute(); };
          volume(loud()); // sebelum diputar, supaya lagunya tidak pernah mulai dengan keras
          p.playVideo();
          const held = () => { if (p.getPlayerState() === 3) timer = setTimeout(held, 2000); else on.state("tap"); }; // 3 = masih mengunduh
          timer = setTimeout(held, 6000); // peramban menahan suara sampai videonya sendiri disentuh
          done({ from: "youtube", volume, load: (next) => p.loadVideoById(next), play: () => p.playVideo(), pause: () => p.pauseVideo(), close: () => { clearTimeout(timer); p.destroy(); } });
        },
        onStateChange: ({ data }) => { if (data === 1 || data === 0) clearTimeout(timer); if (data === 0) on.end(); else if (data === 1) on.state("play"); else if (data === 2) on.state("pause"); },
        onError: () => { clearTimeout(timer); on.fail(); },
      },
    });
  });
}
function openSpotify(api, spot, id, on) {
  return new Promise((done) => api.createController(spot, { uri: `spotify:track:${id}`, width: "100%", height: 152 }, (c) => {
    let far = 0, timer = 0, over = false;
    const hint = (ms) => { clearTimeout(timer); timer = setTimeout(() => on.state("tap"), ms); };
    const begin = () => { far = 0; over = false; c.play(); hint(6000); };
    c.addListener("ready", () => { begin(); done({ from: "spotify", load: (next) => { c.loadUri(`spotify:track:${next}`); begin(); }, play: () => c.resume(), pause: () => c.pause(), close: () => { clearTimeout(timer); c.destroy(); } }); });
    c.addListener("playback_update", ({ data: { isPaused, isBuffering, position, duration } }) => {
      if (isBuffering && !isPaused && !far) hint(12000); // masih mengunduh
      if (over || !duration) return;
      if (!isPaused && position > 0) { clearTimeout(timer); far = Math.max(far, position); on.state("play"); }
      if (isPaused && far > 0) { if (far > duration - 1500 && (position === 0 || position > duration - 1500)) { over = true; on.end(); } else on.state("pause"); }
    });
  }));
}

/** loud() mengembalikan volume pilihan pengunjung, 0 sampai 100. */
export function createPlayer(box, on, loud) {
  let now = null, turn = 0;
  /** Sinyal dari lagu yang sudah diganti diabaikan. */
  const only = (mine) => Object.fromEntries(Object.entries(on).map(([k, fn]) => [k, (...a) => mine.live && fn(...a)]));
  const shut = () => { if (now) { now.guard.live = false; now.close(); now = null; } box.replaceChildren(); };
  return {
    async open(url) {
      const { from, id } = readLink(url), mine = ++turn;
      box.dataset.from = from; on.state("wait");
      if (now?.from === from) return now.load(id);
      shut();
      const guard = { live: true }, spot = document.createElement("div");
      try {
        const api = await (from === "spotify" ? spotify() : youtube());
        if (mine !== turn) return;
        box.append(spot);
        const made = await (from === "spotify" ? openSpotify : openYoutube)(api, spot, id, only(guard), loud);
        if (mine !== turn && now) { guard.live = false; made.close(); return; }
        now = { ...made, guard };
      } catch (e) {
        console.warn(e);
        if (mine === turn) on.state("off");
      }
    },
    play: () => now?.play(), pause: () => now?.pause(), volume: (v) => now?.volume?.(v), get ready() { return !!now; }, shut,
  };
}
