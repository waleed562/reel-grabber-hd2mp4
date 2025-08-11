import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Link2, ClipboardPaste, Download } from "lucide-react";

const steps = [
  {
    icon: Link2,
    title: "Copy link",
    desc: "From Instagram, copy the link to the Reel, Post, Story, or IGTV.",
  },
  {
    icon: ClipboardPaste,
    title: "Paste here",
    desc: "Paste the URL in the box above and we detect the format automatically.",
  },
  {
    icon: Download,
    title: "Download HD",
    desc: "Choose MP4, MP3, or image and save instantly. No login needed.",
  },
];

const HowTo: React.FC = () => {
  return (
    <section aria-labelledby="howto" className="container mx-auto">
      <h2 id="howto" className="text-2xl md:text-3xl font-semibold text-center mb-6">
        How it works
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <Card key={i} className="border bg-card">
            <CardContent className="p-6 flex items-start gap-4">
              <div className="rounded-lg bg-primary/10 text-primary p-3 shadow-glow">
                <s.icon aria-hidden className="size-6" />
              </div>
              <div>
                <h3 className="font-medium text-lg">{s.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{s.desc}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};

export default HowTo;
