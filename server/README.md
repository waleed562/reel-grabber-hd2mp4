# Instagram Downloader Server (Express + Playwright)

This is a standalone, free, SnapInsta-style scraper you can deploy to Render/Railway/VPS. It:
- Accepts an Instagram URL and extracts direct media links using Playwright
- Returns a JSON payload matching your frontend's ResolveResponse
- Streams media via a /download proxy to avoid hotlinking
- Supports Reels, Posts, Photos; attempts Carousels; basic Stories support (optional cookies)

Endpoints
- POST /resolve  Body: { "url": "https://www.instagram.com/p/POST_ID/" }
  → Response: { success, url, type, items: [{ type, url, size, contentType }], source: "playwright" }
  Note: item.url is a proxy link pointing to this server's /download endpoint.
- GET /download?url=<encoded_media_url>
  → Streams the media with Content-Disposition for download
- GET /health → { ok: true }

Quick start (Render/Railway)
1) Create a new Web Service
2) Runtime: Node 18+
3) Build Command: none (not required)
4) Start Command: node src/index.js
5) Add environment variables if needed:
   - IG_COOKIES_JSON (optional): JSON string with Instagram cookies for Stories/private (see below)

Local run
- npm i
- node src/index.js
- curl -X POST http://localhost:3000/resolve -H "content-type: application/json" -d '{"url":"https://www.instagram.com/p/POST_ID/"}'

Configure frontend
Your frontend already supports an override via localStorage. In the browser console:
localStorage.setItem("IG_RESOLVE_ENDPOINT", "https://<your-server-domain>/resolve");

Optional: Cookies for Stories / Private
If you need cookies, set IG_COOKIES_JSON (single-line stringified JSON) with an array of cookies in Playwright format, e.g.:
[
  {"name":"sessionid", "value":"<your value>", "domain":".instagram.com", "path":"/", "httpOnly":true, "secure":true }
]

Notes
- Carousels and stories change often on Instagram. This scraper uses a combination of og meta tags and JSON regex; it’s resilient but not guaranteed for every edge-case.
- MP3 extraction is not included to keep deploys simple. If you want it, deploy where ffmpeg is available and add a route to transcode using fluent-ffmpeg.
