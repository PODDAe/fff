# Cyber XMD — WhatsApp Bot (Fresh Build)

Includes:
- Baileys connection with QR save + reconnect
- `/alive` with animated logo + uptime + mode + owner
- AI chatbot (/ai)
- Jamendo previews (/play)
- YouTube downloader (/yt)
- Mini-games (/rps, /trivia), stickers (/sticker), boomtext (/boomtext)
- Express dashboard (`/` and `/qr`)
- Railway-ready persistence: all runtime data in `./data`

## Local run
1) `cp .env.example .env` then fill keys.
2) `npm install`
3) `npm start`
4) Open `http://localhost:3000/` → scan QR shown at `/qr`.

## Railway deploy (quick)
- Push to GitHub → New Project on Railway → Deploy from Repo.
- Variables: `OPENAI_KEY`, `JAMENDO_KEY`, `BOT_OWNER_NUMBER`.
- Create a **Volume** mounted at `/app/data`.
- Open your app URL → `/qr` to scan once (session persists).
