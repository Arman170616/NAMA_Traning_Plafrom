'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { coursesApi, enrollmentsApi } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';
import toast from 'react-hot-toast';
import {
  ChevronLeft, ChevronRight, CheckCircle, Play, FileText,
  BookOpen, Clock, Award, Menu, X, Download
} from 'lucide-react';

export default function LearnPage() {
  const { id } = useParams();
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [modules, setModules] = useState<any[]>([]);
  const [activeModule, setActiveModule] = useState<any>(null);
  const [moduleProgress, setModuleProgress] = useState<Record<number, boolean>>({});
  const [enrollment, setEnrollment] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) { router.replace('/auth/login'); return; }
    const cid = Number(id);
    Promise.all([
      coursesApi.get(cid),
      coursesApi.getModules(cid),
      enrollmentsApi.getProgress(cid),
      enrollmentsApi.moduleProgress(cid),
    ]).then(([c, m, e, mp]) => {
      setCourse(c.data);
      setModules(m.data);
      setEnrollment(e.data);
      setActiveModule(m.data[0]);
      const progressMap: Record<number, boolean> = {};
      mp.data.forEach((p: any) => { progressMap[p.module_id] = p.completed; });
      setModuleProgress(progressMap);
    }).catch(() => router.replace(`/courses/${id}`));
  }, [id]);

  const markComplete = async () => {
    if (!activeModule || marking) return;
    setMarking(true);
    try {
      const res = await enrollmentsApi.completeModule(Number(id), activeModule.id);
      setModuleProgress(p => ({ ...p, [activeModule.id]: true }));
      setEnrollment((e: any) => ({ ...e, progress: res.data.progress }));
      toast.success('Module completed!');
      // Auto-advance to next module
      const idx = modules.findIndex(m => m.id === activeModule.id);
      if (idx < modules.length - 1) {
        setTimeout(() => setActiveModule(modules[idx + 1]), 800);
      }
    } catch { toast.error('Failed to mark complete'); }
    finally { setMarking(false); }
  };

  const currentIdx = modules.findIndex(m => m.id === activeModule?.id);
  const canGoNext = currentIdx < modules.length - 1;
  const canGoPrev = currentIdx > 0;

  if (!course || !activeModule) {
    return (
      <div className="min-h-screen bg-[#020817] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020817] flex flex-col">
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#020817]/95 backdrop-blur-xl border-b border-white/10">
        <div className="flex items-center gap-4 h-14 px-4">
          <Link href={`/courses/${id}`} className="flex items-center gap-1.5 text-white/50 hover:text-white text-sm transition-colors shrink-0">
            <ChevronLeft size={16} /> Back
          </Link>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium line-clamp-1">{course.title}</p>
          </div>
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <div className="progress-bar w-32">
              <div className="progress-fill" style={{ width: `${enrollment?.progress || 0}%` }} />
            </div>
            <span className="text-white/50 text-xs">{Math.round(enrollment?.progress || 0)}%</span>
          </div>
          <button onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 glass-card hover:bg-white/10 transition-colors shrink-0">
            {sidebarOpen ? <X size={16} className="text-white/60" /> : <Menu size={16} className="text-white/60" />}
          </button>
        </div>
      </div>

      <div className="flex flex-1 pt-14">
        {/* Sidebar */}
        <div className={`${sidebarOpen ? 'w-72' : 'w-0'} transition-all duration-300 overflow-hidden shrink-0 border-r border-white/5 bg-[#0F172A]/50 fixed top-14 bottom-0 left-0 z-40 overflow-y-auto`}>
          <div className="p-4">
            <h2 className="text-white font-bold text-sm mb-4">Course Modules</h2>
            <div className="space-y-1">
              {modules.map((mod: any, idx: number) => (
                <button
                  key={mod.id}
                  onClick={() => setActiveModule(mod)}
                  className={`w-full text-left flex items-start gap-3 p-3 rounded-xl transition-all text-sm ${activeModule?.id === mod.id ? 'bg-sky-500/20 border border-sky-500/30' : 'hover:bg-white/5'}`}
                >
                  <div className="shrink-0 mt-0.5">
                    {moduleProgress[mod.id] ? (
                      <CheckCircle size={16} className="text-emerald-400" />
                    ) : (
                      <div className={`w-4 h-4 rounded-full border-2 ${activeModule?.id === mod.id ? 'border-sky-400' : 'border-white/20'}`} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className={`font-medium line-clamp-2 text-xs leading-snug ${activeModule?.id === mod.id ? 'text-sky-400' : moduleProgress[mod.id] ? 'text-emerald-400' : 'text-white/70'}`}>
                      {idx + 1}. {mod.title}
                    </p>
                    <p className="text-white/30 text-[10px] mt-0.5">{mod.duration} min</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className={`flex-1 ${sidebarOpen ? 'ml-72' : 'ml-0'} transition-all duration-300`}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
            {/* Module header */}
            <div className="mb-6">
              <div className="flex items-center gap-2 text-white/40 text-sm mb-2">
                <span>Module {currentIdx + 1} of {modules.length}</span>
                {moduleProgress[activeModule.id] && (
                  <span className="flex items-center gap-1 text-emerald-400 text-xs">
                    <CheckCircle size={12} /> Completed
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-bold text-white">{activeModule.title}</h1>
              {activeModule.description && (
                <p className="text-white/60 mt-2 text-sm">{activeModule.description}</p>
              )}
            </div>

            {/* Video */}
            {activeModule.video_url && (
              <div className="glass-card overflow-hidden mb-6 aspect-video">
                <iframe
                  src={activeModule.video_url}
                  className="w-full h-full"
                  allowFullScreen
                  title={activeModule.title}
                />
              </div>
            )}

            {/* No video placeholder */}
            {!activeModule.video_url && (
              <div className="glass-card aspect-video flex items-center justify-center mb-6">
                <div className="text-center">
                  <Play size={48} className="text-white/20 mx-auto mb-3" />
                  <p className="text-white/40 text-sm">Video content coming soon</p>
                </div>
              </div>
            )}

            {/* Materials */}
            {activeModule.materials && activeModule.materials.length > 0 && (
              <div className="glass-card p-5 mb-6">
                <h3 className="text-white font-bold mb-3 flex items-center gap-2">
                  <FileText size={16} className="text-sky-400" /> Study Materials
                </h3>
                <div className="space-y-2">
                  {activeModule.materials.map((mat: any, i: number) => (
                    <a key={i} href={mat.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors group">
                      <Download size={15} className="text-sky-400 shrink-0" />
                      <span className="text-white/70 text-sm group-hover:text-white transition-colors">{mat.name}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation & complete button */}
            <div className="flex items-center gap-3 flex-wrap">
              <button onClick={() => setActiveModule(modules[currentIdx - 1])} disabled={!canGoPrev}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl glass-card text-sm text-white/60 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
                <ChevronLeft size={16} /> Previous
              </button>

              {!moduleProgress[activeModule.id] ? (
                <button onClick={markComplete} disabled={marking}
                  className="btn-primary flex items-center gap-2 text-sm disabled:opacity-50">
                  {marking ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <><CheckCircle size={16} /> Mark as Complete</>
                  )}
                </button>
              ) : (
                <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
                  <CheckCircle size={16} /> Completed
                </div>
              )}

              <button onClick={() => setActiveModule(modules[currentIdx + 1])} disabled={!canGoNext}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl glass-card text-sm text-white/60 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed ml-auto">
                Next <ChevronRight size={16} />
              </button>
            </div>

            {/* Completion message */}
            {enrollment?.progress >= 100 && (
              <div className="mt-8 glass-card p-6 border border-emerald-500/30 bg-emerald-500/5 text-center">
                <Award size={40} className="text-emerald-400 mx-auto mb-3" />
                <h3 className="text-white font-bold text-xl mb-2">Congratulations! 🎉</h3>
                <p className="text-white/60 mb-4">You've completed all modules. Take the assessment to earn your certificate.</p>
                <Link href={`/courses/${id}`} className="btn-primary inline-flex items-center gap-2">
                  Go to Assessment <ChevronRight size={16} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
