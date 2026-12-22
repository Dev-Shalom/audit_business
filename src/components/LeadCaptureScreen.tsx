import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { BUSINESS_TYPES } from '../data/auditData';
import type { AuditResult, BusinessTypeId } from '../types/audit';
import { validateNigerianPhone } from '../utils/leadUtils';

interface LeadCaptureScreenProps {
  result: AuditResult;
  onSubmitLead: (payload: {
    businessName: string;
    contactName: string;
    whatsappNumber: string;
    businessType: BusinessTypeId;
  }) => Promise<void>;
  onSkip: () => void;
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
    const duration = 700;
    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setValue(Math.round(target * eased));
      if (progress < 1) frameId = requestAnimationFrame(tick);
      else setValue(target);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  return value;
}

function getBandVisual(tone: AuditResult['bandTone']) {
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

export function LeadCaptureScreen({
  result,
  onSubmitLead,
  onSkip,
}: LeadCaptureScreenProps) {
  const animatedScore = useAnimatedScore(result.score);
  const bandVisual = getBandVisual(result.bandTone);
  const BandIcon = bandVisual.Icon;

  const [businessName, setBusinessName] = useState('');
  const [contactName, setContactName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [businessType, setBusinessType] = useState<BusinessTypeId>(result.businessType.id);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (!businessName.trim()) {
      setError('Please enter your business or school name.');
      return;
    }
    if (!contactName.trim()) {
      setError('Please enter the contact person name.');
      return;
    }
    const phone = validateNigerianPhone(whatsappNumber);
    if (!phone.valid) {
      setError(phone.error || 'Enter a valid Nigerian WhatsApp number.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitLead({
        businessName: businessName.trim(),
        contactName: contactName.trim(),
        whatsappNumber: phone.normalized,
        businessType,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save your details right now. Please try again.'
      );
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-10 sm:px-8 sm:py-14">
      {/* Score & band revealed first */}
      <section className="animate-panel-in border-b border-border-strong pb-8">
        <p className="small-caps text-xs font-medium text-ink-muted">
          Your audit score · {result.businessType.label}
        </p>

        <div className="mt-5 flex items-center gap-6">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
            <ScoreRing score={animatedScore} stroke={bandVisual.stroke} />
            <span
              className="absolute font-display text-[1.95rem] font-semibold leading-none tracking-[-0.04em] text-ink tabular-nums"
              data-testid="capture-score"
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
              data-testid="capture-band"
            >
              <BandIcon className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span>{result.band}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Light lead capture form */}
      <section
        className="mt-8 animate-rise"
        style={{ animationDelay: '90ms' }}
        aria-labelledby="lead-form-heading"
      >
        <h1
          id="lead-form-heading"
          className="font-display text-[1.5rem] font-semibold leading-[1.2] tracking-[-0.02em] text-ink [text-wrap:balance] sm:text-[1.75rem]"
        >
          Where should Shalom send your full result and recommendations?
        </h1>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 space-y-5 border border-border-strong bg-surface p-5 sm:p-7"
        >
          <div>
            <label
              htmlFor="business-name"
              className="small-caps block text-xs font-medium text-ink-muted"
            >
              Business or school name
            </label>
            <input
              id="business-name"
              name="businessName"
              type="text"
              autoComplete="organization"
              placeholder="e.g. Oakwood Schools Benin"
              value={businessName}
              onChange={(e) => {
                setBusinessName(e.target.value);
                if (error) setError(null);
              }}
              className="mt-2 block min-h-[46px] w-full border border-border-strong bg-surface-subtle px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors duration-150 focus:border-accent focus:bg-surface focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="small-caps block text-xs font-medium text-ink-muted"
              >
                Contact person name
              </label>
              <input
                id="contact-name"
                name="contactName"
                type="text"
                autoComplete="name"
                placeholder="e.g. Mrs. Osagie"
                value={contactName}
                onChange={(e) => {
                  setContactName(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-2 block min-h-[46px] w-full border border-border-strong bg-surface-subtle px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors duration-150 focus:border-accent focus:bg-surface focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="whatsapp-number"
                className="small-caps block text-xs font-medium text-ink-muted"
              >
                WhatsApp number
              </label>
              <input
                id="whatsapp-number"
                name="whatsappNumber"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0803 123 4567"
                value={whatsappNumber}
                onChange={(e) => {
                  setWhatsappNumber(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-2 block min-h-[46px] w-full border border-border-strong bg-surface-subtle px-3.5 py-2.5 text-sm text-ink tabular-nums placeholder:text-ink-muted/70 transition-colors duration-150 focus:border-accent focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="business-type"
              className="small-caps block text-xs font-medium text-ink-muted"
            >
              Business type
            </label>
            <select
              id="business-type"
              name="businessType"
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value as BusinessTypeId)}
              className="mt-2 block min-h-[46px] w-full border border-border-strong bg-surface-subtle px-3.5 py-2.5 text-sm text-ink transition-colors duration-150 focus:border-accent focus:bg-surface focus:outline-none"
            >
              {BUSINESS_TYPES.map((bt) => (
                <option key={bt.id} value={bt.id}>
                  {bt.label}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p
              role="alert"
              className="border border-risk-border bg-risk-soft px-3.5 py-2.5 text-sm text-risk"
            >
              {error}
            </p>
          )}

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              disabled={submitting}
              className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-accent px-6 py-3 text-sm font-medium text-surface transition-colors duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-accent-hover active:scale-[0.985] disabled:opacity-60 sm:w-auto"
            >
              <span>{submitting ? 'Opening result...' : 'See my full result'}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={onSkip}
              className="link-glide self-center text-sm font-medium text-ink-muted transition-colors duration-150 hover:text-ink sm:self-auto"
            >
              <span>Skip for now</span>
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
