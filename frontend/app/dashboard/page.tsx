'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { authApi, enrollmentsApi, certificatesApi, assessmentsApi } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';
import {
  BookOpen, Award, TrendingUp, Clock, ChevronRight, Play,
  CheckCircle, Zap, AlertCircle, LayoutDashboard, Star
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated()) { router.replace('/auth/login'); return; }
    Promise.all([authApi.me(), enrollmentsApi.myEnrollments(), certificatesApi.myCertificates()])
      .then(([u, e, c]) => {
        setUser(u.data); setEnrollments(e.data); setCertificates(c.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen />;

  const inProgress = enrollments.filter(e => e.status === 'active');
  const completed = enrollments.filter(e => e.status === 'completed');

  return (
    <div className="min-h-screen bg-[#020817]">
      <Navbar />
      <div className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Header */}
        <div className="py-8">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <p className="text-white/50 text-sm mb-1">Welcome back,</p>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                {user?.first_name} {user?.last_name} 👋
              </h1>
              <p className="text-white/40 text-sm mt-1">{user?.email}</p>
            </div>
            <Link href="/courses" className="btn-primary flex items-center gap-2 text-sm">
              <BookOpen size={16} /> Explore Courses
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Enrolled Courses', value: enrollments.length, icon: BookOpen, color: 'sky' },
            { label: 'In Progress', value: inProgress.length, icon: TrendingUp, color: 'amber' },
            { label: 'Completed', value: completed.length, icon: CheckCircle, color: 'emerald' },
            { label: 'Certificates', value: certificates.length, icon: Award, color: 'purple' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="glass-card p-5">
              <div className={`w-10 h-10 rounded-xl bg-${color}-500/20 flex items-center justify-center mb-3`}>
                <Icon size={18} className={`text-${color}-400`} />
              </div>
              <div className="text-2xl font-bold text-white mb-0.5">{value}</div>
              <div className="text-white/50 text-xs">{label}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Active enrollments */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-bold text-lg">Continue Learning</h2>
              <Link href="/courses" className="text-sky-400 text-sm hover:text-sky-300 flex items-center gap-1">
                All Courses <ChevronRight size={14} />
              </Link>
            </div>

            {inProgress.length === 0 ? (
              <div className="glass-card p-10 text-center">
                <BookOpen size={40} className="text-white/20 mx-auto mb-4" />
                <p className="text-white/50 mb-4">You haven't enrolled in any courses yet.</p>
                <Link href="/courses" className="btn-primary inline-flex items-center gap-2 text-sm">
                  Browse Courses <ChevronRight size={16} />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {inProgress.map((enrollment: any) => (
                  <div key={enrollment.id} className="glass-card-hover p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="badge-blue text-xs">{enrollment.course?.category}</span>
                          <span className="text-white/30 text-xs">{enrollment.course?.level}</span>
                        </div>
                        <h3 className="text-white font-semibold mb-2 line-clamp-1">{enrollment.course?.title}</h3>
                        <div className="progress-bar mb-2">
                          <div className="progress-fill" style={{ width: `${enrollment.progress}%` }} />
                        </div>
                        <div className="flex items-center justify-between text-xs text-white/40">
                          <span>{Math.round(enrollment.progress)}% complete</span>
                          <span>{enrollment.course?.duration}h total</span>
                        </div>
                      </div>
                      <Link href={`/courses/${enrollment.course_id}`}
                        className="shrink-0 w-10 h-10 rounded-xl bg-sky-500/20 flex items-center justify-center hover:bg-sky-500/30 transition-colors">
                        <Play size={16} className="text-sky-400" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Completed */}
            {completed.length > 0 && (
              <div className="mt-8">
                <h2 className="text-white font-bold text-lg mb-4">Completed Courses</h2>
                <div className="space-y-3">
                  {completed.map((enrollment: any) => (
                    <div key={enrollment.id} className="glass-card p-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                        <CheckCircle size={18} className="text-emerald-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm line-clamp-1">{enrollment.course?.title}</p>
                        <p className="text-white/40 text-xs">
                          Completed {enrollment.completed_at ? new Date(enrollment.completed_at).toLocaleDateString() : ''}
                        </p>
                      </div>
                      <Link href={`/certificates`} className="badge-green text-xs shrink-0">
                        View Cert
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right sidebar */}
          <div className="space-y-6">
            {/* Certificates */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white font-bold">My Certificates</h2>
                <Link href="/certificates" className="text-sky-400 text-xs hover:text-sky-300">View all</Link>
              </div>
              {certificates.length === 0 ? (
                <div className="glass-card p-6 text-center">
                  <Award size={32} className="text-white/20 mx-auto mb-3" />
                  <p className="text-white/40 text-xs">Complete a course to earn your first certificate</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {certificates.slice(0, 3).map((cert: any) => (
                    <div key={cert.id} className="glass-card p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0">
                          <Award size={16} className="text-amber-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-white text-xs font-medium line-clamp-1">{cert.course?.title}</p>
                          <p className="text-white/40 text-[10px]">{cert.certificate_number}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick actions */}
            <div className="glass-card p-5">
              <h3 className="text-white font-bold mb-4">Quick Actions</h3>
              <div className="space-y-2">
                {[
                  { label: 'Browse All Courses', href: '/courses', icon: BookOpen },
                  { label: 'View Certificates', href: '/certificates', icon: Award },
                  { label: 'Job Opportunities', href: '/jobs', icon: Zap },
                  { label: 'About Platform', href: '/about', icon: Star },
                ].map(({ label, href, icon: Icon }) => (
                  <Link key={label} href={href}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 text-white/60 hover:text-white transition-colors text-sm">
                    <Icon size={15} />
                    {label}
                    <ChevronRight size={14} className="ml-auto" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#020817] flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-white/50 text-sm">Loading your dashboard...</p>
      </div>
    </div>
  );
}
