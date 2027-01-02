# Buku tamu

Worker Cloudflare kecil dengan basis data D1. Pengunjung mengirim lewat beranda, pemilik memeriksa di `/periksa`.

```bash
npm install
npm run uji    # Worker dan D1 sungguhan di laptop; Turnstile dan Telegram ditiru
```

## Memasang

1. Telegram: buka @BotFather, kirim `/newbot`, dan simpan tokennya. Kirim satu pesan ke bot itu, lalu buka `https://api.telegram.org/bot<TOKEN>/getUpdates` untuk melihat `chat.id`.
2. Cloudflare, menu Turnstile: buat widget untuk `yusraer.github.io`. Hasilnya site key (boleh terlihat umum) dan secret key.
3. Dari folder ini:

```bash
npx wrangler login                       # pakai akun erlanggaa, bukan akun masjid (trika)
npx wrangler d1 create buku-tamu        # salin database_id ke wrangler.jsonc
npx wrangler d1 execute buku-tamu --remote --file skema.sql
npx wrangler deploy
npx wrangler secret put SANDI           # sandi halaman /periksa, buat yang panjang dan acak
npx wrangler secret put TURNSTILE
npx wrangler secret put TELEGRAM_TOKEN
npx wrangler secret put TELEGRAM_CHAT
```

4. Isi alamat Worker dan site key di `KOMENTAR` dalam `src/konten/situs.ts`. Selama kosong, bagian buku tamu tidak tampil di beranda.

Di `/periksa`, nama pengguna boleh diisi apa saja; yang diperiksa hanya sandinya.
