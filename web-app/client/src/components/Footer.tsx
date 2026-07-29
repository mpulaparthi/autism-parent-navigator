import { ShieldAlert } from "lucide-react";
import { DISCLAIMER } from "@shared/schema";

function Footer() {
  return (
    <footer className="border-t border-border mt-16">
      <div className="mx-auto max-w-[var(--content-wide,1200px)] px-4 sm:px-6 py-10 space-y-4">
        <div className="flex items-start gap-2.5 text-sm text-muted-foreground max-w-[70ch]">
          <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <p data-testid="text-disclaimer">{DISCLAIMER}</p>
        </div>
        <p className="text-xs text-muted-foreground">
          Autism Parent Navigator is a free, open-source project released under the MIT license —
          not affiliated with any single organization. Data is community-maintained; contribute a
          new state or correct an entry on GitHub.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
