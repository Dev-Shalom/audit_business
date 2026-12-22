import {
  ArrowRight,
  Building2,
  GraduationCap,
  Hotel,
  Pill,
  Stethoscope,
  Truck,
} from 'lucide-react';
import { BUSINESS_TYPES, PORTFOLIO_DISPLAY, PORTFOLIO_URL } from '../data/auditData';
import type { BusinessTypeId } from '../types/audit';

interface StartScreenProps {
  onSelectBusiness: (id: BusinessTypeId) => void;
}

function getBusinessIcon(id: BusinessTypeId) {
  switch (id) {
    case 'school':
      return GraduationCap;
    case 'clinic':
      return Stethoscope;
    case 'hotel':
      return Hotel;
    case 'pharmacy':
      return Pill;
    case 'logistics':
      return Truck;
    case 'other':
      return Building2;
  }
}

export function StartScreen({ onSelectBusiness }: StartScreenProps) {
  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-16 lg:py-20">
      <div className="grid grid-cols-1 gap-9 lg:grid-cols-12 lg:items-start lg:gap-14">
        {/* Editorial intro */}
        <section className="lg:col-span-5">
          <p
            className="small-caps animate-rise text-xs font-medium text-ink-muted"
            style={{ animationDelay: '0ms' }}
          >
            Free operations audit · Nigeria
          </p>

          <h1
            className="mt-3.5 animate-rise font-display text-[2.1rem] font-semibold leading-[1.06] tracking-[-0.032em] text-ink [text-wrap:balance] sm:mt-4 sm:text-[2.7rem] lg:text-[3rem]"
            style={{ animationDelay: '45ms' }}
          >
            Find where daily records, money, and orders quietly leak.
          </h1>

          <p
            className="mt-4 max-w-[44ch] animate-rise text-[15px] leading-[1.68] text-ink-secondary sm:mt-5 sm:text-[15.5px]"
            style={{ animationDelay: '90ms' }}
          >
            Eight practical questions built for Nigerian schools and businesses.
            Get an honest score out of 100 and see what a custom system fixes first.
          </p>

          <div
            className="mt-5 flex animate-rise flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-ink-muted sm:text-sm"
            style={{ animationDelay: '130ms' }}
          >
            <span className="whitespace-nowrap">About 2 minutes</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">No email needed</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">Instant result</span>
          </div>

          <div
            className="mt-10 hidden animate-rise border-t border-border-hair pt-7 lg:block"
            style={{ animationDelay: '180ms' }}
          >
            <p className="small-caps text-xs font-medium text-ink-muted">
              About the builder
            </p>
            <p className="mt-2.5 text-sm leading-[1.68] text-ink-secondary">
              Created by Shalom Uwagboe, a full-stack developer based in Benin City.
              Built a paid 14-module school management system for a Nigerian school.
            </p>
            <a
              href={PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="link-glide mt-3 text-sm font-medium text-accent transition-opacity duration-150 hover:opacity-80"
            >
              <span>{PORTFOLIO_DISPLAY}</span>
            </a>
          </div>
        </section>

        {/* Business selector ledger */}
        <section className="lg:col-span-7" aria-labelledby="pick-business-heading">
          <div
            className="flex animate-rise items-baseline justify-between gap-4 pb-3"
            style={{ animationDelay: '80ms' }}
          >
            <h2
              id="pick-business-heading"
              className="small-caps text-xs font-medium text-ink-muted"
            >
              Choose what you run to start
            </h2>
            <span className="text-xs text-ink-muted tabular-nums">8 questions</span>
          </div>

          <div className="divide-y divide-border-hair border border-border-strong bg-surface">
            {BUSINESS_TYPES.map((type, index) => {
              const Icon = getBusinessIcon(type.id);
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => onSelectBusiness(type.id)}
                  className="group animate-row-in flex min-h-[76px] w-full items-center gap-4 px-5 py-4 text-left transition-colors duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-accent-soft/55 active:scale-[0.994] sm:px-6"
                  style={{ animationDelay: `${110 + index * 38}ms` }}
                >
                  <span className="hidden w-5 shrink-0 text-xs font-medium text-ink-muted tabular-nums transition-colors duration-200 group-hover:text-accent sm:inline-block">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-border-hair bg-surface-subtle text-accent transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:border-accent group-hover:bg-accent group-hover:text-surface">
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[1.125rem] font-semibold leading-snug tracking-[-0.015em] text-ink">
                      {type.label}
                    </span>
                    <span className="mt-0.5 block text-sm leading-snug text-ink-secondary">
                      {type.description}
                    </span>
                  </span>

                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-ink-muted transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:text-accent"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Plain pricing ledger */}
          <div
            className="mt-7 grid animate-rise grid-cols-1 gap-4 border-t border-border-hair pt-6 sm:grid-cols-2 sm:gap-8"
            style={{ animationDelay: '340ms' }}
          >
            <div>
              <p className="small-caps text-xs font-medium text-ink-muted">
                Guide pricing · Schools
              </p>
              <p className="mt-1 font-display text-[1.2rem] font-semibold tracking-[-0.02em] text-ink tabular-nums">
                From NGN 800,000
              </p>
            </div>
            <div>
              <p className="small-caps text-xs font-medium text-ink-muted">
                Guide pricing · Small businesses
              </p>
              <p className="mt-1 font-display text-[1.2rem] font-semibold tracking-[-0.02em] text-ink tabular-nums">
                NGN 450,000 to 800,000
              </p>
            </div>
          </div>
          <p
            className="mt-3 animate-rise text-xs leading-relaxed text-ink-muted"
            style={{ animationDelay: '370ms' }}
          >
            Final pricing follows agreed scope. No pressure, and no email required to view your result.
          </p>

          {/* Builder note below selector on mobile */}
          <div
            className="mt-8 animate-rise border-t border-border-hair pt-6 lg:hidden"
            style={{ animationDelay: '390ms' }}
          >
            <p className="small-caps text-xs font-medium text-ink-muted">
              About the builder
            </p>
            <p className="mt-2 text-sm leading-[1.68] text-ink-secondary">
              Created by Shalom Uwagboe, a full-stack developer based in Benin City.
              Built a paid 14-module school management system for a Nigerian school.
            </p>
            <a
              href={PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="link-glide mt-2.5 text-sm font-medium text-accent transition-opacity duration-150 hover:opacity-80"
            >
              <span>{PORTFOLIO_DISPLAY}</span>
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
