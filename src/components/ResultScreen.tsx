import { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  RotateCcw,
} from 'lucide-react';
import {
  PORTFOLIO_DISPLAY,
  PORTFOLIO_URL,
  WHATSAPP_DISPLAY,
} from '../data/auditData';
import type { AreaStatus, AuditResult } from '../types/audit';

interface ResultScreenProps {
  result: AuditResult;
  onRestart: () => void;
  onReviewAnswers: () => void;
  onWhatsappClick?: () => void;
}

function useAnimatedScore(target: number): number {
  const [value, setValue] = useState<number>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return target;
    }
    return 0;
  });

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setValue(target);
      return;
    }

    if (target === 0) {
      setValue(0);
      return;
    }

    let frameId = 0;
    const duration = 760;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Ease out expo feel matching our CSS curves
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setValue(Math.round(target * eased));

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  return value;
}

function getBandColors(tone: AuditResult['bandTone']) {
  if (tone === 'risk') {
    return {
      surface: 'bg-risk-soft',
      border: 'border-risk-border',
      text: 'text-risk',
      stroke: 'var(--color-risk)',
      Icon: AlertCircle,
    };
  }
  if (tone === 'warn') {
    return {
      surface: 'bg-warn-soft',
      border: 'border-warn-border',
      text: 'text-warn',
      stroke: 'var(--color-warn)',
      Icon: AlertTriangle,
    };
  }
  return {
    surface: 'bg-accent-soft',
    border: 'border-accent-border',
    text: 'text-accent',
    stroke: 'var(--color-accent)',
    Icon: CheckCircle2,
  };
}

function getStatusTextClass(status: AreaStatus): string {
  if (status === 'Needs work') return 'text-risk';
  if (status === 'Partly set') return 'text-warn';
  return 'text-accent';
}

function getStatusBarColor(status: AreaStatus): string {
  if (status === 'Needs work') return 'bg-risk';
  if (status === 'Partly set') return 'bg-warn';
  return 'bg-accent';
}

function ScoreRing({ score, stroke }: { score: number; stroke: string }) {
  const size = 96;
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="-rotate-90 shrink-0"
      aria-hidden="true"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--color-border-hair)"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="butt"
      />
    </svg>
  );
}

