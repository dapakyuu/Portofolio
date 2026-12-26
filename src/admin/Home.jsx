import { useEffect, useMemo, useState } from "react";
import { projectColors } from "../shared/colors";
import { townArt } from "../shared/kits";
import { brief } from "../shared/text";
import { inOrder, KINDS, when } from "../shared/timeline";
import { api, asset } from "./api";
import { gaps } from "./changes";
import { MARKS } from "./Life";

const day = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short" });

/** Halaman pertama setelah masuk: apa yang belum tayang, lalu isi situs yang bisa langsung dibuka. */
export default function Home({ site, diff, letters }) {
  const colors = useMemo(() => projectColors(site.projects), [site.projects]), life = inOrder(site.timeline), todo = useMemo(() => gaps(site), [site]);
  const [last, setLast] = useState(null);
  useEffect(() => { api.history().then((h) => setLast(h[0]?.until ?? null), () => {}); }, [diff.length === 0]); // eslint-disable-line
  const mail = (letters ?? []).filter((x) => !x.dibaca);
  const fresh = () => { location.hash = "#/project"; setTimeout(() => document.getElementById("judul-baru")?.focus(), 80); };
  return (
    <>
      <section className="desk-top">
        <div>
          <h1>Halo, {site.profile.name.split(" ")[0]}</h1>
          <p>{diff.length ? `${diff.length} perubahan menunggu diterbitkan.` : last ? `Situs terakhir diperbarui ${day.format(last)}.` : "Situs menampilkan isi yang sama dengan di sini."}</p>
          <div className="acts"><button type="button" className="brick" onClick={fresh}>Tambah Project</button><a className="ghost" href="#/riwayat">Tambah Riwayat</a></div>
        </div>
        <img src={`../${townArt("kota-kecil")}`} width="760" height="528" alt="" />
      </section>

      <div className="pair">
      {mail.length > 0 && (
        <section className="block">
          <div className="block-top"><h2>Pesan Baru</h2><a href="#/pesan">Buka Semua Pesan</a></div>
          <ul className="diff">{mail.slice(0, 4).map((x) => <li key={x.id}><a href="#/pesan"><b>{x.nama}</b><span className="cut">{x.pesan}</span></a></li>)}</ul>
        </section>
      )}
      {diff.length > 0 && (
        <section className="block">
          <h2>Belum Terbit</h2>
          <ul className="diff">{diff.map((d, n) => <li key={n}><a href={d.href}><i className={d.act.toLowerCase()}>{d.act}</i><b>{d.name}</b></a></li>)}</ul>
        </section>
      )}
      {todo.length > 0 && (
        <section className="block">
          <h2>Perlu Dilengkapi</h2>
          <ul className="diff">{todo.map((d) => <li key={d.href + d.name}><a href={d.href}><b>{d.name}</b><span>{d.note}</span></a></li>)}</ul>
        </section>
      )}
      </div>

      <section className="block">
        <div className="block-top"><h2>Project</h2><a href="#/project">Atur {site.projects.length} Project</a></div>
        <ul className="shelf">
          {site.projects.map((p, n) => <li key={p.id}><a href={`#/project/${p.id}`} style={{ "--c": colors[n] }}><span className="jacket"><i className="vinyl" /><span>{p.image && <img src={asset(p.image)} alt="" loading="lazy" />}</span></span><b>{brief(p.title) || "Tanpa Judul"}</b></a></li>)}
        </ul>
      </section>
      {life.length > 0 && (
        <section className="block">
          <div className="block-top"><h2>Riwayat Hidup</h2><a href="#/riwayat">Atur Riwayat</a></div>
          <ol className="line">
            {life.map((e) => { const Mark = MARKS[e.kind]; return <li key={e.id} style={{ "--c": KINDS[e.kind].color }}><a href={`#/riwayat/${e.id}`}><i aria-hidden="true"><Mark /></i><span>{when(e) || "Belum ada tanggal"}</span><b>{e.title || "Tanpa Judul"}</b></a></li>; })}
          </ol>
        </section>
      )}
    </>
  );
}
