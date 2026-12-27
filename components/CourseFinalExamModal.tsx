import React, { useEffect, useMemo, useState } from 'react';
import { CertificateRecord, Course, Student } from '../types';
import { LessonItem, QuizQuestion } from '../data/englishCurriculum';
import {
  downloadCertificatePdf,
  downloadCertificatePng,
  generateCertificatePreviewUrl,
} from '../utils/certificateRenderer';

interface CourseFinalExamModalProps {
  course: Course;
  student: Student;
  lessons: LessonItem[];
  existingCertificate?: CertificateRecord | null;
  onCertificateIssued: (cert: CertificateRecord) => void;
  onClose: () => void;
}

const PASSING_SCORE_PERCENT = 70;

const CourseFinalExamModal: React.FC<CourseFinalExamModalProps> = ({
  course,
  student,
  lessons,
  existingCertificate = null,
  onCertificateIssued,
  onClose,
}) => {
  const examQuestions = useMemo<QuizQuestion[]>(() => {
    const collected: QuizQuestion[] = [];
    const seen = new Set<string>();
    lessons.forEach((lesson) => {
      (lesson.quiz || []).forEach((q) => {
        if (!seen.has(q.id)) {
          seen.add(q.id);
          collected.push(q);
        }
      });
    });

    if (collected.length >= 3) {
      return collected.slice(0, 10);
    }

    const fallback: QuizQuestion[] = [
      {
        id: `${course.id}-final-fb-1`,
        question: 'Choose the grammatically correct sentence:',
        options: [
          'She go to school every morning.',
          'She goes to school every morning.',
          'She going to school every morning.',
          'She gone to school every morning.',
        ],
        correctIndex: 1,
        explanation: 'With third-person singular subjects (he/she/it) in the Present Simple, add -s or -es to the verb.',
      },
      {
        id: `${course.id}-final-fb-2`,
        question: 'Which word is a synonym for "confident"?',
        options: ['Shy', 'Self-assured', 'Uncertain', 'Quiet'],
        correctIndex: 1,
        explanation: '"Self-assured" means feeling confident and sure of your own abilities.',
      },
      {
        id: `${course.id}-final-fb-3`,
        question: 'Complete the sentence: "They ____ English since 2024."',
        options: ['study', 'studied', 'have studied', 'are study'],
        correctIndex: 2,
        explanation: 'Use the Present Perfect ("have studied") with "since" to connect the past to the present.',
      },
      {
        id: `${course.id}-final-fb-4`,
        question: 'Which sentence is polite when asking for help?',
        options: [
          'Give me the answer now.',
          'Could you please explain that again?',
          'Explain that fast.',
          'Tell me immediately.',
        ],
        correctIndex: 1,
        explanation: '"Could you please...?" is a polite and natural English request.',
      },
    ];

    return [...collected, ...fallback].slice(0, Math.max(4, collected.length));
  }, [course.id, lessons]);

  const [mode, setMode] = useState<'exam' | 'certificate'>(existingCertificate ? 'certificate' : 'exam');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [isIssuing, setIsIssuing] = useState(false);
  const [issueError, setIssueError] = useState('');
  const [issuedCert, setIssuedCert] = useState<CertificateRecord | null>(existingCertificate);
  const [copiedCode, setCopiedCode] = useState(false);
  const [downloadingFormat, setDownloadingFormat] = useState<'png' | 'pdf' | null>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  const answeredCount = examQuestions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = examQuestions.filter((q) => answers[q.id] === q.correctIndex).length;
  const scorePercent = examQuestions.length > 0 ? Math.round((correctCount / examQuestions.length) * 100) : 0;
  const passed = submitted && scorePercent >= PASSING_SCORE_PERCENT;

  const previewImageUrl = useMemo(() => {
    if (!issuedCert) return '';
    if (issuedCert.imageUrl) return issuedCert.imageUrl;
    try {
      return generateCertificatePreviewUrl(issuedCert);
    } catch {
      return '';
    }
  }, [issuedCert]);

  const requestCertificate = async (score: number, total: number) => {
    setIsIssuing(true);
    setIssueError('');
    try {
      const res = await fetch('/api/certificates/auto-issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: student.id,
          studentName: student.fullName,
          courseId: course.id,
          courseTitle: course.title,
          level: course.level,
          score,
          totalQuestions: total,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.certificate) {
        throw new Error(data?.error || 'Could not generate certificate right now.');
      }
      setIssuedCert(data.certificate);
      onCertificateIssued(data.certificate);
      setMode('certificate');
    } catch (err: any) {
      setIssueError(err?.message || 'Could not generate certificate right now. Please try again.');
    } finally {
      setIsIssuing(false);
    }
  };

  const handleSubmitExam = async () => {
    if (answeredCount < examQuestions.length) return;
    setSubmitted(true);
    const pct = Math.round((correctCount / examQuestions.length) * 100);
    if (pct >= PASSING_SCORE_PERCENT) {
      await requestCertificate(correctCount, examQuestions.length);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
    setIssueError('');
    setMode('exam');
  };

  const handleCopyCode = () => {
    if (!issuedCert?.code) return;
    navigator.clipboard?.writeText(issuedCert.code).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadPng = async () => {
    if (!issuedCert || downloadingFormat) return;
    setDownloadingFormat('png');
    try {
      await downloadCertificatePng(issuedCert);
    } finally {
      setDownloadingFormat(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (!issuedCert || downloadingFormat) return;
    setDownloadingFormat('pdf');
    try {
      await downloadCertificatePdf(issuedCert);
    } finally {
      setDownloadingFormat(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9999] bg-[#10223d]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-[28px] max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#10223d] px-6 py-5 text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center space-x-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#B932B8] to-[#3084FB] flex items-center justify-center shrink-0 shadow-lg">
              <i className={`fas ${mode === 'certificate' ? 'fa-certificate' : 'fa-award'} text-lg`}></i>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-widest text-purple-300">
                {mode === 'certificate' ? 'Official Certificate Issued' : `Final Exam • Pass ${PASSING_SCORE_PERCENT}%`}
              </p>
              <h3 className="text-base sm:text-lg font-black truncate">{course.title}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 sm:p-8 space-y-6 flex-1">
          {mode === 'certificate' && issuedCert ? (
            <div className="space-y-6">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center space-x-3">
                  <div className="w-11 h-11 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <i className="fas fa-check text-lg"></i>
                  </div>
                  <div>
                    <p className="text-sm font-black text-emerald-900">
                      Congratulations, {issuedCert.studentName}!
                    </p>
                    <p className="text-xs text-emerald-700 font-medium">
                      Your certificate has been automatically issued and saved for verification.
                      {typeof issuedCert.scorePercent === 'number' && ` Final score: ${issuedCert.scorePercent}%.`}
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-emerald-200 rounded-xl px-4 py-2.5 flex items-center justify-between sm:justify-start gap-3 shrink-0">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">6-Digit Code</p>
                    <p className="text-lg font-black font-mono tracking-[0.2em] text-[#10223d] leading-tight">
                      {issuedCert.code}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    {copiedCode ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              {/* Certificate Preview */}
              {previewImageUrl && (
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-md">
                  <img
                    src={previewImageUrl}
                    alt={`Certificate for ${issuedCert.studentName}`}
                    className="w-full h-auto object-contain"
                  />
                </div>
              )}

              {/* Download Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <button
                  type="button"
                  disabled={downloadingFormat !== null}
                  onClick={handleDownloadPng}
                  className="w-full py-3.5 px-5 rounded-2xl bg-[#10223d] hover:bg-[#3084FB] text-white text-sm font-black uppercase tracking-wider shadow-lg transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <i className={`fas ${downloadingFormat === 'png' ? 'fa-spinner animate-spin' : 'fa-file-image'}`}></i>
                  <span>{downloadingFormat === 'png' ? 'Preparing PNG...' : 'Download for PNG'}</span>
                </button>
                <button
                  type="button"
                  disabled={downloadingFormat !== null}
                  onClick={handleDownloadPdf}
                  className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#B932B8] to-[#3084FB] hover:opacity-95 text-white text-sm font-black uppercase tracking-wider shadow-lg transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <i className={`fas ${downloadingFormat === 'pdf' ? 'fa-spinner animate-spin' : 'fa-file-pdf'}`}></i>
                  <span>{downloadingFormat === 'pdf' ? 'Preparing PDF...' : 'Download for PDF'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <p className="text-[11px] font-medium text-slate-500">
                  Anyone can verify this certificate anytime under <span className="font-bold text-[#10223d]">Pages → Get Certificate</span> using code <span className="font-mono font-bold text-[#B932B8]">{issuedCert.code}</span>.
                </p>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="text-xs font-bold text-slate-500 hover:text-[#B932B8] transition-colors cursor-pointer"
                >
                  Retake Exam
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Exam Intro & Progress */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-black text-[#10223d]">
                    Answer all {examQuestions.length} questions and score {PASSING_SCORE_PERCENT}% or higher
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                    As soon as you pass, your official certificate and unique 6-digit code will be generated automatically for <span className="font-bold text-slate-700">{student.fullName}</span>.
                  </p>
                </div>
                <span className="text-xs font-black px-3 py-1.5 rounded-full bg-[#10223d] text-white font-mono">
                  {answeredCount}/{examQuestions.length} Answered
                </span>
              </div>

              {/* Failed Score Banner */}
              {submitted && !passed && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                      <i className="fas fa-redo"></i>
                    </div>
                    <div>
                      <p className="text-sm font-black text-amber-900">
                        You scored {scorePercent}% ({correctCount}/{examQuestions.length})
                      </p>
                      <p className="text-xs text-amber-700 font-medium">
                        You need at least {PASSING_SCORE_PERCENT}% to earn your certificate. Review the answers below and try again.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRetake}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black uppercase tracking-wider shrink-0 cursor-pointer"
                  >
                    Retake Exam
                  </button>
                </div>
              )}

              {/* Passing Retry Error Banner */}
              {issueError && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs font-bold text-red-700">{issueError}</p>
                  <button
                    type="button"
                    onClick={() => requestCertificate(correctCount, examQuestions.length)}
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase tracking-wider shrink-0 cursor-pointer"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {/* Questions List */}
              <div className="space-y-4">
                {examQuestions.map((q, qIdx) => {
                  const selected = answers[q.id];
                  const isCorrect = selected === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className={`p-5 rounded-2xl border transition-colors ${
                        submitted
                          ? isCorrect
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : 'bg-rose-50/50 border-rose-200'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <p className="text-sm font-black text-[#10223d] mb-3">
                        <span className="text-[#B932B8] mr-1.5">{qIdx + 1}.</span>
                        {q.question}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt, optIdx) => {
                          const isPicked = selected === optIdx;
                          const showAsCorrect = submitted && optIdx === q.correctIndex;
                          const showAsWrong = submitted && isPicked && optIdx !== q.correctIndex;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={submitted || isIssuing}
                              onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                              className={`text-left px-4 py-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                                showAsCorrect
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : showAsWrong
                                    ? 'bg-rose-500 text-white border-rose-500'
                                    : isPicked
                                      ? 'bg-[#10223d] text-white border-[#10223d]'
                                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {submitted && q.explanation && (
                        <p className="text-[11px] font-medium text-slate-600 mt-3 pt-2.5 border-t border-slate-200/70">
                          <span className="font-black text-[#10223d]">Explanation:</span> {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Submit Action */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                {submitted && passed && !issuedCert ? (
                  <button
                    type="button"
                    disabled={isIssuing}
                    onClick={() => requestCertificate(correctCount, examQuestions.length)}
                    className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#B932B8] to-[#3084FB] text-white text-sm font-black uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <i className={`fas ${isIssuing ? 'fa-spinner animate-spin' : 'fa-certificate'}`}></i>
                    <span>{isIssuing ? 'Generating Your Certificate...' : 'Claim My Certificate'}</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    {!submitted ? (
                      <button
                        type="button"
                        disabled={answeredCount < examQuestions.length || isIssuing}
                        onClick={handleSubmitExam}
                        className="flex-1 sm:flex-none sm:min-w-[240px] py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#B932B8] to-[#3084FB] hover:opacity-95 text-white text-xs sm:text-sm font-black uppercase tracking-wider shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <i className={`fas ${isIssuing ? 'fa-spinner animate-spin' : 'fa-paper-plane'}`}></i>
                        <span>{isIssuing ? 'Generating Certificate...' : 'Submit Final Exam'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleRetake}
                        className="flex-1 sm:flex-none sm:min-w-[200px] py-3.5 px-6 rounded-2xl bg-[#10223d] hover:bg-[#3084FB] text-white text-xs sm:text-sm font-black uppercase tracking-wider shadow-lg transition-all cursor-pointer"
                      >
                        Retake Exam
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseFinalExamModal;
