import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import type { BusinessType, QuestionCopy } from '../types/audit';

interface QuestionScreenProps {
  businessType: BusinessType;
  question: QuestionCopy;
  questionIndex: number;
  totalQuestions: number;
  selectedScore: 0 | 1 | 2 | 3 | undefined;
  direction: 'forward' | 'back';
  onSelectOption: (score: 0 | 1 | 2 | 3) => void;
  onBack: () => void;
  onAdvance: () => void;
}

export function QuestionScreen({
  businessType,
  question,
  questionIndex,
  totalQuestions,
  selectedScore,
  direction,
  onSelectOption,
  onBack,
  onAdvance,
}: QuestionScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isLast = questionIndex === totalQuestions - 1;

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [question.key]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
        return;
      }

      if (event.key >= '1' && event.key <= '4') {
        const idx = Number(event.key) - 1;
        const opt = question.options[idx];
        if (opt) {
          event.preventDefault();
          onSelectOption(opt.score);
        }
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onBack();
      } else if (event.key === 'Enter' && selectedScore !== undefined) {
        if (target?.tagName === 'BUTTON') return;
        event.preventDefault();
        onAdvance();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [question.options, onSelectOption, onBack, onAdvance, selectedScore]);

  return (
    <main className="mx-auto max-w-2xl px-5 py-8 sm:px-8 sm:py-14">
      {/* Top navigation strip */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="group inline-flex min-h-[44px] items-center gap-1.5 pr-3 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:text-ink active:scale-[0.98]"
        >
          <ArrowLeft
            className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <span className="small-caps">{businessType.shortLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-ink-secondary tabular-nums">
            {questionIndex + 1} of {totalQuestions}
          </span>
        </div>
      </div>

      {/* Architectural 8-segment progress rail (compositor-only scaleX) */}
      <div
        className="mt-3 grid grid-cols-8 gap-1.5"
        role="progressbar"
        aria-valuenow={questionIndex + 1}
        aria-valuemin={1}
        aria-valuemax={totalQuestions}
        aria-label={`Audit progress: question ${questionIndex + 1} of ${totalQuestions}`}
      >
        {Array.from({ length: totalQuestions }).map((_, segIdx) => {
          const filled = segIdx <= questionIndex;
          return (
            <span
              key={segIdx}
              className="relative h-[3px] w-full overflow-hidden bg-border-hair"
              aria-hidden="true"
            >
              <span
                className="block h-full w-full origin-left bg-accent transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ transform: filled ? 'scaleX(1)' : 'scaleX(0)' }}
              />
            </span>
          );
        })}
      </div>

      {/* Question block */}
      <section
        key={question.key}
        className={
          direction === 'forward'
            ? 'mt-10 animate-step-forward sm:mt-12'
            : 'mt-10 animate-step-back sm:mt-12'
        }
      >
        <p className="small-caps text-xs font-medium text-accent">
          {String(questionIndex + 1).padStart(2, '0')} · {question.topicLabel}
        </p>

        <h1
          ref={headingRef}
          tabIndex={-1}
          className="mt-3 font-display text-[1.7rem] font-semibold leading-[1.16] tracking-[-0.024em] text-ink outline-none [text-wrap:balance] sm:text-[2.1rem]"
        >
          {question.prompt}
        </h1>

        <p className="mt-3 text-sm text-ink-muted">
          Choose the option closest to how things run today.
        </p>

        {/* Framed tappable ledger options */}
        <div
          className="mt-8 divide-y divide-border-hair border border-border-strong bg-surface"
          role="radiogroup"
          aria-label={question.prompt}
        >
          {question.options.map((option, optionIdx) => {
            const isSelected = selectedScore === option.score;
            return (
              <button
                key={option.score}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectOption(option.score)}
                className={`group flex min-h-[78px] w-full items-start gap-4 px-5 py-4 text-left transition-colors duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.993] sm:px-6 ${
                  isSelected
                    ? 'bg-accent-soft'
                    : 'hover:bg-surface-subtle'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border transition-all duration-180 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isSelected
                      ? 'border-accent bg-accent text-surface'
                      : 'border-border-strong bg-canvas group-hover:border-accent'
                  }`}
                  aria-hidden="true"
                >
                  {isSelected && (
                    <Check
                      className="animate-check-pop h-3.5 w-3.5"
                      strokeWidth={2.5}
                    />
                  )}
                </span>

                <span className="min-w-0 flex-1">
                  <span
                    className={`block font-display text-[1.02rem] font-semibold leading-snug tracking-[-0.012em] transition-colors duration-150 ${
                      isSelected ? 'text-accent' : 'text-ink'
                    }`}
                  >
                    {option.label}
                  </span>
                  <span className="mt-1 block text-sm leading-[1.52] text-ink-secondary">
                    {option.detail}
                  </span>
                </span>

                <span
                  className={`mt-0.5 hidden shrink-0 text-xs font-medium tabular-nums transition-colors duration-150 sm:inline-block ${
                    isSelected
                      ? 'text-accent'
                      : 'text-ink-muted/70 group-hover:text-ink-secondary'
                  }`}
                  aria-hidden="true"
                >
                  {optionIdx + 1}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom controls */}
        <div className="mt-7 flex items-center justify-between gap-4">
          <p className="text-xs text-ink-muted">
            <span className="sm:hidden">Tap any option to continue.</span>
            <span className="hidden sm:inline">Click an option or press 1 to 4 to continue.</span>
          </p>

          {selectedScore !== undefined && (
            <button
              type="button"
              onClick={onAdvance}
              className="group inline-flex min-h-[44px] items-center gap-1.5 bg-accent px-5 py-2.5 text-sm font-medium text-surface transition-colors duration-180 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-accent-hover active:scale-[0.98]"
            >
              <span>{isLast ? 'See result' : 'Next question'}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
