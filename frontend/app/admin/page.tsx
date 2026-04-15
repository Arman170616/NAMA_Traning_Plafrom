'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { adminApi, coursesApi, jobsApi } from '@/lib/api';
import { authApi } from '@/lib/api';
import { isAuthenticated, isAdmin } from '@/lib/auth';
import toast from 'react-hot-toast';
import {
  Users, BookOpen, Award, Briefcase, TrendingUp,
  Shield, Search, ToggleLeft, ToggleRight, ChevronRight,
  LayoutDashboard, Settings, AlertCircle, CheckCircle
} from 'lucide-react';

type Tab = 'overview' | 'users' | 'courses' | 'enrollments' | 'certificates' | 'jobs';

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('overview');
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) { router.replace('/dashboard'); return; }
    Promise.all([
      adminApi.stats(),
      adminApi.users(),
      coursesApi.list(),
      adminApi.enrollments(),
      adminApi.certificates(),
      jobsApi.list(),
    ]).then(([s, u, c, e, cert, j]) => {
      setStats(s.data); setUsers(u.data); setCourses(c.data);
      setEnrollments(e.data); setCertificates(cert.data); setJobs(j.data);
    }).finally(() => setLoading(false));
  }, []);

  const toggleUserActive = async (userId: number) => {
    try {
      const res = await adminApi.toggleUserActive(userId);
      setUsers(u => u.map(user => user.id === userId ? { ...user, is_active: res.data.is_active } : user));
      toast.success(res.data.message);
    } catch { toast.error('Failed to update user'); }
  };

  const updateRole = async (userId: number, role: string) => {
    try {
      await adminApi.updateUserRole(userId, role);
      setUsers(u => u.map(user => user.id === userId ? { ...user, role } : user));
      toast.success('Role updated');
    } catch { toast.error('Failed to update role'); }
  };

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'users', label: 'Users', icon: Users },
    { key: 'courses', label: 'Courses', icon: BookOpen },
    { key: 'enrollments', label: 'Enrollments', icon: TrendingUp },
    { key: 'certificates', label: 'Certificates', icon: Award },
    { key: 'jobs', label: 'Jobs', icon: Briefcase },
  ];

  const filterSearch = (items: any[], fields: string[]) =>
    !search ? items : items.filter(item =>
      fields.some(f => String(item[f] || '').toLowerCase().includes(search.toLowerCase()))
    );

  if (loading) return (
    <div className="min-h-screen bg-[#020817] flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020817]">
      <Navbar />
      <div className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="py-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
            <Shield size={20} className="text-amber-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-white/40 text-sm">Platform management & analytics</p>
          </div>
        </div>

        {/* Tab nav */}
        <div className="flex gap-1 overflow-x-auto pb-1 mb-6 border-b border-white/10">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => { setTab(key); setSearch(''); }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-lg text-sm font-medium transition-all whitespace-nowrap ${tab === key ? 'bg-sky-500/20 text-sky-400 border-b-2 border-sky-500' : 'text-white/50 hover:text-white hover:bg-white/5'}`}>
              <Icon size={15} />{label}
            </button>
          ))}
        </div>

        {/* ── Overview ── */}
        {tab === 'overview' && stats && (
          <div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {[
                { label: 'Total Users', value: stats.total_users, icon: Users, color: 'sky' },
                { label: 'Active Users', value: stats.active_users, icon: CheckCircle, color: 'emerald' },
                { label: 'Total Courses', value: stats.total_courses, icon: BookOpen, color: 'blue' },
                { label: 'Enrollments', value: stats.total_enrollments, icon: TrendingUp, color: 'purple' },
                { label: 'Certificates', value: stats.total_certificates, icon: Award, color: 'amber' },
                { label: 'Active Jobs', value: stats.total_jobs, icon: Briefcase, color: 'rose' },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="glass-card p-6">
                  <div className={`w-10 h-10 rounded-xl bg-${color}-500/20 flex items-center justify-center mb-3`}>
                    <Icon size={18} className={`text-${color}-400`} />
                  </div>
                  <div className="text-3xl font-bold text-white">{value}</div>
                  <div className="text-white/50 text-sm mt-1">{label}</div>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="glass-card p-5">
                <h3 className="text-white font-bold mb-4">Recent Certificates</h3>
                <div className="space-y-3">
                  {certificates.slice(0, 5).map((c: any) => (
                    <div key={c.id} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0">
                        <Award size={14} className="text-amber-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-xs font-medium line-clamp-1">{c.user_name}</p>
                        <p className="text-white/40 text-[10px] line-clamp-1">{c.course_title}</p>
                      </div>
                      <span className="text-white/30 text-[10px]">{new Date(c.issued_at).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-card p-5">
                <h3 className="text-white font-bold mb-4">Recent Enrollments</h3>
                <div className="space-y-3">
                  {enrollments.slice(0, 5).map((e: any) => (
                    <div key={e.id} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-sky-500/20 flex items-center justify-center text-sky-400 font-bold text-xs shrink-0">
                        {e.user_name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-xs font-medium line-clamp-1">{e.user_name}</p>
                        <p className="text-white/40 text-[10px] line-clamp-1">{e.course_title}</p>
                      </div>
                      <div className={`text-[10px] px-2 py-0.5 rounded-full ${e.status === 'completed' ? 'text-emerald-400 bg-emerald-500/10' : 'text-sky-400 bg-sky-500/10'}`}>
                        {e.status}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Users ── */}
        {tab === 'users' && (
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="relative flex-1 max-w-sm">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input type="text" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} className="input-glass pl-9 text-sm" />
              </div>
              <span className="text-white/40 text-sm">{filterSearch(users, ['email', 'first_name', 'last_name']).length} users</span>
            </div>
            <div className="glass-card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-white/50 text-xs">
                  <tr>
                    <th className="text-left px-4 py-3">User</th>
                    <th className="text-left px-4 py-3 hidden md:table-cell">Email</th>
                    <th className="text-left px-4 py-3">Role</th>
                    <th className="text-left px-4 py-3">Status</th>
                    <th className="text-left px-4 py-3 hidden lg:table-cell">Joined</th>
                    <th className="text-left px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filterSearch(users, ['email', 'first_name', 'last_name']).map((u: any) => (
                    <tr key={u.id} className="hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary-gradient flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {u.first_name?.[0]}{u.last_name?.[0]}
                          </div>
                          <span className="text-white font-medium">{u.first_name} {u.last_name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-white/50 hidden md:table-cell">{u.email}</td>
                      <td className="px-4 py-3">
                        <select value={u.role} onChange={e => updateRole(u.id, e.target.value)}
                          className="bg-transparent text-xs border border-white/10 rounded-lg px-2 py-1 text-white/70 focus:outline-none focus:border-sky-500">
                          <option value="student">Student</option>
                          <option value="instructor">Instructor</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge text-[10px] ${u.is_active ? 'badge-green' : 'badge-red'}`}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-white/40 text-xs hidden lg:table-cell">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => toggleUserActive(u.id)} className="text-white/40 hover:text-white transition-colors">
                          {u.is_active ? <ToggleRight size={18} className="text-emerald-400" /> : <ToggleLeft size={18} />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Courses ── */}
        {tab === 'courses' && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="relative max-w-sm">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input type="text" placeholder="Search courses..." value={search} onChange={e => setSearch(e.target.value)} className="input-glass pl-9 text-sm" />
              </div>
              <span className="text-white/40 text-sm">{courses.length} courses</span>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filterSearch(courses, ['title', 'category']).map((c: any) => (
                <div key={c.id} className="glass-card p-4">
                  <div className="flex items-start justify-between mb-2">
                    <span className="badge-blue text-xs">{c.category}</span>
                    <span className={`badge text-xs ${c.is_active ? 'badge-green' : 'badge-red'}`}>{c.is_active ? 'Active' : 'Inactive'}</span>
                  </div>
                  <p className="text-white font-semibold text-sm mb-1 line-clamp-1">{c.title}</p>
                  <p className="text-white/40 text-xs mb-3">by {c.instructor} · {c.level}</p>
                  <div className="flex items-center justify-between text-xs text-white/40">
                    <span>{c.total_enrolled} enrolled</span>
                    <span>{c.total_modules} modules</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Enrollments ── */}
        {tab === 'enrollments' && (
          <div>
            <div className="relative max-w-sm mb-5">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
              <input type="text" placeholder="Search enrollments..." value={search} onChange={e => setSearch(e.target.value)} className="input-glass pl-9 text-sm" />
            </div>
            <div className="glass-card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-white/50 text-xs">
                  <tr>
                    <th className="text-left px-4 py-3">Student</th>
                    <th className="text-left px-4 py-3">Course</th>
                    <th className="text-left px-4 py-3">Progress</th>
                    <th className="text-left px-4 py-3">Status</th>
                    <th className="text-left px-4 py-3 hidden lg:table-cell">Enrolled</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filterSearch(enrollments, ['user_name', 'course_title', 'user_email']).map((e: any) => (
                    <tr key={e.id} className="hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-white font-medium text-sm">{e.user_name}</p>
                        <p className="text-white/40 text-xs">{e.user_email}</p>
                      </td>
                      <td className="px-4 py-3 text-white/70 text-sm max-w-[200px]">
                        <p className="line-clamp-1">{e.course_title}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 progress-bar">
                            <div className="progress-fill" style={{ width: `${e.progress}%` }} />
                          </div>
                          <span className="text-white/50 text-xs">{Math.round(e.progress)}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge text-[10px] ${e.status === 'completed' ? 'badge-green' : 'badge-blue'}`}>{e.status}</span>
                      </td>
                      <td className="px-4 py-3 text-white/40 text-xs hidden lg:table-cell">
                        {new Date(e.enrolled_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Certificates ── */}
        {tab === 'certificates' && (
          <div>
            <div className="relative max-w-sm mb-5">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
              <input type="text" placeholder="Search certificates..." value={search} onChange={e => setSearch(e.target.value)} className="input-glass pl-9 text-sm" />
            </div>
            <div className="glass-card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-white/50 text-xs">
                  <tr>
                    <th className="text-left px-4 py-3">Certificate No.</th>
                    <th className="text-left px-4 py-3">Recipient</th>
                    <th className="text-left px-4 py-3 hidden md:table-cell">Course</th>
                    <th className="text-left px-4 py-3">Issued</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filterSearch(certificates, ['user_name', 'course_title', 'certificate_number']).map((c: any) => (
                    <tr key={c.id} className="hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3 font-mono text-sky-400 text-xs">{c.certificate_number}</td>
                      <td className="px-4 py-3">
                        <p className="text-white font-medium">{c.user_name}</p>
                        <p className="text-white/40 text-xs">{c.user_email}</p>
                      </td>
                      <td className="px-4 py-3 text-white/60 text-xs hidden md:table-cell max-w-[200px]">
                        <p className="line-clamp-1">{c.course_title}</p>
                      </td>
                      <td className="px-4 py-3 text-white/40 text-xs">
                        {new Date(c.issued_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Jobs ── */}
        {tab === 'jobs' && (
          <div>
            <div className="relative max-w-sm mb-5">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
              <input type="text" placeholder="Search jobs..." value={search} onChange={e => setSearch(e.target.value)} className="input-glass pl-9 text-sm" />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {filterSearch(jobs, ['title', 'department', 'location']).map((j: any) => (
                <div key={j.id} className="glass-card p-5">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-white font-semibold">{j.title}</h3>
                    <span className={`badge text-xs ${j.is_active ? 'badge-green' : 'badge-red'}`}>
                      {j.is_active ? 'Active' : 'Closed'}
                    </span>
                  </div>
                  <p className="text-emerald-400 text-xs mb-2">{j.department}</p>
                  <div className="flex items-center gap-3 text-white/40 text-xs">
                    <span>{j.location}</span>
                    <span>·</span>
                    <span>{j.job_type.replace('_', ' ')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