export function ResultScreen({
  result,
  onRestart,
  onReviewAnswers,
  onWhatsappClick,
}: ResultScreenProps) {
  const animatedScore = useAnimatedScore(result.score);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const bandVisual = getBandColors(result.bandTone);
  const BandIcon = bandVisual.Icon;

  function fallbackCopy(text: string): boolean {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  async function handleCopy() {
    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(result.copySummary);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      copied = fallbackCopy(result.copySummary);
    }

    setCopyState(copied ? 'copied' : 'error');
    window.setTimeout(() => setCopyState('idle'), 2600);
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      {/* Summary Header */}
      <section className="animate-panel-in grid grid-cols-1 gap-8 border-b border-border-strong pb-10 lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="lg:col-span-7">
          <p className="small-caps text-xs font-medium text-ink-muted">
            Audit result · {result.businessType.label}
          </p>

          <div className="mt-5 flex items-center gap-6">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <ScoreRing score={animatedScore} stroke={bandVisual.stroke} />
              <span
                className="absolute font-display text-[1.95rem] font-semibold leading-none tracking-[-0.04em] text-ink tabular-nums"
                data-testid="audit-score"
                aria-label={`Score ${result.score} out of 100`}
              >
                {animatedScore}
              </span>
            </div>

            <div>
              <p className="text-xs font-medium text-ink-muted tabular-nums">
                Score out of 100
              </p>
              <div
                className={`mt-2 inline-flex items-center gap-2 border px-3 py-1.5 text-sm font-medium ${bandVisual.surface} ${bandVisual.border} ${bandVisual.text}`}
                data-testid="audit-band"
              >
                <BandIcon className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                <span>{result.band}</span>
              </div>
            </div>
          </div>

          <p className="mt-5 max-w-[54ch] text-[15px] leading-[1.68] text-ink-secondary">
            {result.bandSummary}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          <a
            href={result.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="result-whatsapp-cta"
            onClick={() => onWhatsappClick?.()}
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 bg-accent px-5 py-3 text-sm font-medium text-surface transition-colors duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-accent-hover active:scale-[0.985]"
          >
            <MessageCircle className="h-[18px] w-[18px] shrink-0" strokeWidth={1.85} aria-hidden="true" />
            <span>Send result on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-border-strong bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-ink hover:bg-surface-subtle active:scale-[0.985]"
          >
            {copyState === 'copied' ? (
              <span className="animate-morph-in inline-flex items-center gap-2 text-accent">
                <Check className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
                <span>Result copied</span>
              </span>
            ) : copyState === 'error' ? (
              <span className="animate-morph-in">Could not copy automatically</span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <Copy className="h-4 w-4 text-ink-muted" strokeWidth={1.75} aria-hidden="true" />
                <span>Copy result summary</span>
              </span>
            )}
          </button>

          <p className="text-center text-xs leading-relaxed text-ink-muted">
            {result.noMajorLeaks
              ? `Opens WhatsApp to ${WHATSAPP_DISPLAY} with your business type, score, and summary prefilled.`
              : `Opens WhatsApp to ${WHATSAPP_DISPLAY} with your business type, score, and top leak prefilled.`}
          </p>
        </div>
      </section>

      {/* Weak Areas or Clean Result */}
      <section className="mt-10 border-b border-border-hair pb-10" aria-labelledby="findings-heading">
        {result.noMajorLeaks ? (
          <div
            className="animate-rise border border-accent-border bg-accent-soft px-6 py-7 sm:px-8"
            style={{ animationDelay: '100ms' }}
            data-testid="no-leaks-panel"
          >
            <div className="flex items-start gap-3.5">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                strokeWidth={1.85}
                aria-hidden="true"
              />
              <div>
                <h2
                  id="findings-heading"
                  className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink"
                >
                  No major leaks found
                </h2>
                <p className="mt-2 max-w-[60ch] text-[15px] leading-[1.68] text-ink-secondary">
                  Based on your answers, all eight operational areas are already structured, tracked, and backed up. I will not invent problems you do not have. If you ever want to connect a new branch or automate reporting further, feel free to send a note.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div
              className="animate-rise flex flex-wrap items-baseline justify-between gap-2"
              style={{ animationDelay: '80ms' }}
            >
              <h2
                id="findings-heading"
                className="font-display text-[1.65rem] font-semibold tracking-[-0.022em] text-ink"
              >
                {result.weakAreas.length === 1
                  ? 'Top weak area'
                  : `Top ${result.weakAreas.length} weak areas`}
              </h2>
              <span className="text-xs text-ink-muted">
                Shown in order of priority from your answers
              </span>
            </div>

            <div className="mt-6 divide-y divide-border-hair border border-border-strong bg-surface">
              {result.weakAreas.map((area, index) => (
                <article
                  key={area.key}
                  className="animate-row-in px-5 py-6 sm:px-7"
                  style={{ animationDelay: `${130 + index * 70}ms` }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="small-caps text-xs font-medium text-ink-muted">
                      {String(index + 1).padStart(2, '0')} · {area.topicLabel}
                    </p>
                    <span
                      className={`text-xs font-medium ${getStatusTextClass(area.status)}`}
                    >
                      {area.status}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-semibold leading-snug tracking-[-0.015em] text-ink">
                    {area.leakTitle}
                  </h3>

                  <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-8">
                    <div>
                      <p className="small-caps text-[11px] font-medium text-ink-muted">
                        What this usually costs
                      </p>
                      <p className="mt-1.5 text-sm leading-[1.68] text-ink-secondary">
                        {area.leakCost}
                      </p>
                    </div>
                    <div>
                      <p className="small-caps text-[11px] font-medium text-accent">
                        What a system fixes first
                      </p>
                      <p className="mt-1.5 text-sm leading-[1.68] text-ink">
                        {area.firstFix}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Full 8-Area Ledger */}
      <section className="mt-10 border-b border-border-hair pb-10" aria-labelledby="breakdown-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2
            id="breakdown-heading"
            className="font-display text-xl font-semibold tracking-[-0.015em] text-ink"
          >
            All eight areas reviewed
          </h2>
          <button
            type="button"
            onClick={onReviewAnswers}
            className="link-glide text-sm font-medium text-accent transition-opacity duration-150 hover:opacity-80"
          >
            <span>Change answers</span>
          </button>
        </div>

        <div className="mt-4 divide-y divide-border-hair border-y border-border-hair">
          {result.breakdown.map((item) => (
            <div
              key={item.key}
              className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-12 sm:items-center sm:gap-4"
            >
              <div className="small-caps text-xs font-medium text-ink-muted sm:col-span-3">
                {item.topicLabel}
              </div>
              <div className="text-sm text-ink sm:col-span-6">
                {item.selectedLabel}
              </div>
              <div className="flex items-center gap-3 sm:col-span-3 sm:justify-end">
                {/* 3-tick flat maturity indicator paired with text label */}
                <div className="flex items-center gap-1" aria-hidden="true">
                  {[1, 2, 3].map((step) => (
                    <span
                      key={step}
                      className={`h-[3px] w-3.5 ${
                        item.score >= step
                          ? getStatusBarColor(item.status)
                          : 'bg-border-hair'
                      }`}
                    />
                  ))}
                </div>
                <span
                  className={`w-[78px] text-xs font-medium sm:text-right ${getStatusTextClass(
                    item.status
                  )}`}
                >
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing & Developer Note */}
      <section className="mt-10" aria-labelledby="pricing-heading">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2
              id="pricing-heading"
              className="font-display text-xl font-semibold tracking-[-0.015em] text-ink"
            >
              Plain guide pricing
            </h2>
            <p className="mt-2.5 max-w-[54ch] text-sm leading-[1.68] text-ink-secondary">
              I build custom systems matched to how your team already works, with your own records and staff logins. Exact price follows the scope we agree together.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 border-t border-border-hair pt-5 sm:grid-cols-2">
              <div>
                <p className="small-caps text-xs font-medium text-ink-muted">
                  Schools
                </p>
                <p className="mt-1 font-display text-xl font-semibold tracking-[-0.02em] text-ink tabular-nums">
                  From NGN 800,000
                </p>
              </div>
              <div>
                <p className="small-caps text-xs font-medium text-ink-muted">
                  Small businesses
                </p>
                <p className="mt-1 font-display text-xl font-semibold tracking-[-0.02em] text-ink tabular-nums">
                  NGN 450,000 to 800,000
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-border-hair pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <p className="small-caps text-xs font-medium text-ink-muted">
              Shalom Uwagboe · Benin City
            </p>
            <p className="mt-2 text-sm leading-[1.68] text-ink-secondary">
              Full-stack developer. Built a paid 14-module school management system for a Nigerian school.
            </p>

            <div className="mt-4 flex flex-col items-start gap-2.5">
              <a
                href={PORTFOLIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="link-glide text-sm font-medium text-accent transition-opacity duration-150 hover:opacity-80"
              >
                <span>{PORTFOLIO_DISPLAY}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onRestart}
                className="group inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:text-ink"
              >
                <RotateCcw
                  className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-90"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Start a new audit</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
