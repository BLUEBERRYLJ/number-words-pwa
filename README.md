# Number Words PWA

Static offline PWA for converting digits into English words.

## Local Preview

```sh
python3 -m http.server 4173
```

Open `http://localhost:4173`.

## Deploy

Upload this folder to any HTTPS static host, such as GitHub Pages, Cloudflare Pages, Netlify, or Vercel.

After the first visit, the service worker caches the app shell so it can run offline.

## Test

```sh
node test-converter.mjs
```
