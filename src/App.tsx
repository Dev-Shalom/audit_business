import { useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/Header';
import { QuestionScreen } from './components/QuestionScreen';
import { ResultScreen } from './components/ResultScreen';
import { StartScreen } from './components/StartScreen';
import { BUSINESS_TYPES, QUESTIONS_BY_TYPE } from './data/auditData';
import type { AuditAnswerMap, BusinessTypeId } from './types/audit';
import { calculateAuditResult, getBusinessType } from './utils/auditEngine';

type Stage = 'start' | 'questions' | 'result';

function readInitialBusinessType(): BusinessTypeId | null {
  if (typeof window === 'undefined') return null;
  const param = new URLSearchParams(window.location.search).get('type');
  if (!param) return null;
  return BUSINESS_TYPES.some((item) => item.id === param)
    ? (param as BusinessTypeId)
    : null;
}

export default function App() {
  const initialType = useMemo(() => readInitialBusinessType(), []);
  const [stage, setStage] = useState<Stage>(initialType ? 'questions' : 'start');
  const [businessTypeId, setBusinessTypeId] = useState<BusinessTypeId>(
    initialType ?? 'school'
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<AuditAnswerMap>({});
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const advanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  function clearPendingAdvance() {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }

  function scrollToTop() {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  }

  function handleSelectBusiness(id: BusinessTypeId) {
    clearPendingAdvance();
    setBusinessTypeId(id);
    setAnswers({});
    setQuestionIndex(0);
    setDirection('forward');
    setStage('questions');
    scrollToTop();
  }

  function handleReset() {
    clearPendingAdvance();
    setStage('start');
    setQuestionIndex(0);
    setAnswers({});
    setDirection('back');
    scrollToTop();
  }

  const questions = QUESTIONS_BY_TYPE[businessTypeId];
  const currentQuestion = questions[questionIndex];
  const businessType = getBusinessType(businessTypeId);

  function goForward() {
    setDirection('forward');
    if (questionIndex < questions.length - 1) {
      setQuestionIndex((prev) => prev + 1);
    } else {
      setStage('result');
    }
    scrollToTop();
  }

  function handleSelectOption(score: 0 | 1 | 2 | 3) {
    clearPendingAdvance();
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.key]: score,
    }));

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = prefersReduced ? 40 : 210;

    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      goForward();
    }, delay);
  }

  function handleBack() {
    clearPendingAdvance();
    setDirection('back');
    if (questionIndex > 0) {
      setQuestionIndex((prev) => prev - 1);
    } else {
      setStage('start');
    }
    scrollToTop();
  }

  function handleReviewAnswers() {
    clearPendingAdvance();
    setDirection('back');
    setQuestionIndex(0);
    setStage('questions');
    scrollToTop();
  }

  const auditResult = useMemo(() => {
    if (stage !== 'result') return null;
    return calculateAuditResult(businessTypeId, answers);
  }, [stage, businessTypeId, answers]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-canvas text-ink">
      <Header onReset={handleReset} showStartLink={stage !== 'start'} />

      <div className="flex-1">
        {stage === 'start' && (
          <StartScreen onSelectBusiness={handleSelectBusiness} />
        )}

        {stage === 'questions' && (
          <QuestionScreen
            businessType={businessType}
            question={currentQuestion}
            questionIndex={questionIndex}
            totalQuestions={questions.length}
            selectedScore={answers[currentQuestion.key]}
            direction={direction}
            onSelectOption={handleSelectOption}
            onBack={handleBack}
            onAdvance={goForward}
          />
        )}

        {stage === 'result' && auditResult && (
          <ResultScreen
            result={auditResult}
            onRestart={handleReset}
            onReviewAnswers={handleReviewAnswers}
          />
        )}
      </div>

      <footer className="border-t border-border-hair bg-canvas">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-5 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>Shalom Uwagboe · Benin City, Nigeria</p>
          <p>Free operations audit for schools and businesses</p>
        </div>
      </footer>
    </div>
  );
}
