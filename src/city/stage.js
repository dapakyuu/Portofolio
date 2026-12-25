import * as THREE from "./three.js";

/** Panggung: meja kayu di depan dinding hijau kebiruan, disinari matahari lewat kisi jendela. */
const paint = (w, h, draw) => { const c = Object.assign(document.createElement("canvas"), { width: w, height: h }); draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/** Papan meja: tiga bilah per tekstur, dengan serat dan mata kayu. */
const planks = () => paint(2048, 1536, (q) => {
  const rnd = (i) => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };
  ["#6b4531", "#5d3a28", "#755039"].forEach((base, b) => {
    q.save(); q.beginPath(); q.rect(0, b * 512, 2048, 512); q.clip(); q.fillStyle = base; q.fillRect(0, b * 512, 2048, 512);
    const knots = [0, 1].map((k) => [rnd(b * 9 + k) * 1700 + 150, b * 512 + 120 + rnd(b * 5 + k + 3) * 270]);
    for (let i = 0; i < 190; i++) { const y = b * 512 + rnd(b * 300 + i) * 512, k = rnd(i + b * 77); q.strokeStyle = k > 0.8 ? "#a37453" : "#2a170d"; q.globalAlpha = 0.05 + k * 0.17; q.lineWidth = 0.8 + k * 3; q.beginPath();
      for (let x = -20; x <= 2068; x += 22) { let v = y + Math.sin(x * 0.0031 + i * 0.4) * 8; for (const [kx, ky] of knots) { const d = (x - kx) / 90, e = v - ky; v += Math.sign(e || 1) * 26 * Math.exp(-d * d) * Math.exp(-Math.abs(e) / 60); } q.lineTo(x, v); } q.stroke(); }
    for (const [x, y] of knots) for (let r = 5; r > 0; r--) { q.globalAlpha = 0.18; q.fillStyle = "#2a1408"; q.beginPath(); q.ellipse(x, y, r * 7, r * 3.4, 0, 0, 7); q.fill(); }
    q.globalAlpha = 0.75; q.fillStyle = "#1d0e06"; q.fillRect(0, b * 512, 2048, 5); q.globalAlpha = 0.25; q.fillStyle = "#a97b58"; q.fillRect(0, b * 512 + 5, 2048, 3); q.restore();
  });
});
const blinds = () => paint(1024, 1024, (q) => { q.fillStyle = "#1b1712"; q.fillRect(0, 0, 1024, 1024); q.filter = "blur(5px)"; q.fillStyle = "#fff"; for (const x of [120, 530]) for (let i = 0; i < 10; i++) q.fillRect(x, 96 + i * 84, 372, 56); });

export function createStage(renderer, scene, small) {
  const T = -3.4, wood = planks(); wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(4.4, 5.2);
  const rough = wood.clone(); rough.colorSpace = THREE.NoColorSpace;
  const table = new THREE.Mesh(new THREE.PlaneGeometry(380, 260).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.44, bumpMap: rough, bumpScale: 0.7 })); table.position.set(0, T, 0); table.receiveShadow = true;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(520, 220), new THREE.MeshStandardMaterial({ color: "#1c6168", roughness: 0.95 })), rail = new THREE.Mesh(new THREE.BoxGeometry(520, 3.2, 1), new THREE.MeshStandardMaterial({ color: "#154f55", roughness: 0.7 }));
  wall.receiveShadow = rail.receiveShadow = rail.castShadow = true; scene.add(table, wall, rail); scene.background = new THREE.Color("#123f45");
  const sun = new THREE.SpotLight("#ffd9a3", 5.4, 0, 0.56, 0.35, 0), aim = new THREE.Object3D(); sun.position.set(-62, 66, 66); aim.position.set(2, 0, -4); sun.target = aim; sun.map = blinds();
  sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 2048 : 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.06; sun.shadow.radius = 3; sun.shadow.camera.near = 40; sun.shadow.camera.far = 210;
  const fill = new THREE.HemisphereLight("#cfe6e2", "#6b4630", 0.85), lamp = new THREE.PointLight("#ffbe7d", 2600, 0, 2); lamp.position.set(38, 40, 30); scene.add(sun, aim, fill, lamp);
  const s = new THREE.Scene(), add = (x, y, z, w, h, v, c = "#ffffff") => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(v), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color("#3a6264"); add(-7, 5, 4, 4, 6, 9, "#ffe2b8"); add(5, 7, -1, 7, 3, 4.5); add(0, 3, 9, 12, 3, 2, "#fff0dc"); add(0, -5, 0, 20, 20, 0.6, "#7a4a2b");
  const gen = new THREE.PMREMGenerator(renderer); scene.environment = gen.fromScene(s, 0.03).texture; gen.dispose();
  const noon = new THREE.Color("#ffe0b4"), dusk = new THREE.Color("#ffbd86"), moon = new THREE.Color("#7fa9ff"), warm = new THREE.Color();
  return {
    T, sun, pitch: -0.1, tone: THREE.ACESFilmicToneMapping, board: ["#efe2c9", "#c7ac84"],
    update({ t, night, late, wallZ }) {
      wall.position.set(0, T + 110, wallZ); rail.position.set(0, T + 1.6, wallZ + 0.5); aim.position.z = -4 + (wallZ + 30) * 0.12;
      warm.lerpColors(noon, dusk, late); sun.color.lerpColors(warm, moon, night); sun.intensity = 8.6 - 6.4 * night; sun.position.x = -62 + Math.sin(t * 0.1) * 1.2 + late * 6; sun.position.y = 66 - late * 14;
      fill.intensity = 0.95 - 0.5 * night; lamp.intensity = 2600 - 1300 * night; scene.environmentIntensity = 0.62 - 0.32 * night;
    },
  };
}
