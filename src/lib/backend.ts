// Supabase client no longer used here; requests go directly to IG resolver server.

export type MediaItem = {
  type: "video" | "image";
  url: string;
  size: number | null;
  contentType: string | null;
};

export type ResolveResponse = {
  success: boolean;
  url: string;
  type: string;
  items: MediaItem[];
  source?: string;
  cached?: boolean;
};

function getEndpoint(): string {
  // Prefer user-provided absolute URL via localStorage; else use relative path for proxied same-origin server.
  const saved = typeof window !== "undefined" ? localStorage.getItem("IG_RESOLVE_ENDPOINT") : null;
  if (saved && /^https?:\/\//i.test(saved)) return saved.replace(/\/$/, "");
  return "/resolve";
}

export async function resolveInstagram(url: string): Promise<ResolveResponse> {
  const endpoint = getEndpoint();

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ url }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }

  const data = (await res.json()) as ResolveResponse;

  // Normalize download URLs to absolute backend URLs when the server returns relative paths like "/download?..."
  try {
    const base = /^https?:\/\//i.test(endpoint)
      ? new URL(endpoint).origin
      : (typeof window !== "undefined" ? window.location.origin : "");

    if (Array.isArray(data.items)) {
      data.items = data.items.map((it) => ({
        ...it,
        url: it.url.startsWith("/") ? `${base}${it.url}` : it.url,
      }));
    }
  } catch {
    // ignore normalization errors, return original data
  }

  return data;
}

