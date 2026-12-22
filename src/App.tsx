import { useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/Header';
import { LeadCaptureScreen } from './components/LeadCaptureScreen';
import { QuestionScreen } from './components/QuestionScreen';
import { ResultScreen } from './components/ResultScreen';
import { StartScreen } from './components/StartScreen';
import { AdminPage } from './components/admin/AdminPage';
import { BUSINESS_TYPES, QUESTIONS_BY_TYPE } from './data/auditData';
import type { AuditAnswerMap, BusinessTypeId, TrackingParams } from './types/audit';
import {
  attachLeadDetails,
  recordAuditStart,
  recordWhatsappClick,
  saveCompletedAudit,
} from './utils/api';
import { calculateAuditResult, getBusinessType } from './utils/auditEngine';
import { parseTrackingParams } from './utils/leadUtils';

type Stage = 'start' | 'questions' | 'capture' | 'result';

const TRACKING_STORAGE_KEY = 'audit_tracking_params';

function loadTrackingParams(): TrackingParams {
  if (typeof window === 'undefined') {
    return { source: 'direct', ref: null };
  }
  const fromUrl = parseTrackingParams(window.location.search);
  const hasUrlParam =
    new URLSearchParams(window.location.search).has('source') ||
    new URLSearchParams(window.location.search).has('ref');

  if (hasUrlParam) {
    try {
      sessionStorage.setItem(TRACKING_STORAGE_KEY, JSON.stringify(fromUrl));
    } catch {
      // Ignore storage errors.
    }
    return fromUrl;
  }

  try {
    const saved = sessionStorage.getItem(TRACKING_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as TrackingParams;
      if (parsed && typeof parsed.source === 'string') return parsed;
    }
  } catch {
    // Ignore storage errors.
  }

  return fromUrl;
}

function readInitialBusinessType(): BusinessTypeId | null {
  if (typeof window === 'undefined') return null;
  const param = new URLSearchParams(window.location.search).get('type');
  if (!param) return null;
  return BUSINESS_TYPES.some((item) => item.id === param)
    ? (param as BusinessTypeId)
    : null;
}

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    function handlePopState() {
      setPathname(window.location.pathname);
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function navigateTo(nextPath: string) {
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  const tracking = useMemo(() => loadTrackingParams(), []);
  const initialType = useMemo(() => readInitialBusinessType(), []);

  const [stage, setStage] = useState<Stage>(initialType ? 'questions' : 'start');
  const [businessTypeId, setBusinessTypeId] = useState<BusinessTypeId>(
    initialType ?? 'school'
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<AuditAnswerMap>({});
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');

  const advanceTimerRef = useRef<number | null>(null);
  const activeAuditRef = useRef<{ auditId: string; clientToken: string } | null>(null);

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
    activeAuditRef.current = null;
    setBusinessTypeId(id);
    setAnswers({});
    setQuestionIndex(0);
    setDirection('forward');
    setStage('questions');
    scrollToTop();

    // Record started funnel event cleanly in the background.
    recordAuditStart({
      businessType: id,
      source: tracking.source,
      ref: tracking.ref,
    })
      .then((res) => {
        activeAuditRef.current = res;
      })
      .catch(() => {
        // Keep audit usable even if tracking request fails transiently.
      });
  }

  function handleReset() {
    clearPendingAdvance();
    activeAuditRef.current = null;
    setStage('start');
    setQuestionIndex(0);
    setAnswers({});
    setDirection('back');
    scrollToTop();
  }

  const questions = QUESTIONS_BY_TYPE[businessTypeId];
  const currentQuestion = questions[questionIndex];
  const businessType = getBusinessType(businessTypeId);

  function finishAuditAndSave(finalAnswers: AuditAnswerMap) {
    const computed = calculateAuditResult(businessTypeId, finalAnswers);
    const biggestLeak = computed.noMajorLeaks
      ? 'No major leaks found'
      : computed.weakAreas[0]?.leakTitle ?? 'No major leaks found';

    saveCompletedAudit({
      auditId: activeAuditRef.current?.auditId,
      clientToken: activeAuditRef.current?.clientToken,
      businessType: businessTypeId,
      score: computed.score,
      band: computed.band,
      biggestLeak,
      answers: computed.breakdown,
      source: tracking.source,
      ref: tracking.ref,
    })
      .then((res) => {
        activeAuditRef.current = res;
      })
      .catch(() => {
        // Never block the user from seeing their score.
      });

    setDirection('forward');
    setStage('capture');
    scrollToTop();
  }

  function goForward(latestAnswers?: AuditAnswerMap) {
    setDirection('forward');
    if (questionIndex < questions.length - 1) {
      setQuestionIndex((prev) => prev + 1);
      scrollToTop();
    } else {
      finishAuditAndSave(latestAnswers ?? answers);
    }
  }

  function handleSelectOption(score: 0 | 1 | 2 | 3) {
    clearPendingAdvance();
    const nextAnswers: AuditAnswerMap = {
      ...answers,
      [currentQuestion.key]: score,
    };
    setAnswers(nextAnswers);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = prefersReduced ? 40 : 210;

    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      goForward(nextAnswers);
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

  async function handleSubmitLead(payload: {
    businessName: string;
    contactName: string;
    whatsappNumber: string;
    businessType: BusinessTypeId;
  }) {
    const computed = calculateAuditResult(payload.businessType, answers);
    const biggestLeak = computed.noMajorLeaks
      ? 'No major leaks found'
      : computed.weakAreas[0]?.leakTitle ?? 'No major leaks found';

    let session = activeAuditRef.current;
    if (!session) {
      session = await saveCompletedAudit({
        businessType: payload.businessType,
        score: computed.score,
        band: computed.band,
        biggestLeak,
        answers: computed.breakdown,
        source: tracking.source,
        ref: tracking.ref,
      });
      activeAuditRef.current = session;
    }

    await attachLeadDetails({
      auditId: session.auditId,
      clientToken: session.clientToken,
      businessName: payload.businessName,
      contactName: payload.contactName,
      whatsappNumber: payload.whatsappNumber,
      businessType: payload.businessType,
    });

    setBusinessTypeId(payload.businessType);
    setStage('result');
    scrollToTop();
  }

  function handleSkipCapture() {
    setStage('result');
    scrollToTop();
  }

  function handleWhatsappClick() {
    if (!activeAuditRef.current) return;
    recordWhatsappClick(activeAuditRef.current).catch(() => {
      // Non-blocking funnel event.
    });
  }

  const auditResult = useMemo(() => {
    if (stage !== 'capture' && stage !== 'result') return null;
    return calculateAuditResult(businessTypeId, answers);
  }, [stage, businessTypeId, answers]);

  if (isAdminPath(pathname)) {
    return <AdminPage onNavigateHome={() => navigateTo('/')} />;
  }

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
            onAdvance={() => goForward()}
          />
        )}

        {stage === 'capture' && auditResult && (
          <LeadCaptureScreen
            result={auditResult}
            onSubmitLead={handleSubmitLead}
            onSkip={handleSkipCapture}
          />
        )}

        {stage === 'result' && auditResult && (
          <ResultScreen
            result={auditResult}
            onRestart={handleReset}
            onReviewAnswers={handleReviewAnswers}
            onWhatsappClick={handleWhatsappClick}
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
