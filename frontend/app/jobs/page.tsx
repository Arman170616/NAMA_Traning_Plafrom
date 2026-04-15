'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { jobsApi } from '@/lib/api';
import { Briefcase, MapPin, Clock, Search, Filter, ChevronRight, Calendar, DollarSign, Building } from 'lucide-react';

const JOB_TYPES = ['All', 'full_time', 'part_time', 'contract', 'internship'];
const JOB_TYPE_LABELS: Record<string, string> = {
  All: 'All Types', full_time: 'Full Time', part_time: 'Part Time', contract: 'Contract', internship: 'Internship'
};
const JOB_TYPE_BADGE: Record<string, string> = {
  full_time: 'badge-blue', part_time: 'badge-green', contract: 'badge-amber', internship: 'badge-red'
};

export default function JobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [jobType, setJobType] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobsApi.list().then(r => { setJobs(r.data); setFiltered(r.data); setSelected(r.data[0] || null); }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = jobs;
    if (search) result = result.filter(j => j.title.toLowerCase().includes(search.toLowerCase()) || j.description.toLowerCase().includes(search.toLowerCase()));
    if (jobType !== 'All') result = result.filter(j => j.job_type === jobType);
    setFiltered(result);
    if (!result.find(j => j.id === selected?.id)) setSelected(result[0] || null);
  }, [search, jobType, jobs]);

  return (
    <div className="min-h-screen bg-[#020817]">
      <Navbar />
      <div className="pt-20">
        {/* Header */}
        <div className="bg-[#0F172A]/50 border-b border-white/5 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="badge-green inline-flex mb-4"><Briefcase size={12} /> Career Opportunities</div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Join <span className="text-gradient-green">NAMA Supply</span>
            </h1>
            <p className="text-white/50 max-w-2xl mx-auto mb-8">
              Discover rewarding careers in Oman's electricity and energy sector.
              Certified candidates are given priority consideration.
            </p>
            <div className="max-w-lg mx-auto relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
              <input type="text" placeholder="Search job titles or keywords..." value={search}
                onChange={e => setSearch(e.target.value)} className="input-glass pl-12 py-4 w-full text-base" />
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Filters */}
          <div className="flex flex-wrap gap-2 mb-6">
            {JOB_TYPES.map(t => (
              <button key={t} onClick={() => setJobType(t)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${jobType === t ? 'bg-emerald-500 text-white' : 'glass-card text-white/60 hover:text-white hover:bg-white/10'}`}>
                {JOB_TYPE_LABELS[t]}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
            </div>
          ) : (
            <div className="grid lg:grid-cols-5 gap-6">
              {/* Job list */}
              <div className="lg:col-span-2 space-y-3">
                <p className="text-white/40 text-sm mb-4">{filtered.length} position{filtered.length !== 1 ? 's' : ''} found</p>
                {filtered.length === 0 ? (
                  <div className="glass-card p-10 text-center">
                    <Briefcase size={36} className="text-white/20 mx-auto mb-3" />
                    <p className="text-white/50">No positions match your search</p>
                  </div>
                ) : (
                  filtered.map((job: any) => (
                    <button key={job.id} onClick={() => setSelected(job)}
                      className={`w-full text-left glass-card p-4 transition-all ${selected?.id === job.id ? 'border border-emerald-500/40 bg-emerald-500/5' : 'hover:bg-white/5'}`}>
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-white font-semibold text-sm line-clamp-1 flex-1">{job.title}</h3>
                        <span className={`${JOB_TYPE_BADGE[job.job_type] || 'badge-blue'} shrink-0 ml-2 text-[10px]`}>
                          {JOB_TYPE_LABELS[job.job_type]}
                        </span>
                      </div>
                      <div className="text-emerald-400 text-xs mb-2">{job.department}</div>
                      <div className="flex items-center gap-3 text-white/40 text-xs">
                        <span className="flex items-center gap-1"><MapPin size={11} /> {job.location}</span>
                        {job.salary_range && <span className="flex items-center gap-1"><DollarSign size={11} /> {job.salary_range}</span>}
                      </div>
                    </button>
                  ))
                )}
              </div>

              {/* Job detail */}
              <div className="lg:col-span-3">
                {selected ? (
                  <div className="glass-card p-7 sticky top-24">
                    <div className="flex items-start justify-between mb-5">
                      <div>
                        <h2 className="text-white font-bold text-xl mb-1">{selected.title}</h2>
                        <div className="flex items-center gap-2 text-emerald-400 text-sm">
                          <Building size={14} /> {selected.department}
                        </div>
                      </div>
                      <span className={`${JOB_TYPE_BADGE[selected.job_type] || 'badge-blue'}`}>
                        {JOB_TYPE_LABELS[selected.job_type]}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-4 text-sm text-white/50 mb-6 p-4 bg-white/3 rounded-xl">
                      <span className="flex items-center gap-1.5"><MapPin size={14} /> {selected.location}</span>
                      {selected.salary_range && <span className="flex items-center gap-1.5"><DollarSign size={14} /> {selected.salary_range}</span>}
                      {selected.deadline && (
                        <span className="flex items-center gap-1.5"><Calendar size={14} />
                          Deadline: {new Date(selected.deadline).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    <div className="mb-6">
                      <h4 className="text-white font-semibold mb-3">About the Role</h4>
                      <p className="text-white/60 text-sm leading-relaxed">{selected.description}</p>
                    </div>

                    {selected.requirements?.length > 0 && (
                      <div className="mb-6">
                        <h4 className="text-white font-semibold mb-3">Requirements</h4>
                        <ul className="space-y-2">
                          {selected.requirements.map((req: string, i: number) => (
                            <li key={i} className="flex items-start gap-2 text-white/60 text-sm">
                              <ChevronRight size={14} className="text-emerald-400 shrink-0 mt-0.5" />{req}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {selected.qualifications?.length > 0 && (
                      <div className="mb-6">
                        <h4 className="text-white font-semibold mb-3">Preferred Qualifications</h4>
                        <ul className="space-y-2">
                          {selected.qualifications.map((q: string, i: number) => (
                            <li key={i} className="flex items-start gap-2 text-white/60 text-sm">
                              <div className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 shrink-0" />{q}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="border-t border-white/10 pt-5">
                      <a
                        href={`mailto:careers@namasupply.om?subject=Application: ${selected.title}`}
                        className="btn-primary w-full flex items-center justify-center gap-2"
                      >
                        Apply Now <ChevronRight size={18} />
                      </a>
                      <p className="text-white/30 text-xs text-center mt-3">
                        Send your CV and certificate(s) to careers@namasupply.om
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="glass-card p-16 text-center">
                    <Briefcase size={48} className="text-white/20 mx-auto mb-4" />
                    <p className="text-white/50">Select a position to view details</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
