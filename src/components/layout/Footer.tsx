import React from "react";
import { Separator } from "@/components/ui/separator";

const Footer: React.FC = () => {
  return (
    <footer className="mt-14 border-t">
      <div className="container mx-auto py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} InstaSaver. All rights reserved.
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Disclaimer: This tool is not affiliated with Instagram. Use only for lawful purposes.
            </p>
          </div>
          <nav className="flex items-center gap-6 text-sm">
            <a className="story-link" href="/privacy">Privacy Policy</a>
            <a className="story-link" href="#faq">FAQ</a>
            <a className="story-link" href="mailto:contact@example.com">Contact</a>
          </nav>
        </div>
        <Separator className="my-6" />
        <div className="text-xs text-muted-foreground">
          Built with love. Fast, free, and secure.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
