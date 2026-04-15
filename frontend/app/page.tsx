'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { coursesApi, jobsApi } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';
import {
  Zap, BookOpen, Award, Users, ArrowRight, CheckCircle,
  ChevronRight, Play, Shield, Globe, Target, Lightbulb,
  Briefcase, Star, TrendingUp, Menu, X, Phone, Mail, MapPin
} from 'lucide-react';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Courses', href: '#courses' },
  { label: 'Vision', href: '#vision' },
  { label: 'Jobs', href: '#jobs' },
  { label: 'Contact', href: '#contact' },
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [courses, setCourses] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [scrolled, setScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(isAuthenticated());
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    coursesApi.list({ featured: true }).then(r => setCourses(r.data.slice(0, 3))).catch(() => {});
    jobsApi.list().then(r => setJobs(r.data.slice(0, 3))).catch(() => {});
  }, []);

  const stats = [
    { label: 'Certified Professionals', value: '2,400+', icon: Award },
    { label: 'Training Courses', value: '50+', icon: BookOpen },
    { label: 'Industry Experts', value: '30+', icon: Users },
    { label: 'Course Completion Rate', value: '94%', icon: TrendingUp },
  ];

  const features = [
    { icon: Zap, title: 'Expert-Led Training', desc: 'Learn from NAMA Supply engineers with decades of real-world experience in Oman\'s power sector.' },
    { icon: Award, title: 'Verified Certificates', desc: 'Earn industry-recognized certificates with unique verification numbers trusted by employers.' },
    { icon: Shield, title: 'AI-Powered Assessments', desc: 'Intelligent quizzes with instant feedback and detailed explanations to accelerate learning.' },
    { icon: Briefcase, title: 'Career Opportunities', desc: 'Certified graduates gain direct access to exclusive job openings within NAMA Supply.' },
    { icon: Globe, title: 'Learn Anywhere', desc: 'Fully online platform accessible from any device, allowing flexible self-paced learning.' },
    { icon: Target, title: 'Structured Programs', desc: 'Curated learning paths from beginner to advanced, covering the full energy sector.' },
  ];

  const levelBadge: Record<string, string> = {
    Beginner: 'badge-green',
    Intermediate: 'badge-blue',
    Advanced: 'badge-amber',
  };

  const jobTypeBadge: Record<string, string> = {
    full_time: 'badge-blue',
    part_time: 'badge-green',
    contract: 'badge-amber',
    internship: 'badge-red',
  };

  const jobTypeLabel: Record<string, string> = {
    full_time: 'Full Time',
    part_time: 'Part Time',
    contract: 'Contract',
    internship: 'Internship',
  };

  return (
    <div className="bg-[#020817] min-h-screen">
      {/* ── Navbar ── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#020817]/90 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-black/20' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary-gradient flex items-center justify-center glow-blue">
                <Zap size={18} className="text-white" />
              </div>
              <div>
                <span className="font-bold text-white text-sm">NAMA Supply</span>
                <p className="text-sky-400 text-xs leading-none">Training Platform</p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              {NAV_LINKS.map(l => (
                <a key={l.label} href={l.href} className="text-white/70 hover:text-white text-sm font-medium transition-colors">
                  {l.label}
                </a>
              ))}
            </div>

            {/* CTA */}
            <div className="hidden md:flex items-center gap-3">
              {isLoggedIn ? (
                <Link href="/dashboard" className="btn-primary text-sm py-2">
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link href="/auth/login" className="text-white/70 hover:text-white text-sm font-medium transition-colors px-4 py-2">
                    Sign In
                  </Link>
                  <Link href="/auth/register" className="btn-primary text-sm py-2">
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-white/70 hover:text-white">
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        {menuOpen && (
          <div className="md:hidden bg-[#0F172A]/95 backdrop-blur-xl border-b border-white/10 px-4 py-4 space-y-3">
            {NAV_LINKS.map(l => (
              <a key={l.label} href={l.href} onClick={() => setMenuOpen(false)}
                className="block text-white/70 hover:text-white py-2 text-sm font-medium">
                {l.label}
              </a>
            ))}
            <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
              <Link href="/auth/login" className="btn-secondary text-center text-sm">Sign In</Link>
              <Link href="/auth/register" className="btn-primary text-center text-sm">Get Started</Link>
            </div>
          </div>
        )}
      </nav>

      {/* ── Hero ── */}
      <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-grid">
        {/* Background blobs */}
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <div className="badge-blue inline-flex mb-6 animate-pulse-slow">
                <Zap size={12} /> Oman's Premier Energy Training Platform
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                Power Your{' '}
                <span className="text-gradient-blue">Career</span>{' '}
                in Energy & Electricity
              </h1>
              <p className="text-white/60 text-lg mb-8 max-w-xl mx-auto lg:mx-0">
                Gain industry-recognized certifications, master cutting-edge technologies,
                and unlock career opportunities in Oman's growing energy sector with NAMA Supply.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link href="/auth/register" className="btn-primary flex items-center justify-center gap-2 text-base">
                  Start Learning Free <ArrowRight size={18} />
                </Link>
                <a href="#courses" className="btn-secondary flex items-center justify-center gap-2 text-base">
                  <Play size={16} /> Explore Courses
                </a>
              </div>
              <div className="flex flex-wrap gap-4 mt-8 justify-center lg:justify-start">
                {['No Credit Card Required', 'Industry-Certified', 'Job Placement Support'].map(t => (
                  <div key={t} className="flex items-center gap-2 text-white/50 text-sm">
                    <CheckCircle size={14} className="text-emerald-400" /> {t}
                  </div>
                ))}
              </div>
            </div>

            {/* Hero visual */}
            <div className="hidden lg:flex justify-center">
              <div className="relative w-full max-w-md">
                <div className="glass-card p-6 space-y-4 animate-float">
                  {/* Mock dashboard card */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-primary-gradient flex items-center justify-center text-white font-bold text-sm">AK</div>
                    <div>
                      <p className="text-white text-sm font-medium">Ahmed Al-Kindi</p>
                      <p className="text-white/40 text-xs">Student · Electrical Engineer</p>
                    </div>
                    <div className="ml-auto badge-green text-xs">Active</div>
                  </div>
                  <div className="space-y-3">
                    {[
                      { course: 'Electrical Safety', progress: 85, color: 'bg-sky-400' },
                      { course: 'Power Distribution', progress: 60, color: 'bg-emerald-400' },
                      { course: 'Renewable Energy', progress: 40, color: 'bg-amber-400' },
                    ].map(c => (
                      <div key={c.course}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-white/70">{c.course}</span>
                          <span className="text-white/50">{c.progress}%</span>
                        </div>
                        <div className="progress-bar">
                          <div className={`h-full rounded-full ${c.color}`} style={{ width: `${c.progress}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-emerald-400 text-xs">
                      <Award size={14} /> 2 Certificates Earned
                    </div>
                    <div className="text-white/40 text-xs">Updated today</div>
                  </div>
                </div>

                {/* Floating badges */}
                <div className="absolute -top-4 -right-4 glass-card px-3 py-2 flex items-center gap-2">
                  <Star size={14} className="text-amber-400 fill-amber-400" />
                  <span className="text-white text-xs font-medium">4.9/5 Rating</span>
                </div>
                <div className="absolute -bottom-4 -left-4 glass-card px-3 py-2 flex items-center gap-2">
                  <Users size={14} className="text-sky-400" />
                  <span className="text-white text-xs font-medium">2,400+ Graduates</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-16 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label} className="glass-card p-6 text-center">
                <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-sky-500/20 flex items-center justify-center">
                  <Icon size={22} className="text-sky-400" />
                </div>
                <div className="text-3xl font-bold text-white mb-1">{value}</div>
                <div className="text-white/50 text-sm">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── About ── */}
      <section id="about" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="badge-blue inline-flex mb-4"><Lightbulb size={12} /> About NAMA Supply</div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                Building the Energy Workforce of{' '}
                <span className="text-gradient-blue">Tomorrow</span>
              </h2>
              <p className="text-white/60 mb-6">
                NAMA Supply is Oman's leading electricity distribution company, responsible for delivering reliable
                power to millions of customers. Our Training & Certification Platform reflects our commitment
                to developing world-class human capital for the energy sector.
              </p>
              <p className="text-white/60 mb-8">
                From foundational electrical safety to advanced smart grid technologies, our courses are
                designed by industry practitioners and validated against international standards including
                IEC, IEEE, and Omani Regulatory Authority requirements.
              </p>
              <div className="space-y-4">
                {[
                  'Structured learning paths aligned with NAMA Supply job requirements',
                  'Courses developed by active field engineers and technical experts',
                  'Certificates recognized across the Gulf electricity sector',
                  'Direct pipeline to employment within NAMA Supply',
                ].map(item => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle size={18} className="text-emerald-400 mt-0.5 shrink-0" />
                    <span className="text-white/70 text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {features.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="glass-card-hover p-5">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/20 flex items-center justify-center mb-3">
                    <Icon size={18} className="text-sky-400" />
                  </div>
                  <h4 className="text-white font-semibold text-sm mb-2">{title}</h4>
                  <p className="text-white/50 text-xs leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Courses ── */}
      <section id="courses" className="py-24 bg-white/2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="badge-blue inline-flex mb-4"><BookOpen size={12} /> Featured Courses</div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Expert Training <span className="text-gradient-blue">Programs</span>
            </h2>
            <p className="text-white/50 max-w-2xl mx-auto">
              From foundational safety to advanced technology — build the skills Oman's energy sector needs.
            </p>
          </div>

          {courses.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
              {courses.map((course: any) => (
                <div key={course.id} className="glass-card-hover overflow-hidden group">
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={course.thumbnail_url || 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800'}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#020817] via-transparent to-transparent" />
                    <div className="absolute top-3 left-3">
                      <span className={levelBadge[course.level] || 'badge-blue'}>{course.level}</span>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="text-sky-400 text-xs font-medium mb-2">{course.category}</div>
                    <h3 className="text-white font-bold mb-2 line-clamp-2">{course.title}</h3>
                    <p className="text-white/50 text-sm mb-4 line-clamp-2">{course.short_description || course.description}</p>
                    <div className="flex items-center justify-between text-xs text-white/40 mb-4">
                      <span>{course.duration}h · {course.instructor}</span>
                      <span>{course.total_enrolled} enrolled</span>
                    </div>
                    <Link href={`/courses/${course.id}`} className="btn-primary w-full text-sm text-center block">
                      View Course
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6 mb-10">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="glass-card overflow-hidden">
                  <div className="h-44 bg-white/5 shimmer" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-white/5 rounded shimmer" />
                    <div className="h-4 bg-white/5 rounded w-3/4 shimmer" />
                    <div className="h-10 bg-white/5 rounded shimmer" />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center">
            <Link href="/courses" className="btn-secondary inline-flex items-center gap-2">
              View All Courses <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Vision & Mission ── */}
      <section id="vision" className="py-24 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-sky-500/30 to-transparent" />
        <div className="absolute inset-0 bg-grid opacity-50 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <div className="badge-amber inline-flex mb-4"><Target size={12} /> Our Direction</div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Mission, Vision & <span className="text-gradient-blue">Values</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: 'Our Mission',
                icon: Target,
                color: 'sky',
                content: 'To develop highly competent electricity and energy professionals who drive sustainable development in Oman, through structured, world-class training programs that meet the highest industry standards.'
              },
              {
                title: 'Our Vision',
                icon: Lightbulb,
                color: 'amber',
                content: 'To be the region\'s foremost center of excellence for energy sector education — creating a talent pipeline that powers Oman\'s Vision 2040 energy transformation and beyond.'
              },
              {
                title: 'Our Values',
                icon: Shield,
                color: 'emerald',
                content: 'Excellence in every training module. Integrity in certification. Innovation in learning methods. Safety above all. And a deep commitment to Oman\'s sustainable energy future.'
              },
            ].map(({ title, icon: Icon, color, content }) => (
              <div key={title} className={`glass-card p-8 border-t-2 border-${color}-500/50 text-center`}>
                <div className={`w-14 h-14 mx-auto mb-5 rounded-2xl bg-${color}-500/20 flex items-center justify-center`}>
                  <Icon size={24} className={`text-${color}-400`} />
                </div>
                <h3 className="text-white font-bold text-xl mb-4">{title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{content}</p>
              </div>
            ))}
          </div>

          {/* Planning/Timeline */}
          <div className="mt-16">
            <h3 className="text-2xl font-bold text-center mb-10 text-white">
              Strategic <span className="text-gradient-blue">Plan 2024–2030</span>
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { year: '2024', title: 'Platform Launch', items: ['Core LMS deployment', 'First 10 courses live', 'Admin certification system'] },
                { year: '2025', title: 'Expansion', items: ['50+ courses available', 'Mobile app launch', 'AI assessment tools'] },
                { year: '2027', title: 'Regional Reach', items: ['GCC partnership program', '10,000+ graduates', 'VR training modules'] },
                { year: '2030', title: 'Excellence Hub', items: ['Regional training center', 'International accreditation', 'Research collaborations'] },
              ].map(({ year, title, items }) => (
                <div key={year} className="glass-card p-5">
                  <div className="text-sky-400 font-bold text-2xl mb-1">{year}</div>
                  <div className="text-white font-semibold mb-3">{title}</div>
                  <ul className="space-y-2">
                    {items.map(item => (
                      <li key={item} className="flex items-start gap-2 text-white/50 text-xs">
                        <div className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Jobs ── */}
      <section id="jobs" className="py-24 bg-white/2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="badge-green inline-flex mb-4"><Briefcase size={12} /> Career Opportunities</div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Join the <span className="text-gradient-green">NAMA Supply</span> Team
            </h2>
            <p className="text-white/50 max-w-2xl mx-auto">
              Certified graduates gain access to exclusive openings. Power your career with one of Oman's most impactful organizations.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
            {jobs.length > 0 ? jobs.map((job: any) => (
              <div key={job.id} className="glass-card-hover p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                    <Briefcase size={18} className="text-emerald-400" />
                  </div>
                  <span className={jobTypeBadge[job.job_type] || 'badge-blue'}>{jobTypeLabel[job.job_type] || job.job_type}</span>
                </div>
                <h3 className="text-white font-bold mb-1">{job.title}</h3>
                <p className="text-sky-400 text-sm mb-2">{job.department}</p>
                <p className="text-white/50 text-sm mb-4 line-clamp-2">{job.description}</p>
                <div className="flex items-center justify-between text-xs text-white/40 mb-4">
                  <span className="flex items-center gap-1"><MapPin size={12} /> {job.location}</span>
                  {job.salary_range && <span>{job.salary_range}</span>}
                </div>
                <Link href={`/jobs/${job.id}`} className="btn-secondary w-full text-sm text-center block">
                  View Details
                </Link>
              </div>
            )) : (
              [...Array(3)].map((_, i) => (
                <div key={i} className="glass-card p-6 space-y-3">
                  <div className="h-10 w-10 bg-white/5 rounded-xl shimmer" />
                  <div className="h-5 bg-white/5 rounded shimmer" />
                  <div className="h-4 bg-white/5 rounded w-1/2 shimmer" />
                  <div className="h-10 bg-white/5 rounded shimmer" />
                </div>
              ))
            )}
          </div>

          <div className="text-center">
            <Link href="/jobs" className="btn-secondary inline-flex items-center gap-2">
              View All Openings <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-card p-10 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-sky-500/50 to-transparent" />
            <div className="absolute inset-0 bg-sky-500/5 pointer-events-none" />
            <div className="relative z-10">
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary-gradient flex items-center justify-center glow-blue">
                <Zap size={28} className="text-white" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Ready to <span className="text-gradient-blue">Power Up</span> Your Career?
              </h2>
              <p className="text-white/60 mb-8 max-w-2xl mx-auto">
                Join thousands of energy professionals who have advanced their careers through NAMA Supply's
                certified training programs. Your journey starts with a single click.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/auth/register" className="btn-primary flex items-center justify-center gap-2">
                  Create Free Account <ArrowRight size={18} />
                </Link>
                <Link href="/courses" className="btn-secondary flex items-center justify-center gap-2">
                  Browse Courses
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Contact ── */}
      <section id="contact" className="py-24 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16">
            <div>
              <div className="badge-blue inline-flex mb-4"><Mail size={12} /> Contact Us</div>
              <h2 className="text-3xl font-bold mb-4 text-white">
                Get in <span className="text-gradient-blue">Touch</span>
              </h2>
              <p className="text-white/60 mb-8">
                Have questions about our programs or certification process? Our team is ready to help.
              </p>
              <div className="space-y-5">
                {[
                  { icon: Mail, label: 'Email', value: 'training@namasupply.om' },
                  { icon: Phone, label: 'Phone', value: '+968 2484 0000' },
                  { icon: MapPin, label: 'Address', value: 'NAMA Supply HQ, Al-Khuwair, Muscat, Oman' },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-sky-500/20 flex items-center justify-center shrink-0">
                      <Icon size={18} className="text-sky-400" />
                    </div>
                    <div>
                      <p className="text-white/40 text-xs mb-0.5">{label}</p>
                      <p className="text-white font-medium">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-8">
              <h3 className="text-white font-bold text-xl mb-6">Send a Message</h3>
              <form className="space-y-4" onSubmit={e => e.preventDefault()}>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-white/50 text-xs mb-2 block">First Name</label>
                    <input type="text" placeholder="Ahmed" className="input-glass" />
                  </div>
                  <div>
                    <label className="text-white/50 text-xs mb-2 block">Last Name</label>
                    <input type="text" placeholder="Al-Rashdi" className="input-glass" />
                  </div>
                </div>
                <div>
                  <label className="text-white/50 text-xs mb-2 block">Email</label>
                  <input type="email" placeholder="ahmed@example.com" className="input-glass" />
                </div>
                <div>
                  <label className="text-white/50 text-xs mb-2 block">Subject</label>
                  <input type="text" placeholder="Course inquiry" className="input-glass" />
                </div>
                <div>
                  <label className="text-white/50 text-xs mb-2 block">Message</label>
                  <textarea rows={4} placeholder="How can we help you?" className="input-glass resize-none" />
                </div>
                <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                  Send Message <ArrowRight size={18} />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-[#020817] border-t border-white/10 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-xl bg-primary-gradient flex items-center justify-center">
                  <Zap size={18} className="text-white" />
                </div>
                <div>
                  <p className="font-bold text-white text-sm">NAMA Supply</p>
                  <p className="text-sky-400 text-xs">Training Platform</p>
                </div>
              </div>
              <p className="text-white/40 text-sm">
                Empowering Oman's energy workforce through professional training and certification.
              </p>
            </div>
            {[
              { title: 'Platform', links: ['Courses', 'Certifications', 'Assessments', 'Job Board'] },
              { title: 'Company', links: ['About NAMA', 'Mission & Vision', 'Strategic Plan', 'Careers'] },
              { title: 'Support', links: ['Help Center', 'Contact Us', 'Privacy Policy', 'Terms of Use'] },
            ].map(({ title, links }) => (
              <div key={title}>
                <h4 className="text-white font-semibold text-sm mb-4">{title}</h4>
                <ul className="space-y-2">
                  {links.map(l => (
                    <li key={l}>
                      <a href="#" className="text-white/40 text-sm hover:text-white/70 transition-colors">{l}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-white/30 text-sm">© 2024 NAMA Supply SAOC. All rights reserved.</p>
            <p className="text-white/30 text-sm">Built for Oman's Energy Future</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
