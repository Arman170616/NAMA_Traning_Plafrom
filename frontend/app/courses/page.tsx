'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { coursesApi } from '@/lib/api';
import { BookOpen, Search, Filter, Clock, Users, ChevronRight, Star } from 'lucide-react';

const CATEGORIES = ['All', 'Safety', 'Technical', 'Renewable Energy', 'Technology', 'Management'];
const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function CoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    coursesApi.list().then(r => { setCourses(r.data); setFiltered(r.data); }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = courses;
    if (search) result = result.filter(c => c.title.toLowerCase().includes(search.toLowerCase()));
    if (category !== 'All') result = result.filter(c => c.category === category);
    if (level !== 'All') result = result.filter(c => c.level === level);
    setFiltered(result);
  }, [search, category, level, courses]);

  const levelBadge: Record<string, string> = { Beginner: 'badge-green', Intermediate: 'badge-blue', Advanced: 'badge-amber' };
  const levelColor: Record<string, string> = { Beginner: 'text-emerald-400', Intermediate: 'text-sky-400', Advanced: 'text-amber-400' };

  return (
    <div className="min-h-screen bg-[#020817]">
      <Navbar />
      <div className="pt-20">
        {/* Header */}
        <div className="bg-[#0F172A]/50 border-b border-white/5 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="badge-blue inline-flex mb-4"><BookOpen size={12} /> Course Catalog</div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Professional Training <span className="text-gradient-blue">Programs</span>
            </h1>
            <p className="text-white/50 max-w-2xl mx-auto mb-8">
              Explore our comprehensive catalog of courses designed for Oman's electricity and energy sector.
            </p>
            {/* Search */}
            <div className="max-w-lg mx-auto relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="text"
                placeholder="Search courses..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input-glass pl-12 text-base py-4 w-full"
              />
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Filters */}
          <div className="flex flex-wrap gap-6 mb-8">
            <div>
              <p className="text-white/40 text-xs mb-2">Category</p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(c => (
                  <button key={c} onClick={() => setCategory(c)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${category === c ? 'bg-sky-500 text-white' : 'glass-card text-white/60 hover:text-white hover:bg-white/10'}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-white/40 text-xs mb-2">Level</p>
              <div className="flex flex-wrap gap-2">
                {LEVELS.map(l => (
                  <button key={l} onClick={() => setLevel(l)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${level === l ? 'bg-sky-500 text-white' : 'glass-card text-white/60 hover:text-white hover:bg-white/10'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-white/50 text-sm">{filtered.length} course{filtered.length !== 1 ? 's' : ''} found</p>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="glass-card overflow-hidden">
                  <div className="h-44 bg-white/5 shimmer" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-white/5 rounded shimmer w-1/3" />
                    <div className="h-5 bg-white/5 rounded shimmer" />
                    <div className="h-4 bg-white/5 rounded shimmer w-2/3" />
                    <div className="h-10 bg-white/5 rounded shimmer mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="glass-card p-16 text-center">
              <BookOpen size={48} className="text-white/20 mx-auto mb-4" />
              <p className="text-white/50 text-lg mb-2">No courses found</p>
              <p className="text-white/30 text-sm">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((course: any) => (
                <div key={course.id} className="glass-card-hover overflow-hidden group flex flex-col">
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={course.thumbnail_url || 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800'}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#020817] via-[#020817]/30 to-transparent" />
                    {course.is_featured && (
                      <div className="absolute top-3 right-3 badge-amber">
                        <Star size={10} className="fill-amber-400" /> Featured
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <span className={levelBadge[course.level] || 'badge-blue'}>{course.level}</span>
                    </div>
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <div className="text-sky-400 text-xs font-medium mb-2">{course.category}</div>
                    <h3 className="text-white font-bold mb-2 leading-snug">{course.title}</h3>
                    <p className="text-white/50 text-sm mb-4 line-clamp-2 flex-1">
                      {course.short_description || course.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-white/40 mb-4 border-t border-white/5 pt-4">
                      <span className="flex items-center gap-1"><Clock size={12} /> {course.duration}h</span>
                      <span className="flex items-center gap-1"><BookOpen size={12} /> {course.total_modules} modules</span>
                      <span className="flex items-center gap-1"><Users size={12} /> {course.total_enrolled} enrolled</span>
                    </div>
                    <div className="text-white/40 text-xs mb-4">by {course.instructor}</div>
                    <Link href={`/courses/${course.id}`} className="btn-primary w-full text-sm text-center block">
                      View Course
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
