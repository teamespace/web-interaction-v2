# Three.js yang terlihat nyata

Dipakai saat (a) pola memakai rung Standard/Rich dengan 3D, atau (b) tidak ada generator gambar/video dan subjeknya harus tetap realistis. Bentuk primitif polos (bola hitam, silinder merah) **hanya** untuk mengecek layout selama aset dibuat, tidak pernah diserahkan.

Realisme datang dari empat hal, urut dari dampak terbesar: **cahaya lingkungan, material, bayangan kontak, bentuk**. Semua contoh memakai Three.js 0.160.0 dari import map starter.

## 1. Renderer dan cahaya

```js
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function realRenderer(canvasParent, { dprCap = 2 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;   // film-like highlights (R02, R12)
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  canvasParent.append(renderer.domElement);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // instant studio reflections
  const key = new THREE.DirectionalLight(0xffffff, 2.2);   // one shadow caster, soft
  key.position.set(2.5, 4, 3); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.bias = -0.0004;
  scene.add(key);
  return { renderer, scene, key, dispose: () => { pmrem.dispose(); renderer.dispose(); } };
}
```

- Untuk suasana tertentu (dapur, studio gelap, luar ruang), ganti `RoomEnvironment` dengan HDRI ≤ 1k (`RGBELoader`), dimuat setelah RoomEnvironment tampil (R02).
- Satu key light yang menebar bayangan. Rim light warna brand dari belakang untuk siluet.

## 2. Material per jenis benda

| Benda | Material | Nilai awal |
| --- | --- | --- |
| Kaca (toples, botol, gelas) | `MeshPhysicalMaterial` | `transmission: 1, thickness: 0.4, roughness: 0.05, ior: 1.5, attenuationColor` = warna isi |
| Cairan di dalam kaca | `MeshPhysicalMaterial` | `transmission: 0.6, roughness: 0.1, color` isi; mesh sedikit lebih kecil dari kaca |
| Logam (kaleng, tutup, jam) | `MeshStandardMaterial` | `metalness: 1, roughness: 0.25–0.4`, label = tekstur generate |
| Plastik/kemasan | `MeshPhysicalMaterial` | `roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.2` |
| Keramik/enamel/gigi | `MeshPhysicalMaterial` | `roughness: 0.35, clearcoat: 0.8, sheen: 0.2`, `transmission: 0.05–0.15` untuk kesan tembus cahaya |
| Kain/kertas | `MeshPhysicalMaterial` | `roughness: 0.9, sheen: 1, sheenRoughness: 0.8` |
| Kayu, batu, kulit buah | `MeshStandardMaterial` + **tekstur generate** (color + roughness) | `roughness: 0.7` |

Tekstur (label, kulit buah, serat kayu) dibuat lewat rute gambar sebagai `texture`: "seamless tileable texture of <material>, flat even light, top-down, no shadows. No text…". Label kemasan: generate artwork tanpa teks, lalu tulis nama produk dengan font brand di `CanvasTexture` (teks tetap tajam dan bisa diubah).

## 3. Bayangan kontak

Benda yang melayang tanpa bayangan langsung terlihat palsu.

```js
const ground = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.ShadowMaterial({ opacity: 0.22 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -1; ground.receiveShadow = true; scene.add(ground);
object.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
```

Untuk objek yang terbang (burst, orbit), turunkan `opacity` bayangan sebanding tinggi objek dari lantai.

## 4. Bentuk yang benar

- Benda putar (toples, botol, cangkir, kaleng, vas, buah bulat): `LatheGeometry` dari profil 12–24 titik yang di-`SplineCurve` (R02 membuat dripper, mug, server dengan cara ini).
- Kotak, pouch, buku: `RoundedBoxGeometry` (addons) dengan radius kecil; pouch = box yang vertex tengahnya digembungkan.
- Plat, logo timbul: `ExtrudeGeometry` dengan `bevelEnabled`.
- Permukaan organik (kelapa, batu): `IcosahedronGeometry` detail 5–6 + noise pada posisi vertex + tekstur generate.
- Tidak ada tepi tajam sempurna di dunia nyata: selalu beri bevel/radius.

## 5. GLB dan generator 3D

Kalau ada GLB dari brand, atau MCP generator 3D terhubung (mis. Higgsfield `generate_3d` dari foto produk hasil generate), pakai GLB itu: Draco/Meshopt, ≤ 2 MB, ≤ 50k tris, tekstur WebP. Tetap pakai renderer, environment, dan bayangan di atas.

## 6. Performa dan lifecycle

- DPR dibatasi (2 desktop, 1.5 mobile), render hanya saat section terlihat (`defineSection`), `renderer.compile(scene, camera)` di balik loader untuk scene besar.
- `destroy()`: dispose geometry, material, texture, PMREM, renderer.
- Reduced-motion: render satu frame pose akhir (`renderStatic`).
- Mobile: kurangi `shadow.mapSize` ke 512, matikan `transmission` kalau FPS turun (ganti `opacity` + `envMapIntensity`).
