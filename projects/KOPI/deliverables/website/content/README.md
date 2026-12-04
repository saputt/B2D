# Mengubah Isi Situs

Situs ini dibangun dari satu berkas: `site.json`. Setelah mengubahnya, jalankan:

```sh
node build.mjs
```

lalu unggah ulang isi folder `public/`.

> Jangan mengubah berkas di `public/` secara langsung. Berkas di sana ditimpa setiap kali
> situs dibangun.

## Aturan penting

- Isi hanya fakta yang sudah dikonfirmasi pemilik.
- Jangan menebak harga, alamat, jam buka, nomor WhatsApp, tautan Instagram, atau nama menu.
- Nilai `null` berarti data belum ada dan akan tampil sebagai “belum dikonfirmasi”.
- Setelah mengubah menu, periksa kembali halaman Menu di ponsel dan desktop.

## Menambah item menu

Cari bagian `menu.sections`, lalu kelompok yang sesuai:

| Kelompok | Isi |
| --- | --- |
| `kopi` | Kopi |
| `non-kopi` | Non-kopi |
| `makanan-utama` | Makanan utama |
| `camilan` | Camilan dan pembuka |
| `dessert` | Dessert |

Tambahkan satu objek ke array `items`:

```json
{
  "name": "Nama item",
  "description": "Deskripsi singkat, satu kalimat.",
  "price": 25000,
  "priceNote": null
}
```

- `price` diisi angka Rupiah tanpa titik dan tanpa “Rp”.
- Gunakan `priceNote` hanya untuk keterangan seperti “mulai dari” atau satuan.
- Tandai item andalan dengan `"signature": true` bila diminta pemilik.
- Hapus item dengan menghapus objeknya dari array.

Setelah semua item diisi, lengkapi juga:

- `menu.intro` — satu paragraf pengantar.
- `menu.priceNote` — keterangan harga, misalnya “Harga belum termasuk pajak.”
- `menu.lastUpdated` — tanggal pembaruan, format `YYYY-MM-DD`.

## Mengisi alamat, jam, dan kontak

Isi objek `business`:

| Field | Contoh | Catatan |
| --- | --- | --- |
| `address` | `Jl. Contoh No. 1, Bandung` | Harus sama dengan Google Business Profile |
| `area` | `Bandung` | Opsional |
| `hours` | array hari dan jam | Lihat contoh di bawah |
| `hoursLastVerified` | `2026-12-03` | Tanggal pengecekan terakhir |
| `mapsUrl` | `https://maps.app.goo.gl/...` | Tautan tempat, bukan tautan pencarian |
| `whatsapp` | `62812xxxxxxx` | Format internasional, tanpa `+` dan spasi |
| `instagramUrl` | `https://instagram.com/...` | Profil resmi |
| `takeaway` | `true` / `false` / `null` | Status bawa pulang |
| `delivery` | teks cakupan / `null` | Hanya bila dikonfirmasi |

Contoh jam buka:

```json
"hours": [
  { "day": "Senin", "open": "09:00", "close": "22:00" },
  { "day": "Selasa", "open": "09:00", "close": "22:00" }
]
```

Setelah `mapsUrl` diisi, tombol “Petunjuk Arah” otomatis menjadi tautan aktif. Setelah
`whatsapp` dan `instagramUrl` diisi, tombol kontak ikut aktif.

## Mengganti teks halaman

Judul dan deskripsi halaman ada di array `pages`. Ubah `title` dan `description` hanya setelah
teks disetujui pemilik. Judul bagian utama mengikuti struktur yang sudah disetujui; perubahan
struktur adalah perubahan lingkup, bukan sekadar suntingan teks.

## Foto

Foto belum didukung oleh build ini. Setelah foto resmi dan hak penggunaannya dikonfirmasi,
foto perlu ditambahkan ke `public/assets/` dan komponen galeri diperbarui. Jangan memakai foto
dari internet atau media sosial tanpa izin.
