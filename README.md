# whimsdy

Photobooth whimsical di browser. HTML, CSS, dan JavaScript biasa, tanpa install apa pun. Foto diproses di perangkat pengunjung dan tidak dikirim ke server.

## Mau ubah apa, buka file mana

| Mau ubah | File |
| --- | --- |
| Lukisan agate, emas, kaca | `js/core/texture.js` |
| Lighting | `js/data/lights.js` |
| Debu ajaib (hati, gelembung, dll) | `js/data/magic.js` |
| Ilustrasi (pita, jamur, macan, bulan) | `js/data/art.js` |
| Hiasan yang nempel di foto | `js/data/charms.js` |
| Susunan foto (strip, grid, dll) | `js/data/layouts.js` |
| Bentuk foto, pinggir kertas, gambar stiker | `js/data/shapes.js` |
| Motif kertas dan hiasan pinggir | `js/data/patterns.js` |
| Frame jadi, palet warna, font tulisan | `js/data/frames.js` |
| Stiker teks, warna stiker, gaya titik | `js/data/stickers.js` |
| Font | `fonts/fonts.css` |
| Warna web, tombol, tirai | `css/base.css` |
| Halaman depan | `css/home.css`, `js/home.js` |
| Halaman foto dan hias | `css/studio.css`, `js/camera.js`, `js/editor.js` |
| Tulisan di web | `index.html` |

Contoh, menambah frame macan baru di `js/data/frames.js`:

```js
["Leopard", "Taro gold", "goldleo", ["#dcc9ff", "#4b2a8c", "#a27be8"], "arch", "straight", "none", "gold", "goldstars", ["#a27be8", "#ff9ccc"]],
```

## Deploy ke GitHub Pages

1. Buat repo baru bernama `whimsdy` (Public).
2. Upload **isi** folder ini, jadi `index.html` ada di paling luar.
3. Settings > Pages > Deploy from a branch > `main` > `/ (root)` > Save.
4. Tunggu sebentar, lalu buka `https://USERNAME.github.io/whimsdy/`.

Kamera hanya jalan lewat https atau localhost. GitHub Pages sudah https.
