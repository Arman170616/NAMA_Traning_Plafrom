'use client';
import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { assessmentsApi } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';
import toast from 'react-hot-toast';
import {
  Clock, ChevronLeft, ChevronRight, CheckCircle, XCircle,
  AlertCircle, Award, Send, BookOpen
} from 'lucide-react';

type Phase = 'intro' | 'quiz' | 'result';

export default function AssessmentPage() {
  const { id } = useParams();
  const router = useRouter();
  const [assessment, setAssessment] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [attempt, setAttempt] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [phase, setPhase] = useState<Phase>('intro');
  const [current, setCurrent] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (!isAuthenticated()) { router.replace('/auth/login'); return; }
    Promise.all([
      assessmentsApi.get(Number(id)),
      assessmentsApi.getQuestions(Number(id)),
    ]).then(([a, q]) => {
      setAssessment(a.data);
      setQuestions(q.data.sort((x: any, y: any) => x.order - y.order));
    }).catch(() => toast.error('Assessment not found'))
    .finally(() => setLoading(false));
  }, [id]);

  // Timer
  useEffect(() => {
    if (phase !== 'quiz' || timeLeft === null) return;
    if (timeLeft <= 0) { handleSubmit(); return; }
    timerRef.current = setTimeout(() => setTimeLeft(t => (t ?? 0) - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [timeLeft, phase]);

  const startQuiz = async () => {
    try {
      const res = await assessmentsApi.startAttempt(Number(id));
      setAttempt(res.data);
      if (assessment.time_limit) setTimeLeft(assessment.time_limit * 60);
      setPhase('quiz');
    } catch { toast.error('Failed to start attempt'); }
  };

  const handleSubmit = async () => {
    clearTimeout(timerRef.current);
    if (submitting) return;
    setSubmitting(true);
    try {
      const answerList = Object.entries(answers).map(([qid, ans]) => ({
        question_id: Number(qid),
        answer: ans,
      }));
      const res = await assessmentsApi.submit(Number(id), answerList);
      setAttempt(res.data);
      setPhase('result');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const progress = ((current + 1) / questions.length) * 100;
  const answeredCount = Object.keys(answers).length;

  if (loading) return (
    <div className="min-h-screen bg-[#020817] flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
    </div>
  );

  // ── Intro ──────────────────────────────────────────────────────────────────
  if (phase === 'intro') return (
    <div className="min-h-screen bg-[#020817]">
      <Navbar />
      <div className="pt-24 max-w-2xl mx-auto px-4 pb-16">
        <Link href="/courses" className="inline-flex items-center gap-1.5 text-white/50 hover:text-white text-sm mb-8 transition-colors">
          <ChevronLeft size={16} /> Back to Courses
        </Link>
        <div className="glass-card p-8">
          <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-amber-500/20 flex items-center justify-center">
            <BookOpen size={28} className="text-amber-400" />
          </div>
          <h1 className="text-2xl font-bold text-white text-center mb-2">{assessment?.title}</h1>
          <p className="text-white/50 text-center mb-8">{assessment?.description}</p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            {[
              { label: 'Questions', value: questions.length },
              { label: 'Pass Score', value: `${assessment?.passing_score}%` },
              { label: 'Time Limit', value: assessment?.time_limit ? `${assessment.time_limit} min` : 'Unlimited' },
              { label: 'Attempts', value: 'Unlimited' },
            ].map(({ label, value }) => (
              <div key={label} className="glass-card p-4 text-center">
                <div className="text-white font-bold text-xl">{value}</div>
                <div className="text-white/40 text-xs mt-1">{label}</div>
              </div>
            ))}
          </div>

          <div className="space-y-3 mb-8">
            {[
              'Read each question carefully before answering',
              'You can navigate between questions freely',
              'All questions must be answered before submitting',
              assessment?.time_limit ? `You have ${assessment.time_limit} minutes to complete` : 'No time limit',
            ].map(item => (
              <div key={item} className="flex items-start gap-2 text-white/60 text-sm">
                <AlertCircle size={14} className="text-sky-400 shrink-0 mt-0.5" />{item}
              </div>
            ))}
          </div>

          <button onClick={startQuiz} className="btn-primary w-full flex items-center justify-center gap-2">
            Start Assessment <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );

  // ── Quiz ───────────────────────────────────────────────────────────────────
  if (phase === 'quiz' && questions.length > 0) {
    const q = questions[current];
    return (
      <div className="min-h-screen bg-[#020817]">
        {/* Top bar */}
        <div className="fixed top-0 left-0 right-0 z-50 bg-[#020817]/95 backdrop-blur-xl border-b border-white/10">
          <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-4">
            <span className="text-white/60 text-sm shrink-0">Q{current + 1}/{questions.length}</span>
            <div className="flex-1 progress-bar">
              <div className="progress-fill transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
            {timeLeft !== null && (
              <div className={`flex items-center gap-1.5 text-sm font-mono font-bold shrink-0 ${timeLeft < 120 ? 'text-red-400' : 'text-white/60'}`}>
                <Clock size={14} /> {formatTime(timeLeft)}
              </div>
            )}
            <span className="text-white/40 text-xs shrink-0">{answeredCount}/{questions.length} answered</span>
          </div>
        </div>

        <div className="pt-20 pb-32 max-w-3xl mx-auto px-4">
          {/* Question */}
          <div className="py-8">
            <div className="badge-blue mb-4">Question {current + 1}</div>
            <h2 className="text-white text-xl font-semibold mb-8 leading-relaxed">{q.question_text}</h2>

            {/* Multiple choice / true-false */}
            {(q.question_type === 'multiple_choice' || q.question_type === 'true_false') && q.options && (
              <div className="space-y-3">
                {q.options.map((opt: string, i: number) => (
                  <button key={i} onClick={() => setAnswers(a => ({ ...a, [q.id]: opt }))}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${answers[q.id] === opt
                      ? 'bg-sky-500/20 border-sky-500/60 text-white'
                      : 'glass-card text-white/70 hover:bg-white/10 hover:text-white'}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${answers[q.id] === opt ? 'border-sky-400 bg-sky-400' : 'border-white/20'}`}>
                        {answers[q.id] === opt && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <span>{opt}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Short answer */}
            {q.question_type === 'short_answer' && (
              <textarea
                value={answers[q.id] || ''}
                onChange={e => setAnswers(a => ({ ...a, [q.id]: e.target.value }))}
                placeholder="Type your answer here..."
                rows={4}
                className="input-glass resize-none w-full"
              />
            )}
          </div>
        </div>

        {/* Bottom nav */}
        <div className="fixed bottom-0 left-0 right-0 bg-[#020817]/95 backdrop-blur-xl border-t border-white/10 p-4">
          <div className="max-w-3xl mx-auto flex items-center gap-3">
            <button onClick={() => setCurrent(c => c - 1)} disabled={current === 0}
              className="flex items-center gap-2 glass-card px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
              <ChevronLeft size={16} /> Prev
            </button>

            {/* Question nav dots */}
            <div className="flex-1 flex gap-1 justify-center overflow-x-auto py-1">
              {questions.map((_: any, i: number) => (
                <button key={i} onClick={() => setCurrent(i)}
                  className={`w-7 h-7 rounded-lg text-xs font-medium transition-all shrink-0 ${i === current ? 'bg-sky-500 text-white' : answers[questions[i].id] ? 'bg-emerald-500/30 text-emerald-400' : 'glass-card text-white/40 hover:text-white'}`}>
                  {i + 1}
                </button>
              ))}
            </div>

            {current < questions.length - 1 ? (
              <button onClick={() => setCurrent(c => c + 1)}
                className="flex items-center gap-2 glass-card px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/10 transition-colors">
                Next <ChevronRight size={16} />
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={submitting || answeredCount < questions.length}
                className="btn-primary flex items-center gap-2 text-sm disabled:opacity-50">
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <><Send size={15} /> Submit</>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Result ─────────────────────────────────────────────────────────────────
  if (phase === 'result' && attempt) {
    const passed = attempt.passed;
    const score = attempt.score;
    const feedback = attempt.feedback || {};

    return (
      <div className="min-h-screen bg-[#020817]">
        <Navbar />
        <div className="pt-24 max-w-3xl mx-auto px-4 pb-16">
          {/* Result card */}
          <div className={`glass-card p-8 mb-8 text-center border ${passed ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
            <div className={`w-20 h-20 mx-auto mb-5 rounded-full flex items-center justify-center ${passed ? 'bg-emerald-500/20' : 'bg-red-500/20'}`}>
              {passed ? <Award size={36} className="text-emerald-400" /> : <XCircle size={36} className="text-red-400" />}
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">{passed ? 'Congratulations!' : 'Not Passed'}</h1>
            <p className="text-white/60 mb-6">
              {passed ? 'You passed the assessment!' : `You need ${assessment.passing_score}% to pass. Keep studying and try again.`}
            </p>
            <div className="text-6xl font-bold mb-2" style={{ color: passed ? '#10B981' : '#EF4444' }}>
              {Math.round(score)}%
            </div>
            <p className="text-white/40 text-sm">Your Score</p>

            <div className="flex gap-3 justify-center mt-8">
              {passed && (
                <Link href="/certificates" className="btn-primary flex items-center gap-2">
                  <Award size={16} /> View Certificate
                </Link>
              )}
              <button onClick={() => { setPhase('intro'); setAnswers({}); setCurrent(0); setAttempt(null); }}
                className="btn-secondary flex items-center gap-2">
                Try Again
              </button>
              <Link href="/courses" className="btn-secondary flex items-center gap-2">
                Back to Courses
              </Link>
            </div>
          </div>

          {/* Detailed feedback */}
          <h2 className="text-white font-bold text-xl mb-5">Detailed Feedback</h2>
          <div className="space-y-4">
            {questions.map((q: any, i: number) => {
              const fb = feedback[String(q.id)];
              const isCorrect = fb?.correct;
              return (
                <div key={q.id} className={`glass-card p-5 border-l-4 ${isCorrect ? 'border-emerald-500' : 'border-red-500'}`}>
                  <div className="flex items-start gap-3 mb-3">
                    <div className="shrink-0 mt-0.5">
                      {isCorrect ? (
                        <CheckCircle size={18} className="text-emerald-400" />
                      ) : (
                        <XCircle size={18} className="text-red-400" />
                      )}
                    </div>
                    <p className="text-white font-medium text-sm">{q.question_text}</p>
                  </div>
                  <div className="ml-7 space-y-1.5 text-sm">
                    <div>
                      <span className="text-white/40 text-xs">Your answer: </span>
                      <span className={isCorrect ? 'text-emerald-400' : 'text-red-400'}>{fb?.user_answer || 'Not answered'}</span>
                    </div>
                    {!isCorrect && (
                      <div>
                        <span className="text-white/40 text-xs">Correct answer: </span>
                        <span className="text-emerald-400">{fb?.correct_answer}</span>
                      </div>
                    )}
                    {fb?.explanation && (
                      <p className="text-white/50 text-xs mt-2 p-3 bg-white/5 rounded-lg">{fb.explanation}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
