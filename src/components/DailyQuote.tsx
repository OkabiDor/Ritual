import { useEffect, useState } from "react";
import { type Quote, quoteForDay } from "@/lib/quotes";

/** Today's motivational line. Picked in the browser so it follows the viewer's local date. */
export function DailyQuote({ className = "" }: { className?: string }) {
  const [quote, setQuote] = useState<Quote | null>(null);
  useEffect(() => {
    const pick = () => setQuote(quoteForDay(new Date()));
    pick();
    const t = setInterval(pick, 60000); // switches over at midnight if the page stays open
    return () => clearInterval(t);
  }, []);

  return (
    <figure className={`min-h-[2.75rem] ${className}`}>
      {quote && (
        <>
          <blockquote className="text-base italic leading-snug text-foreground/80">“{quote.text}”</blockquote>
          <figcaption className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            — {quote.author}{quote.source ? `, ${quote.source}` : ""}
          </figcaption>
        </>
      )}
    </figure>
  );
}
