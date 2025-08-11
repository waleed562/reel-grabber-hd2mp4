import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const FAQ: React.FC = () => {
  return (
    <section aria-labelledby="faq" className="container mx-auto">
      <h2 id="faq" className="text-2xl md:text-3xl font-semibold text-center mb-6">
        Frequently asked questions
      </h2>
      <Accordion type="single" collapsible className="mx-auto max-w-3xl">
        <AccordionItem value="privacy">
          <AccordionTrigger>Is this safe and private?</AccordionTrigger>
          <AccordionContent>
            Yes. We don’t require login and we don’t store your links. Downloads happen securely over HTTPS.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="devices">
          <AccordionTrigger>Does it work on my phone and computer?</AccordionTrigger>
          <AccordionContent>
            Absolutely. It’s a web app that works on iOS, Android, Windows, and macOS using your browser.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="legal">
          <AccordionTrigger>Is it legal to download Instagram videos?</AccordionTrigger>
          <AccordionContent>
            Only download content you own or have permission to use. Respect Instagram’s terms and applicable laws.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
};

export default FAQ;
