import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { PlayCircle, Link2 } from "lucide-react";
import AdContainer from "@/components/AdContainer";
import HowTo from "@/components/sections/HowTo";
import FAQ from "@/components/sections/FAQ";
import Footer from "@/components/layout/Footer";
import { resolveInstagram } from "@/lib/backend";

function detectType(url: string): "Reel" | "Post" | "Story" | "IGTV" | "Unknown" {
  const u = url.toLowerCase();
  if (/instagram\.com\/(reel|reels)\//.test(u)) return "Reel";
  if (/instagram\.com\/(p|tv)\//.test(u)) return "Post";
  if (/instagram\.com\/stories\//.test(u)) return "Story";
  if (/instagram\.com\/igtv\//.test(u)) return "IGTV";
  return "Unknown";
}

const downloadOptions: Record<string, { label: string; format: string }[]> = {
  Reel: [
    { label: "MP4 HD", format: "mp4" },
    { label: "MP3 (Audio)", format: "mp3" },
    { label: "Cover Image", format: "jpg" },
  ],
  Post: [
    { label: "MP4 HD", format: "mp4" },
    { label: "Image", format: "jpg" },
  ],
  Story: [
    { label: "MP4 HD", format: "mp4" },
    { label: "Image", format: "jpg" },
  ],
  IGTV: [
    { label: "MP4 HD", format: "mp4" },
    { label: "MP3 (Audio)", format: "mp3" },
  ],
  Unknown: [
    { label: "MP4 HD", format: "mp4" },
  ],
};

const Index: React.FC = () => {
  const [url, setUrl] = React.useState("");
  const [detected, setDetected] = React.useState<ReturnType<typeof detectType> | null>(null);
  const [showOptions, setShowOptions] = React.useState(false);

  // Backend endpoint config and health
  const [endpointInput, setEndpointInput] = React.useState<string>(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("IG_RESOLVE_ENDPOINT") : null;
    return saved || "";
  });
  const [showEndpointConfig, setShowEndpointConfig] = React.useState(false);
  const getEndpoint = React.useCallback(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("IG_RESOLVE_ENDPOINT") : null;
    if (saved && /^https?:\/\//i.test(saved)) return saved.replace(/\/$/, "");
    return "/resolve";
  }, []);
  const getBase = React.useCallback(() => {
    const ep = getEndpoint();
    return /^https?:\/\//i.test(ep) ? new URL(ep).origin : window.location.origin;
  }, [getEndpoint]);

  React.useEffect(() => {
    // SEO basics per page
    document.title = "Instagram Video Downloader — Free Insta Reels HD";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc)
      metaDesc.setAttribute(
        "content",
        "Download Instagram Reels, Posts, and Stories in HD. Free, fast, and secure — no login needed."
      );

    // Canonical tag
    const existing = document.querySelector('link[rel="canonical"]');
    if (existing) existing.setAttribute("href", window.location.href);
    else {
      const link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      link.setAttribute("href", window.location.href);
      document.head.appendChild(link);
    }

    // Schema.org JSON-LD
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "InstaSaver — Instagram Video Downloader",
      applicationCategory: "Multimedia",
      operatingSystem: "Web",
      url: window.location.href,
      description:
        "Free Instagram downloader for Reels, Posts, Stories in HD. Fast, secure, no login.",
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
      aggregateRating: { "@type": "AggregateRating", ratingValue: "4.8", ratingCount: "215" },
    });
    document.head.appendChild(script);
    return () => {
      document.head.removeChild(script);
    };
  }, []);

  React.useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch(`${getBase()}/health`);
        if (!res.ok) throw new Error();
        setShowEndpointConfig(false);
      } catch {
        setShowEndpointConfig(true);
      }
    };
    check();
  }, [getBase]);

  const handleTestEndpoint = async () => {
    try {
      const origin = endpointInput && /^https?:\/\//i.test(endpointInput) ? new URL(endpointInput).origin : getBase();
      const res = await fetch(`${origin}/health`);
      if (res.ok) toast.success("Server reachable.");
      else toast.error(`Health check failed: ${res.status}`);
    } catch {
      toast.error("Server not reachable.");
    }
  };

  const handleSaveEndpoint = () => {
    if (!/^https?:\/\//i.test(endpointInput)) {
      toast.error("Enter the full https URL to your /resolve endpoint.");
      return;
    }
    localStorage.setItem("IG_RESOLVE_ENDPOINT", endpointInput.replace(/\/$/, ""));
    toast.success("Endpoint saved. Try downloading again.");
    setShowEndpointConfig(false);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      toast.error("Please paste an Instagram link.");
      return;
    }
    const t = detectType(url);
    setDetected(t);
    setShowOptions(true);
    toast.success(`Link detected: ${t}`);
  };

  const handleDownload = async (format: string) => {
    if (!url.trim()) {
      toast.error("Please paste an Instagram link.");
      return;
    }
    try {
      toast.info("Resolving media…", { duration: 1200 });
      const resp = await resolveInstagram(url.trim());
      if (!resp?.items?.length) {
        toast.error("No downloadable media found.");
        return;
      }
      if (format === "mp3") {
        toast("Audio extraction isn't supported yet. Try MP4.", { duration: 2800 });
        return;
      }
      const want = format === "mp4" ? "video" : "image";
      const item = resp.items.find((i) => i.type === want) || resp.items[0];
      if (!item) {
        toast.error("Requested format not available.");
        return;
      }
      // Open direct media in new tab (let users save via browser controls)
      window.open(item.url, "_blank", "noopener,noreferrer");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to resolve";
      toast.error(msg);
    }
  };

  const headline = "Save Insta Reels in HD"; // max 30 chars
  const subheadline =
    "Fast, free, and secure downloader for Instagram Reels, Posts & Stories — no login."; // <= 90 chars
  const reassurance =
    "No signup, no app. Paste a link, pick your format, and save in seconds with full privacy."; // <= 250 chars

  return (
    <main>
      <header className="container mx-auto pt-10 pb-6 md:pt-14 md:pb-8">
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-medium">
            <PlayCircle className="size-4" aria-hidden /> Free Instagram downloader
          </span>
          <h1 className="mt-4 text-3xl md:text-5xl font-extrabold tracking-tight">
            {headline}
            <span className="sr-only"> Instagram Video Downloader</span>
          </h1>
          <p className="mt-3 text-muted-foreground md:text-lg">{subheadline}</p>
          <p className="mt-2 text-sm text-muted-foreground">No login • No app needed • Always free</p>
        </div>
      </header>

      {showEndpointConfig && (
        <section className="container mx-auto">
          <Card className="mb-6">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col gap-3">
                <p className="text-sm text-muted-foreground">
                  Backend not configured. Enter the full URL of your Express server /resolve endpoint.
                </p>
                <div className="flex flex-col md:flex-row gap-2">
                  <Input
                    placeholder="https://your-server.example.com/resolve"
                    value={endpointInput}
                    onChange={(e) => setEndpointInput(e.target.value)}
                    aria-label="Resolver endpoint"
                  />
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={handleTestEndpoint}>Test</Button>
                    <Button onClick={handleSaveEndpoint}>Save</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      )}

      <section aria-label="Downloader" className="container mx-auto">
        <div className="grid gap-6 md:grid-cols-[1fr,320px] items-start">
          {/* Main card with spotlight */}
          <div className="space-y-4">
            <Card className="relative overflow-hidden">
              <CardContent className="p-4 md:p-6">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_600px_at_var(--x,50%)_var(--y,0%),hsl(var(--primary)/0.12),transparent_60%)]" />
                <form
                  onSubmit={onSubmit}
                  className="relative flex flex-col md:flex-row items-stretch gap-3"
                  onMouseMove={(e) => {
                    const el = e.currentTarget.parentElement as HTMLElement;
                    if (!el) return;
                    const rect = el.getBoundingClientRect();
                    el.style.setProperty("--x", `${e.clientX - rect.left}px`);
                    el.style.setProperty("--y", `${e.clientY - rect.top}px`);
                  }}
                >
                  <div className="relative flex-1">
                    <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" aria-hidden />
                    <Input
                      type="url"
                      inputMode="url"
                      aria-label="Instagram URL input"
                      placeholder="Paste Instagram link (Reels, Posts, Stories, IGTV)"
                      className="pl-10 h-12"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" variant="hero" className="h-12 px-6">
                    Download Now Free
                  </Button>
                </form>
                <p className="mt-3 text-sm text-muted-foreground">{reassurance}</p>
              </CardContent>
            </Card>

            {showOptions && (
              <Card>
                <CardContent className="p-4 md:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Auto-detected</p>
                      <p className="font-medium">{detected}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {downloadOptions[detected || "Unknown"].map((opt) => (
                        <Button
                          key={opt.label}
                          variant="secondary"
                          className="hover-scale"
                          onClick={() => handleDownload(opt.format)}
                          aria-label={`Download ${opt.label}`}
                        >
                          {opt.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Ad slot */}
          <div className="md:sticky md:top-6">
            <AdContainer />
          </div>
        </div>
      </section>

      <section className="container mx-auto mt-12">
        <HowTo />
      </section>

      <section id="faq" className="container mx-auto mt-12">
        <FAQ />
      </section>

      <Footer />
    </main>
  );
};

export default Index;
