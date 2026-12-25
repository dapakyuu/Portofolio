import { Component, lazy, Suspense, useCallback, useEffect, useState } from "react";
import LightView from "./light/LightView";
import Music from "./music/Music";

const KEY = "tampilan";
const saved = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; // penyimpanan diblokir: pilihan berlaku sampai halaman ditutup
  }
};

/** Berkas 3D diminta sejak awal, bersamaan dengan isi situs, kecuali pengunjung memakai tampilan ringan. */
const load = () => import("./city/CityView");
const early = saved() === "ringan" ? null : load();
early?.catch(() => {}); // kegagalannya ditangani Guard
const CityView = lazy(() => early ?? load());

/** Berkas tampilan 3D gagal diunduh atau galat: pindah ke tampilan ringan, bukan layar kosong. */
class Guard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Dua tampilan dengan isi yang sama: miniatur 3D, dan versi ringan tanpa WebGL. */
export default function App() {
  const [light, setLight] = useState(() => saved() === "ringan");
  const [opened, setOpened] = useState(!light);
  const [broken, setBroken] = useState(false);
  const [focus, setFocus] = useState(null); // project yang dituju saat pindah ke tampilan ringan

  const change = useCallback((next, id = null) => {
    try {
      localStorage.setItem(KEY, next ? "ringan" : "3d");
    } catch {
      /* penyimpanan diblokir */
    }
    setLight(next);
    setFocus(id);
    if (!next) setOpened(true);
    if (!next && !document.documentElement.classList.contains("ready")) window.splash?.open("Memuat miniatur kota");
    window.scrollTo(0, 0);
  }, []);
  const onFail = useCallback(() => setBroken(true), []);
  const flat = light || broken;

  useEffect(() => {
    document.documentElement.classList.toggle("flat", flat);
    if (flat) window.splash?.done();
  }, [flat]);
  useEffect(() => window.splash?.onLight(() => change(true)), [change]);

  return (
    <Music>
      {flat && <LightView focus={focus} onOpen3d={broken ? null : () => change(false)} />}
      {opened && !broken && (
        <Guard onFail={onFail}>
          <Suspense fallback={null}>
            <CityView active={!flat} onLight={(id) => change(true, id)} onFail={onFail} />
          </Suspense>
        </Guard>
      )}
    </Music>
  );
}
