import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Award,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  Printer,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  CERTIFICATION_QUIZZES,
  FREE_CERTIFICATIONS,
  type CertificationQuiz,
  type CourseCode,
} from '../data/civilData';
import {
  getUserCertProgress,
  listMyCertificates,
  mintVerifiedCertificate,
  saveUserCertProgress,
  type CertProgressStatus,
  type EarnedCertificate,
} from '../lib/forumService';

interface CertificationsHubProps {
  user: User | null;
  onRequireSignIn: () => void;
  onDiscussTopic: (courseCode: CourseCode, title: string) => void;
  onOpenVerifyWithId: (certId: string) => void;
}

export const CertificationsHub: React.FC<CertificationsHubProps> = ({
  user,
  onRequireSignIn,
  onDiscussTopic,
  onOpenVerifyWithId,
}) => {
  const [subTab, setSubTab] = useState<'quizzes' | 'free-certs'>('quizzes');
  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | 'Easy Start' | 'Intermediate' | 'Exam Prep'>('ALL');
  const [certProgress, setCertProgress] = useState<Record<string, CertProgressStatus>>({});
  const [myCertificates, setMyCertificates] = useState<EarnedCertificate[]>([]);

  // Active Quiz State
  const [activeQuiz, setActiveQuiz] = useState<CertificationQuiz | null>(null);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedQuiz, setSubmittedQuiz] = useState(false);

  // Certificate Minting & Preview
  const [recipientName, setRecipientName] = useState('');
  const [minting, setMinting] = useState(false);
  const [mintError, setMintError] = useState<string | null>(null);
  const [activeCertificate, setActiveCertificate] = useState<EarnedCertificate | null>(null);

  useEffect(() => {
    if (!user) {
      setCertProgress({});
      setMyCertificates([]);
      return;
    }
    setRecipientName(user.displayName || user.email?.split('@')[0] || '');
    Promise.all([getUserCertProgress(user.uid), listMyCertificates(user.uid)])
      .then(([progressMap, certs]) => {
        setCertProgress(progressMap);
        setMyCertificates(certs);
      })
      .catch(() => {});
  }, [user]);

  const handleToggleProgress = async (slug: string, nextStatus: CertProgressStatus) => {
    if (!user) {
      onRequireSignIn();
      return;
    }
    const current = certProgress[slug];
    const target = current === nextStatus ? null : nextStatus;
    setCertProgress((prev) => {
      const copy = { ...prev };
      if (!target) delete copy[slug];
      else copy[slug] = target;
      return copy;
    });
    await saveUserCertProgress(user.uid, slug, target);
  };

  const startQuiz = (quiz: CertificationQuiz) => {
    setActiveQuiz(quiz);
    setQuestionIdx(0);
    setAnswers({});
    setSubmittedQuiz(false);
    setActiveCertificate(null);
    setMintError(null);
  };

  const computeQuizScore = (quiz: CertificationQuiz) => {
    let correct = 0;
    for (const q of quiz.questions) {
      if (answers[q.id] === q.correctIndex) correct += 1;
    }
    const total = quiz.questions.length;
    const percent = Math.round((correct / total) * 100);
    return { correct, total, percent, passed: percent >= quiz.passingPercent };
  };

  const handleMintCertificate = async () => {
    if (!user) {
      onRequireSignIn();
      return;
    }
    if (!activeQuiz) return;
    const score = computeQuizScore(activeQuiz);
    if (!score.passed) return;
    setMintError(null);
    setMinting(true);
    try {
      const issued = await mintVerifiedCertificate(user, {
        recipientName,
        quizId: activeQuiz.id,
        topicTitle: activeQuiz.title,
        scorePercent: score.percent,
        correctCount: score.correct,
        totalQuestions: score.total,
      });
      setActiveCertificate(issued);
      setMyCertificates((prev) => [issued, ...prev]);
    } catch (err) {
      setMintError(err instanceof Error ? err.message : 'Unable to issue certificate.');
    } finally {
      setMinting(false);
    }
  };

  const filteredFreeCerts = FREE_CERTIFICATIONS.filter((c) =>
    difficultyFilter === 'ALL' ? true : c.difficulty === difficultyFilter,
  );

  return (
    <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header + Segmented Switch */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 no-print">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
            Technical Certifications & Verifiable Exams
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Earn verifiable Spanwork credentials by passing civil engineering exams at 80% or higher, and track free industry certifications for your student portfolio.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => {
              setSubTab('quizzes');
              setActiveCertificate(null);
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'quizzes' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Certification Exams
          </button>
          <button
            type="button"
            onClick={() => setSubTab('free-certs')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'free-certs' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Free Online Certs ({FREE_CERTIFICATIONS.length})
          </button>
        </div>
      </div>

      {/* Printable Official Certificate View */}
      {activeCertificate && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 no-print">
            <button
              type="button"
              onClick={() => setActiveCertificate(null)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to Exams
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenVerifyWithId(activeCertificate.certificateId)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:border-[#0284C7] transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-[#059669]" />
                Open Verification Record
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors"
              >
                <Printer className="w-4 h-4" />
                Print / Save PDF
              </button>
            </div>
          </div>

          <div className="print-certificate rounded-xl border-2 border-slate-900 bg-white p-8 sm:p-12 relative overflow-hidden">
            <div className="border border-slate-200 p-6 sm:p-10 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-slate-200 pb-6">
                <div className="space-y-1">
                  <div className="text-xs font-mono uppercase tracking-widest text-[#0284C7] font-semibold">
                    Spanwork Civil Engineering Standards
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900">
                    Certificate of Technical Competency
                  </h2>
                </div>
                <img
                  src="/src/assets/images/cert_engineering_seal_1797014412335.jpg"
                  alt="Spanwork Engineering Seal"
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-full object-cover border border-slate-200 shrink-0"
                />
              </div>

              <div className="space-y-3 py-2">
                <p className="text-sm text-slate-600">This certifies that</p>
                <div className="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight">
                  {activeCertificate.recipientName}
                </div>
                <p className="text-base text-slate-700 leading-relaxed max-w-2xl">
                  has demonstrated verified technical proficiency by passing the examination in{' '}
                  <strong className="text-slate-900">{activeCertificate.topicTitle}</strong>{' '}
                  with a score of{' '}
                  <strong className="font-mono text-[#059669] tabular-nums">
                    {activeCertificate.scorePercent}% ({activeCertificate.correctCount}/{activeCertificate.totalQuestions})
                  </strong>
                  , exceeding the 80% qualification standard.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-200 text-xs">
                <div>
                  <div className="text-slate-500">Credential ID</div>
                  <div className="font-mono font-semibold text-slate-900 mt-1 tabular-nums">
                    {activeCertificate.certificateId}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Date Issued</div>
                  <div className="font-mono font-medium text-slate-900 mt-1">
                    {new Date(activeCertificate.issuedAtMs).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Registry Status</div>
                  <div className="font-mono font-semibold text-[#059669] mt-1">
                    VERIFIED · PUBLIC REGISTRY
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quizzes Mode */}
      {subTab === 'quizzes' && !activeCertificate && (
        <div className="space-y-8">
          {activeQuiz ? (
            /* Active Exam Runner */
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setActiveQuiz(null)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Exit Exam
                </button>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {activeQuiz.courseCode} · Pass Threshold {activeQuiz.passingPercent}%
                </span>
              </div>

              {!submittedQuiz ? (
                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                      <span className="font-medium text-slate-900">{activeQuiz.title}</span>
                      <span>
                        Question {questionIdx + 1} of {activeQuiz.questions.length}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#0284C7] transition-all duration-200"
                        style={{
                          width: `${((questionIdx + 1) / activeQuiz.questions.length) * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  {(() => {
                    const q = activeQuiz.questions[questionIdx];
                    const selectedOpt = answers[q.id];
                    return (
                      <div className="space-y-4">
                        <h2 className="text-lg font-semibold text-slate-900 leading-snug">
                          {q.prompt}
                        </h2>
                        {q.formulaHint && (
                          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2 font-mono text-xs text-slate-700">
                            Reference formula: {q.formulaHint}
                          </div>
                        )}
                        <div className="space-y-2.5">
                          {q.options.map((opt, idx) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                              className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors flex items-center gap-3 ${
                                selectedOpt === idx
                                  ? 'border-[#0284C7] bg-[#0284C7]/8 text-slate-900 font-medium'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              <span
                                className={`w-6 h-6 rounded-md border flex items-center justify-center text-xs font-mono shrink-0 ${
                                  selectedOpt === idx
                                    ? 'border-[#0284C7] bg-[#0284C7] text-white'
                                    : 'border-slate-300 text-slate-500'
                                }`}
                              >
                                {String.fromCharCode(65 + idx)}
                              </span>
                              <span>{opt}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
                    <button
                      type="button"
                      disabled={questionIdx === 0}
                      onClick={() => setQuestionIdx((i) => Math.max(0, i - 1))}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Previous
                    </button>

                    <div className="flex items-center gap-1">
                      {activeQuiz.questions.map((q, idx) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setQuestionIdx(idx)}
                          aria-label={`Question ${idx + 1}`}
                          className={`w-7 h-7 rounded-md text-xs font-mono tabular-nums transition-colors ${
                            idx === questionIdx
                              ? 'bg-slate-900 text-white'
                              : answers[q.id] !== undefined
                                ? 'bg-[#0284C7]/15 text-[#0369A1] font-semibold'
                                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      ))}
                    </div>

                    {questionIdx < activeQuiz.questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => setQuestionIdx((i) => i + 1)}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#0284C7] text-white text-xs font-medium hover:bg-[#0369A1]"
                      >
                        Next
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSubmittedQuiz(true)}
                        className="px-5 py-2 rounded-lg bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857]"
                      >
                        Submit Exam ({Object.keys(answers).length}/{activeQuiz.questions.length})
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                /* Exam Results & Certificate Claim */
                (() => {
                  const res = computeQuizScore(activeQuiz);
                  return (
                    <div className="space-y-6">
                      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              {res.passed ? (
                                <CheckCircle2 className="w-5 h-5 text-[#059669]" />
                              ) : (
                                <XCircle className="w-5 h-5 text-red-600" />
                              )}
                              <span
                                className={`text-xs font-mono font-semibold ${
                                  res.passed ? 'text-[#059669]' : 'text-red-600'
                                }`}
                              >
                                {res.passed
                                  ? 'PASSED — CERTIFICATE ELIGIBLE'
                                  : 'BELOW 80% THRESHOLD — REVIEW & RETAKE'}
                              </span>
                            </div>
                            <h2 className="text-xl font-semibold text-slate-900">
                              {activeQuiz.title}
                            </h2>
                          </div>
                          <div className="text-left sm:text-right">
                            <div className="text-3xl font-mono font-semibold text-slate-900 tabular-nums">
                              {res.percent}%
                            </div>
                            <div className="text-xs text-slate-500 tabular-nums">
                              {res.correct} of {res.total} correct
                            </div>
                          </div>
                        </div>

                        {res.passed ? (
                          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
                            <p className="text-sm text-emerald-950 font-medium">
                              You passed with {res.percent}%. Issue your verifiable certificate to record it in the public verification registry.
                            </p>
                            {user ? (
                              <div className="flex flex-col sm:flex-row gap-3">
                                <input
                                  type="text"
                                  value={recipientName}
                                  onChange={(e) => setRecipientName(e.target.value)}
                                  maxLength={80}
                                  placeholder="Full name for certificate"
                                  className="flex-1 px-3 py-2 text-sm bg-white border border-emerald-300 rounded-lg focus:outline-none focus:border-[#059669]"
                                />
                                <button
                                  type="button"
                                  disabled={minting}
                                  onClick={handleMintCertificate}
                                  className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-[#059669] text-white text-sm font-medium hover:bg-[#047857] disabled:opacity-60 whitespace-nowrap"
                                >
                                  <Award className="w-4 h-4" />
                                  {minting ? 'Issuing Certificate...' : 'Issue Verifiable Certificate'}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={onRequireSignIn}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
                              >
                                Sign In with Google to Claim Certificate
                              </button>
                            )}
                            {mintError && (
                              <p className="text-xs font-medium text-red-600">{mintError}</p>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                            <p className="text-sm text-slate-600">
                              Score at least 80% (8/10) to earn a verifiable certificate. Review the explanations below and try again.
                            </p>
                            <button
                              type="button"
                              onClick={() => startQuiz(activeQuiz)}
                              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
                            >
                              Retake Exam
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Question-by-Question Review */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-slate-900">
                          Detailed Solution Review
                        </h3>
                        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                          {activeQuiz.questions.map((q, idx) => {
                            const userAns = answers[q.id];
                            const isCorrect = userAns === q.correctIndex;
                            return (
                              <div key={q.id} className="p-5 space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-mono text-slate-500">Question {idx + 1}</span>
                                  <span
                                    className={`font-mono font-semibold ${
                                      isCorrect ? 'text-[#059669]' : 'text-red-600'
                                    }`}
                                  >
                                    {isCorrect ? 'CORRECT' : 'INCORRECT'}
                                  </span>
                                </div>
                                <p className="text-sm font-medium text-slate-900">{q.prompt}</p>
                                <div className="text-xs text-slate-600">
                                  Your answer:{' '}
                                  <span className="font-medium text-slate-900">
                                    {userAns !== undefined ? q.options[userAns] : 'Unanswered'}
                                  </span>
                                  {' · '}
                                  Correct answer:{' '}
                                  <span className="font-semibold text-[#059669]">
                                    {q.options[q.correctIndex]}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 leading-relaxed">
                                  {q.explanation}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          ) : (
            /* Quizzes Catalog + Earned Certificates */
            <div className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {CERTIFICATION_QUIZZES.map((quiz) => (
                  <article
                    key={quiz.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-5"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-[#0284C7]">
                          {quiz.courseCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{quiz.difficulty}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{quiz.estimatedMinutes} min</span>
                      </div>
                      <h2 className="text-lg font-semibold text-slate-900 leading-snug">
                        {quiz.title}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {quiz.description}
                      </p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                        <span>{quiz.questions.length} multiple-choice items</span>
                        <span className="font-mono font-medium text-slate-700">
                          Pass: {quiz.passingPercent}%+
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => startQuiz(quiz)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] text-white text-xs font-medium hover:bg-[#0369A1] transition-colors"
                      >
                        <GraduationCap className="w-4 h-4" />
                        Start Certification Exam
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {/* My Earned Certificates */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5 text-[#059669]" />
                  Your Earned Certificates
                </h2>
                {!user ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-sm text-slate-600">
                      Sign in with Google to store your earned certificates and generate permanent Credential IDs.
                    </p>
                    <button
                      type="button"
                      onClick={onRequireSignIn}
                      className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
                    >
                      Sign In
                    </button>
                  </div>
                ) : myCertificates.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                    No certificates earned yet. Score 80% or higher on any certification exam above to mint your first verifiable credential.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                    {myCertificates.map((cert) => (
                      <div
                        key={cert.certificateId}
                        className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono font-semibold text-[#059669]">
                              {cert.certificateId}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums font-medium text-slate-700">
                              Score {cert.scorePercent}%
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              Issued {new Date(cert.issuedAtMs).toLocaleDateString()}
                            </span>
                          </div>
                          <h3 className="text-base font-semibold text-slate-900">
                            {cert.topicTitle}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onOpenVerifyWithId(cert.certificateId)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:border-slate-300"
                          >
                            Verify Link
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveCertificate(cert)}
                            className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
                          >
                            View & Print
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Free Online Certifications Directory */}
      {subTab === 'free-certs' && !activeCertificate && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['ALL', 'Easy Start', 'Intermediate', 'Exam Prep'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficultyFilter(level)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    difficultyFilter === level
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {level === 'ALL' ? 'All Levels' : level}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500">
              Bookmark or mark certifications completed to track your semester resume goals.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredFreeCerts.map((cert) => {
              const status = certProgress[cert.slug];
              return (
                <article
                  key={cert.slug}
                  className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-[#0284C7]">
                          {cert.courseCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{cert.costType}</span>
                        <span aria-hidden="true">·</span>
                        <span>{cert.hours}</span>
                        <span aria-hidden="true">·</span>
                        <span>{cert.difficulty}</span>
                      </div>
                    </div>

                    <div>
                      <h2 className="text-lg font-semibold text-slate-900 leading-snug">
                        {cert.title}
                      </h2>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">
                        {cert.provider}
                      </p>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed">{cert.summary}</p>

                    <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                      {cert.outcomes.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </ul>

                    <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-700">
                      <span className="font-semibold text-slate-900">Study Tip: </span>
                      {cert.examTip}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleProgress(cert.slug, 'bookmarked')}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                          status === 'bookmarked'
                            ? 'border-[#0284C7] bg-[#0284C7]/10 text-[#0284C7]'
                            : 'border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleProgress(cert.slug, 'completed')}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                          status === 'completed'
                            ? 'border-[#059669] bg-[#059669]/10 text-[#047857]'
                            : 'border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Done
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onDiscussTopic('CERT-FREE', `Study tips for ${cert.title}`)}
                        className="text-xs font-medium text-slate-600 hover:text-[#0284C7]"
                      >
                        Discuss
                      </button>
                      <a
                        href={cert.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:text-[#0369A1]"
                      >
                        Official Portal
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
