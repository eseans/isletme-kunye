// Isletme sahibinin istekleri: uretilen veriye EN SON uygulanir, boylece gece
// calisan botlar (OSM/FSQ/Overture) duzeltmeyi ezemez.
//   kaldirilan.json  id -> aciklama            (kayit hic yazilmaz)
//   duzeltilen.json  id -> {alan_indeksi: deger}
//   eklenen.json     [{ulke, il, sektor, kayit: [15 alan], tarih, neden}]
// Kayit bicimi scripts/site_disari.mjs siteKaydi ile ayni.
import { readFileSync, existsSync } from 'node:fs'

const oku = (f, yedek) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : yedek)
export const istekleriOku = () => ({
  kaldir: new Set(Object.keys(oku('kaldirilan.json', {})).filter((id) => id !== '_not')),
  duzelt: oku('duzeltilen.json', {}),
  ekle: oku('eklenen.json', []),
})

// kumeler: { sektor: [kayit, ...] } — yerinde degisir.
export function istekleriUygula(kumeler, ulke, il, { kaldir, duzelt, ekle }) {
  for (const [sektor, ks] of Object.entries(kumeler)) {
    kumeler[sektor] = ks.filter((k) => !kaldir.has(String(k[7])))
    for (const k of kumeler[sektor]) {
      for (const [i, v] of Object.entries(duzelt[k[7]] || {})) if (/^\d+$/.test(i)) k[+i] = v
    }
  }
  for (const e of ekle) {
    if (e.ulke !== ulke || e.il !== il || kaldir.has(e.kayit[7])) continue
    const ks = (kumeler[e.sektor] ||= [])
    if (!ks.some((k) => k[7] === e.kayit[7])) ks.push([...e.kayit])
  }
  return kumeler
}
