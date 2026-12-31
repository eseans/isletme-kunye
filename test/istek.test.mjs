import test from 'node:test'
import assert from 'node:assert/strict'
import { istekleriOku, istekleriUygula } from '../scripts/sahip_istekleri.mjs'
import { telefonTemizle } from '../topla.mjs'

const k = (id, ad = 'A') => [ad, 'X', '', '', 1, 2, 'overture', id, '', '', '', '', '', '', 1]

test('kaldir, duzelt, ekle uygulanir; baska il etkilenmez', () => {
  const istek = { kaldir: new Set(['a']), duzelt: { b: { 0: 'Yeni', 4: 9, tarih: 'x' } }, ekle: [{ ulke: 'tr', il: 'bursa', sektor: 'dovme', kayit: k('c') }] }
  const r = istekleriUygula({ klinik: [k('a'), k('b')] }, 'tr', 'bursa', istek)
  assert.deepEqual(r.klinik.map((x) => [x[7], x[0], x[4]]), [['b', 'Yeni', 9]])
  assert.equal(r.dovme.length, 1)
  assert.equal(istekleriUygula(r, 'tr', 'bursa', istek).dovme.length, 1, 'iki kez uygulamak kopya uretmez')
  assert.equal(istekleriUygula({}, 'tr', 'izmir', istek).dovme, undefined)
})

test('istek dosyalari gecerli: eklenen 15 alan, hex kimlik, TR cep numarasi yok', () => {
  const { ekle, duzelt, kaldir } = istekleriOku()
  for (const e of ekle) {
    assert.equal(e.kayit.length, 15); assert.match(e.kayit[7], /^[0-9a-f]{24,32}$/)
    if (e.ulke === 'tr') assert.equal(telefonTemizle(e.kayit[2]) || '', e.kayit[2])
  }
  for (const id of Object.keys(duzelt)) assert.ok(!kaldir.has(id), id + ' hem duzeltilen hem kaldirilan')
})
