import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

// CORS headers for browser access from any origin
const corsHeaders: HeadersInit = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

serve(async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const urlObj = new URL(req.url);
    let targetUrl = urlObj.searchParams.get("url");

    if (!targetUrl && req.method === "POST") {
      try {
        const body = await req.json();
        const candidate = body?.url;
        if (typeof candidate === "string") targetUrl = candidate;
      } catch {}
    }

    if (!targetUrl) {
      return new Response(
        JSON.stringify({ error: "Missing 'url'. Provide as ?url=... or JSON body { url }" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Basic validation: require http/https URL
    if (!/^https?:\/\//i.test(targetUrl)) {
      return new Response(JSON.stringify({ error: "Invalid 'url'. Must start with http(s)://" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apiKey = Deno.env.get("SCRAPER_API_KEY");
    if (!apiKey) {
      console.error("SCRAPER_API_KEY secret not set");
      return new Response(JSON.stringify({ error: "Server not configured: SCRAPER_API_KEY is missing" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const scraperUrl = new URL("https://api.scraperapi.com/");
    scraperUrl.searchParams.set("api_key", apiKey);
    scraperUrl.searchParams.set("url", targetUrl);
    scraperUrl.searchParams.set("render", "true"); // ensure JavaScript rendering

    // Fetch the page via ScraperAPI
    const scraperRes = await fetch(scraperUrl.toString(), { method: "GET" });

    if (!scraperRes.ok) {
      const bodyPreview = await scraperRes.text().catch(() => "");
      console.error("ScraperAPI error", {
        status: scraperRes.status,
        statusText: scraperRes.statusText,
        preview: bodyPreview.slice(0, 500),
      });
      return new Response(
        JSON.stringify({ error: "ScraperAPI request failed", status: scraperRes.status }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Return raw HTML to the caller
    const html = await scraperRes.text();
    return new Response(html, {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "text/html; charset=utf-8" },
    });
  } catch (err) {
    console.error("ig-resolve unhandled error", err);
    return new Response(
      JSON.stringify({ error: "Internal server error", details: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

