import { ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_URL, WHATSAPP_NUMBER } from '../data/auditData';

interface HeaderProps {
  onReset: () => void;
  showStartLink: boolean;
}

export function Header({ onReset, showStartLink }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-border-hair bg-canvas">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-5 py-3.5 sm:px-8 sm:py-4">
        <button
          type="button"
          onClick={onReset}
          className="shrink-0 whitespace-nowrap text-left font-display text-[1.0625rem] font-semibold tracking-[-0.025em] text-ink transition-opacity duration-150 hover:opacity-70 focus-visible:rounded-sm"
        >
          Shalom Uwagboe
        </button>

        <nav className="flex items-center gap-5 sm:gap-7" aria-label="Primary navigation">
          {showStartLink && (
            <button
              type="button"
              onClick={onReset}
              className="link-glide hidden shrink-0 whitespace-nowrap text-sm font-medium text-ink-secondary transition-colors duration-150 hover:text-ink sm:inline-flex"
            >
              Start over
            </button>
          )}
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="link-glide shrink-0 whitespace-nowrap text-sm font-medium text-ink-secondary transition-colors duration-150 hover:text-ink"
          >
            <span>Portfolio</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] shrink-0 items-center whitespace-nowrap border border-border-strong bg-surface px-4 py-1.5 text-sm font-medium text-ink transition-colors duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-accent hover:bg-accent hover:text-surface active:scale-[0.975]"
          >
            WhatsApp
          </a>
        </nav>
      </div>
    </header>
  );
}
