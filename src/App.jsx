import { Component, lazy, Suspense, useCallback, useEffect, useState } from "react";
import LightView from "./light/LightView";

const CityView = lazy(() => import("./city/CityView"));

const KEY = "tampilan";
const saved = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; // penyimpanan diblokir: pilihan berlaku sampai halaman ditutup
  }
};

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

  const change = useCallback((next) => {
    try {
      localStorage.setItem(KEY, next ? "ringan" : "3d");
    } catch {
      /* penyimpanan diblokir */
    }
    setLight(next);
    if (!next) setOpened(true);
    window.scrollTo(0, 0);
  }, []);
  const onFail = useCallback(() => setBroken(true), []);
  const flat = light || broken;

  useEffect(() => {
    document.documentElement.classList.toggle("flat", flat);
  }, [flat]);

  return (
    <>
      {flat && <LightView onOpen3d={broken ? null : () => change(false)} />}
      {opened && !broken && (
        <Guard onFail={onFail}>
          <Suspense fallback={!flat && <p className="loading">Menyiapkan miniatur kota</p>}>
            <CityView active={!flat} onLight={() => change(true)} onFail={onFail} />
          </Suspense>
        </Guard>
      )}
    </>
  );
}
