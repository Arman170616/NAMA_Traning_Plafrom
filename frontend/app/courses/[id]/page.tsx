'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { coursesApi, enrollmentsApi, assessmentsApi } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';
import toast from 'react-hot-toast';
import {
  Clock, Users, BookOpen, Award, Play, CheckCircle, Lock,
  ChevronLeft, ChevronRight, Star, FileText, ArrowRight, AlertCircle
} from 'lucide-react';

export default function CourseDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [modules, setModules] = useState<any[]>([]);
  const [assessments, setAssessments] = useState<any[]>([]);
  const [enrollment, setEnrollment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [loggedIn] = useState(isAuthenticated());

  useEffect(() => {
    const courseId = Number(id);
    Promise.all([
      coursesApi.get(courseId),
      coursesApi.getModules(courseId),
      assessmentsApi.getCourseAssessments(courseId),
    ]).then(([c, m, a]) => {
      setCourse(c.data);
      setModules(m.data);
      setAssessments(a.data);
    }).catch(() => router.replace('/courses'));

    if (isAuthenticated()) {
      enrollmentsApi.getProgress(courseId).then(r => setEnrollment(r.data)).catch(() => {});
    }
    setLoading(false);
  }, [id]);

  const handleEnroll = async () => {
    if (!loggedIn) { router.push('/auth/login'); return; }
    setEnrolling(true);
    try {
      await enrollmentsApi.enroll(Number(id));
      const r = await enrollmentsApi.getProgress(Number(id));
      setEnrollment(r.data);
      toast.success('Successfully enrolled!');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Could not enroll');
    } finally {
      setEnrolling(false);
    }
  };

  const levelBadge: Record<string, string> = { Beginner: 'badge-green', Intermediate: 'badge-blue', Advanced: 'badge-amber' };

  if (loading || !course) {
    return (
      <div className="min-h-screen bg-[#020817] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020817]">
      <Navbar />
      <div className="pt-16">
        {/* Hero */}
        <div className="relative bg-[#0F172A]/60 border-b border-white/5 overflow-hidden">
          <div className="absolute inset-0 bg-grid opacity-30" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <Link href="/courses" className="inline-flex items-center gap-1 text-white/50 hover:text-white text-sm mb-6 transition-colors">
              <ChevronLeft size={16} /> Back to Courses
            </Link>
            <div className="grid lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2">
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="text-sky-400 text-sm">{course.category}</span>
                  <span className="text-white/20">·</span>
                  <span className={levelBadge[course.level] || 'badge-blue'}>{course.level}</span>
                  {course.is_featured && <span className="badge-amber"><Star size={10} className="fill-amber-400" /> Featured</span>}
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">{course.title}</h1>
                <p className="text-white/60 mb-6 leading-relaxed">{course.description}</p>
                <div className="flex flex-wrap gap-5 text-sm text-white/50">
                  <span className="flex items-center gap-1.5"><Clock size={15} /> {course.duration} hours</span>
                  <span className="flex items-center gap-1.5"><BookOpen size={15} /> {modules.length} modules</span>
                  <span className="flex items-center gap-1.5"><Users size={15} /> {course.total_enrolled} enrolled</span>
                  <span className="flex items-center gap-1.5"><FileText size={15} /> {assessments.length} assessment{assessments.length !== 1 ? 's' : ''}</span>
                </div>
                <div className="mt-4 text-white/40 text-sm">
                  Instructor: <span className="text-white/70">{course.instructor}</span>
                </div>
              </div>

              {/* Enrollment card */}
              <div className="glass-card p-6 h-fit">
                {course.thumbnail_url && (
                  <div className="relative h-40 rounded-xl overflow-hidden mb-5">
                    <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#020817]/80 to-transparent" />
                  </div>
                )}
                {enrollment ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-emerald-400">
                      <CheckCircle size={18} />
                      <span className="font-semibold">Enrolled</span>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-white/50 mb-1.5">
                        <span>Progress</span><span>{Math.round(enrollment.progress)}%</span>
                      </div>
                      <div className="progress-bar"><div className="progress-fill" style={{ width: `${enrollment.progress}%` }} /></div>
                    </div>
                    <Link href={`/courses/${id}/learn`} className="btn-primary w-full flex items-center justify-center gap-2 text-sm">
                      <Play size={16} />
                      {enrollment.progress > 0 ? 'Continue Learning' : 'Start Learning'}
                    </Link>
                    {assessments.length > 0 && (
                      <Link href={`/assessment/${assessments[0].id}`} className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
                        <FileText size={16} /> Take Assessment
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-center mb-2">
                      <span className="text-3xl font-bold text-white">Free</span>
                      <p className="text-white/40 text-xs mt-1">Certificate included upon completion</p>
                    </div>
                    <button
                      onClick={handleEnroll}
                      disabled={enrolling}
                      className="btn-primary w-full flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                    >
                      {enrolling ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <><span>Enroll Now — Free</span><ArrowRight size={16} /></>
                      )}
                    </button>
                    {!loggedIn && (
                      <p className="text-white/40 text-xs text-center">
                        <Link href="/auth/login" className="text-sky-400 hover:text-sky-300">Sign in</Link> to enroll
                      </p>
                    )}
                  </div>
                )}
                <ul className="mt-5 space-y-2.5 pt-5 border-t border-white/10">
                  {[
                    `${modules.length} video modules`,
                    'Downloadable study materials',
                    `${assessments.length > 0 ? assessments.length + ' assessment' : 'No assessment'} included`,
                    'Digital certificate on completion',
                    'Lifetime access',
                  ].map(item => (
                    <li key={item} className="flex items-center gap-2 text-white/60 text-xs">
                      <CheckCircle size={13} className="text-emerald-400 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-10">
              {/* Modules */}
              <div>
                <h2 className="text-white font-bold text-xl mb-5">Course Curriculum</h2>
                <div className="space-y-3">
                  {modules.map((mod: any, idx: number) => (
                    <div key={mod.id} className={`glass-card p-4 flex items-center gap-4 ${enrollment ? 'glass-card-hover cursor-pointer' : ''}`}>
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold ${enrollment ? 'bg-sky-500/20 text-sky-400' : 'bg-white/5 text-white/30'}`}>
                        {idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-medium text-sm ${enrollment ? 'text-white' : 'text-white/60'}`}>{mod.title}</p>
                        <p className="text-white/40 text-xs mt-0.5">{mod.duration} min{mod.video_url ? ' · Video' : ''}</p>
                      </div>
                      {enrollment ? (
                        <Play size={16} className="text-sky-400 shrink-0" />
                      ) : (
                        <Lock size={14} className="text-white/20 shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Assessments */}
              {assessments.length > 0 && (
                <div>
                  <h2 className="text-white font-bold text-xl mb-5">Assessments</h2>
                  {assessments.map((assessment: any) => (
                    <div key={assessment.id} className="glass-card p-5 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                        <FileText size={18} className="text-amber-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-white font-semibold">{assessment.title}</p>
                        <p className="text-white/50 text-sm">
                          {assessment.question_count} questions · Pass {assessment.passing_score}%
                          {assessment.time_limit ? ` · ${assessment.time_limit} min` : ''}
                        </p>
                      </div>
                      {enrollment ? (
                        <Link href={`/assessment/${assessment.id}`} className="btn-primary text-sm py-2">
                          Take Exam
                        </Link>
                      ) : (
                        <span className="text-white/30 text-xs flex items-center gap-1">
                          <Lock size={12} /> Enroll first
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Instructor */}
              {course.instructor_bio && (
                <div>
                  <h2 className="text-white font-bold text-xl mb-5">About the Instructor</h2>
                  <div className="glass-card p-6 flex items-start gap-4">
                    <div className="w-14 h-14 rounded-full bg-primary-gradient flex items-center justify-center text-white font-bold text-lg shrink-0">
                      {course.instructor?.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                    </div>
                    <div>
                      <p className="text-white font-bold text-lg">{course.instructor}</p>
                      <p className="text-white/60 text-sm mt-2 leading-relaxed">{course.instructor_bio}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Tags */}
            <div>
              {course.tags && course.tags.length > 0 && (
                <div className="glass-card p-5">
                  <h3 className="text-white font-bold mb-3">Topics Covered</h3>
                  <div className="flex flex-wrap gap-2">
                    {course.tags.map((tag: string) => (
                      <span key={tag} className="px-3 py-1.5 rounded-full text-xs bg-white/5 text-white/60 border border-white/10">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
