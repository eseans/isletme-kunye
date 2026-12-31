// Sahip isteklerini (kaldirilan/duzeltilen/eklenen) MEVCUT site/es ihracatina uygular:
// Overture'u bastan indirmeden acil duzeltme. Aylik overture_es.py ayni listeleri okur.
// Kullanim: node scripts/es_istek.mjs
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { istekleriOku, istekleriUygula } from './sahip_istekleri.mjs'

const KOK = 'site/es', istek = istekleriOku()
const ozet = JSON.parse(readFileSync(join(KOK, '_ozet.json'), 'utf8'))
const slug = (m) => m.normalize('NFKD').replace(/[^\x00-\x7f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
for (const il of readdirSync(KOK)) {
  if (!statSync(join(KOK, il)).isDirectory()) continue
  for (const f of readdirSync(join(KOK, il)).filter((x) => x.endsWith('.json'))) {
    const yol = join(KOK, il, f), sektor = f.slice(0, -5), d = JSON.parse(readFileSync(yol, 'utf8'))
    const once = JSON.stringify(d.kayitlar)
    const sadece = { ...istek, ekle: istek.ekle.filter((e) => e.sektor === sektor) }
    const ks = istekleriUygula({ [sektor]: d.kayitlar }, 'es', il, sadece)[sektor]
    if (JSON.stringify(ks) === once) continue
    const tam = JSON.stringify({ ...d, n: ks.length, kayitlar: ks })
    writeFileSync(yol, tam)
    const kok = join(KOK, il, sektor), parcali = existsSync(kok)
    if (parcali) {
      rmSync(kok, { recursive: true }); mkdirSync(join(kok, 'i'), { recursive: true })
      const kova = {}, mun = {}
      for (const k of ks) {
        (kova[k[7].slice(-10)[0]] ||= []).push(k)
        if (k[1] && slug(k[1])) (mun[slug(k[1])] ||= []).push(k)
      }
      for (const [h, v] of Object.entries(kova)) writeFileSync(join(kok, `k${h}.json`), JSON.stringify({ kayitlar: v }))
      for (const [m, v] of Object.entries(mun)) writeFileSync(join(kok, 'i', `${m}.json`), JSON.stringify({ kayitlar: v }))
    }
    const ilce = {}
    for (const k of ks) if (k[1]) ilce[k[1]] = (ilce[k[1]] || 0) + 1
    const o = ozet.find((x) => x.sehir === il && x.sektor === sektor)
    if (o) Object.assign(o, { n: ks.length, ilceler: Object.fromEntries(Object.entries(ilce).filter(([, n]) => n >= 3)) })
    console.log('guncellendi:', yol, d.kayitlar.length, '->', ks.length)
  }
}
writeFileSync(join(KOK, '_ozet.json'), JSON.stringify(ozet))
