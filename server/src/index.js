import express from "express";
import cors from "cors";
import morgan from "morgan";
import { chromium } from "playwright";
import { fetch } from "undici";

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

const PORT = process.env.PORT || 3000;

let browser = null;
async function getBrowser() {
  if (browser) return browser;
  browser = await chromium.launch({ args: ["--no-sandbox", "--disable-setuid-sandbox"], headless: true });
  return browser;
}

function normalizeUrl(u) {
  if (!u) return u;
  try {
    return u
      .replace(/\\u0026/g, "&")
      .replace(/\\\//g, "/")
      .replace(/&amp;/g, "&");
  } catch {
    return u;
  }
}

function uniqueBy(arr, keyFn) {
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const key = keyFn(item);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}

function detectTypeFromUrl(url) {
  try {
    const p = new URL(url).pathname;
    if (p.includes("/reel/")) return "Reel";
    if (p.includes("/stories/")) return "Story";
    if (p.includes("/p/")) return "Post";
    return "Unknown";
  } catch {
    return "Unknown";
  }
}

async function applyOptionalCookies(context) {
  try {
    const cookiesEnv = process.env.IG_COOKIES_JSON;
    if (!cookiesEnv) return;
    const cookies = JSON.parse(cookiesEnv);
    if (Array.isArray(cookies) && cookies.length) {
      await context.addCookies(cookies);
    }
  } catch (e) {
    console.warn("Invalid IG_COOKIES_JSON, skipping cookies.", e);
  }
}

async function headInfo(url) {
  try {
    const res = await fetch(url, { method: "HEAD" });
    const type = res.headers.get("content-type");
    const len = res.headers.get("content-length");
    return { contentType: type || null, size: len ? Number(len) : null };
  } catch {
    return { contentType: null, size: null };
  }
}

async function scrapeInstagramMedia(targetUrl) {
  const browser = await getBrowser();
  const context = await browser.newContext({ locale: "en-US" });
  await applyOptionalCookies(context);
  const page = await context.newPage();

  try {
    await page.goto(targetUrl, { waitUntil: "domcontentloaded", timeout: 45_000 });
    // Give React time to inject scripts
    await page.waitForTimeout(1500);

    // 1) Try OpenGraph first (fast and stable for single media)
    const ogVideo = await page.locator('meta[property="og:video"]');
    const ogImage = await page.locator('meta[property="og:image"]');
    const videoUrl = await ogVideo.getAttribute("content").catch(() => null);
    const imageUrl = await ogImage.getAttribute("content").catch(() => null);

    const items = [];
    if (videoUrl) items.push({ type: "video", url: normalizeUrl(videoUrl) });
    if (imageUrl) items.push({ type: "image", url: normalizeUrl(imageUrl) });

    // 2) Parse page content for more candidates (e.g., carousels)
    const html = await page.content();
    const videoMatches = [...html.matchAll(/"video_url":"(https:[^"]+)"/g)].map(m => normalizeUrl(m[1]));
    const imageMatches = [...html.matchAll(/"display_url":"(https:[^"]+)"/g)].map(m => normalizeUrl(m[1]));

    for (const v of videoMatches) items.push({ type: "video", url: v });
    for (const i of imageMatches) items.push({ type: "image", url: i });

    const filtered = uniqueBy(
      items.filter(i => i.url && /^https:\/\//.test(i.url)),
      i => i.type + "::" + i.url
    ).slice(0, 10); // cap to avoid huge responses

    // Fill HEAD info and map to proxy URLs
    const results = [];
    for (const it of filtered) {
      const meta = await headInfo(it.url);
      results.push({
        type: it.type,
        url: `/download?url=${encodeURIComponent(it.url)}`,
        size: meta.size,
        contentType: meta.contentType,
      });
    }

    return {
      success: results.length > 0,
      url: targetUrl,
      type: detectTypeFromUrl(targetUrl),
      items: results,
      source: "playwright",
      cached: false,
    };
  } finally {
    await page.close().catch(() => {});
    await context.close().catch(() => {});
  }
}

app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/resolve", async (req, res) => {
  try {
    const url = req.body?.url;
    if (typeof url !== "string" || !/^https?:\/\//i.test(url)) {
      return res.status(400).json({ error: "Invalid 'url'. Must start with http(s)://" });
    }
    const data = await scrapeInstagramMedia(url);
    if (!data.success) {
      return res.status(404).json({ success: false, url, type: "Unknown", items: [], error: "No media found" });
    }
    res.json(data);
  } catch (e) {
    console.error("/resolve error", e);
    res.status(500).json({ error: "Internal error", details: e?.message || String(e) });
  }
});

app.get("/download", async (req, res) => {
  try {
    const target = req.query.url;
    if (typeof target !== "string" || !/^https?:\/\//i.test(target)) {
      return res.status(400).json({ error: "Missing or invalid 'url'" });
    }

    const upstream = await fetch(target, { method: "GET" });
    if (!upstream.ok || !upstream.body) {
      return res.status(502).json({ error: "Upstream fetch failed", status: upstream.status });
    }

    const contentType = upstream.headers.get("content-type") || "application/octet-stream";
    const filename = target.split("/").pop()?.split("?")[0] || (contentType.startsWith("image/") ? "image" : "video");
    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

    upstream.body.pipe(res);
  } catch (e) {
    console.error("/download error", e);
    res.status(500).json({ error: "Download proxy error", details: e?.message || String(e) });
  }
});

app.listen(PORT, () => {
  console.log(`IG Downloader server listening on :${PORT}`);
});
