'use client';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import {
  Zap, Target, Lightbulb, Shield, Users, Award, Globe,
  TrendingUp, CheckCircle, BookOpen, ArrowRight, Star
} from 'lucide-react';

export default function AboutPage() {
  const leadership = [
    { name: 'H.E. Abdullah Al-Rawas', role: 'CEO, NAMA Supply', initials: 'AR' },
    { name: 'Dr. Khalid Al-Balushi', role: 'Head of Training & Development', initials: 'KB' },
    { name: 'Eng. Sara Al-Zadjali', role: 'Director of Certification', initials: 'SZ' },
    { name: 'Eng. Ahmed Al-Rashdi', role: 'Lead Safety Instructor', initials: 'AR' },
  ];

  const milestones = [
    { year: '2008', event: 'NAMA Supply established as Oman\'s primary distribution company' },
    { year: '2015', event: 'First internal training program launched for 500+ employees' },
    { year: '2019', event: 'Partnership with Sultan Qaboos University for technical curricula' },
    { year: '2022', event: 'ISO 9001 certification for Training Management System' },
    { year: '2024', event: 'Digital Training & Certification Platform launched nationally' },
    { year: '2025', event: 'Target: 5,000 certified professionals in the energy sector' },
  ];

  const values = [
    { icon: Shield, title: 'Safety First', desc: 'Every training program begins and ends with safety — the non-negotiable foundation of our industry.' },
    { icon: Star, title: 'Excellence', desc: 'We set the highest standards for content quality, instructors, and learner outcomes.' },
    { icon: Globe, title: 'Sustainability', desc: 'Our programs champion Oman\'s green energy transition and Vision 2040 sustainability goals.' },
    { icon: Users, title: 'Inclusion', desc: 'Accessible training for all — from fresh graduates to veteran engineers across Oman.' },
    { icon: Target, title: 'Impact', desc: 'We measure success by the careers transformed and the reliability of Oman\'s power grid.' },
    { icon: Lightbulb, title: 'Innovation', desc: 'Embracing AI, VR, and digital tools to deliver training that matches today\'s energy sector.' },
  ];

  return (
    <div className="min-h-screen bg-[#020817]">
      <Navbar />
      <div className="pt-20">
        {/* Hero */}
        <div className="relative py-20 overflow-hidden">
          <div className="absolute inset-0 bg-grid opacity-30" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-sky-500/5 rounded-full blur-3xl" />
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-primary-gradient flex items-center justify-center glow-blue">
              <Zap size={36} className="text-white" />
            </div>
            <div className="badge-blue inline-flex mb-4">NAMA Supply</div>
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6">
              About the <span className="text-gradient-blue">Training Platform</span>
            </h1>
            <p className="text-white/60 text-lg leading-relaxed max-w-3xl mx-auto">
              The NAMA Supply Training & Certification Platform is Oman's premier digital learning environment
              for electricity and energy professionals. We bridge the gap between academic knowledge and
              the operational realities of Oman's power sector.
            </p>
          </div>
        </div>

        {/* Mission & Vision */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div className="glass-card p-8 border-t-2 border-sky-500/50">
              <div className="w-12 h-12 rounded-xl bg-sky-500/20 flex items-center justify-center mb-5">
                <Target size={22} className="text-sky-400" />
              </div>
              <h2 className="text-white font-bold text-2xl mb-4">Our Mission</h2>
              <p className="text-white/60 leading-relaxed">
                To develop highly competent electricity and energy professionals who drive sustainable
                development in Oman through structured, world-class training programs meeting the highest
                international and Omani industry standards.
              </p>
            </div>
            <div className="glass-card p-8 border-t-2 border-amber-500/50">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center mb-5">
                <Lightbulb size={22} className="text-amber-400" />
              </div>
              <h2 className="text-white font-bold text-2xl mb-4">Our Vision</h2>
              <p className="text-white/60 leading-relaxed">
                To be the region's foremost center of excellence for energy sector education — creating a
                sustainable talent pipeline that powers Oman's Vision 2040 energy transformation and builds
                a knowledge-based economy for the Sultanate.
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
            {[
              { icon: Users, value: '2,400+', label: 'Certified Professionals', color: 'sky' },
              { icon: BookOpen, value: '50+', label: 'Active Courses', color: 'emerald' },
              { icon: Award, value: '98%', label: 'Employer Satisfaction', color: 'amber' },
              { icon: TrendingUp, value: '94%', label: 'Course Completion', color: 'purple' },
            ].map(({ icon: Icon, value, label, color }) => (
              <div key={label} className="glass-card p-6 text-center">
                <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-${color}-500/20 flex items-center justify-center`}>
                  <Icon size={20} className={`text-${color}-400`} />
                </div>
                <div className="text-3xl font-bold text-white mb-1">{value}</div>
                <div className="text-white/50 text-xs">{label}</div>
              </div>
            ))}
          </div>

          {/* Values */}
          <div className="mb-16">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-white mb-3">Our <span className="text-gradient-blue">Core Values</span></h2>
              <p className="text-white/50">The principles that guide every course, every assessment, every certificate.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {values.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="glass-card-hover p-6">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/20 flex items-center justify-center mb-4">
                    <Icon size={18} className="text-sky-400" />
                  </div>
                  <h3 className="text-white font-bold mb-2">{title}</h3>
                  <p className="text-white/50 text-sm leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div className="mb-16">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-white mb-3">Our <span className="text-gradient-blue">Journey</span></h2>
              <p className="text-white/50">From a single training room to Oman's leading energy education platform.</p>
            </div>
            <div className="relative">
              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-sky-500/20 hidden md:block" />
              <div className="space-y-8">
                {milestones.map((m, i) => (
                  <div key={m.year} className={`relative flex flex-col md:flex-row items-center gap-4 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                    <div className={`flex-1 ${i % 2 === 0 ? 'md:text-right' : 'md:text-left'}`}>
                      <div className="glass-card p-5 inline-block max-w-sm">
                        <div className="text-sky-400 font-bold text-lg mb-1">{m.year}</div>
                        <p className="text-white/70 text-sm">{m.event}</p>
                      </div>
                    </div>
                    <div className="absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-sky-500 border-4 border-[#020817] z-10 hidden md:block" />
                    <div className="flex-1" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Leadership */}
          <div className="mb-16">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-white mb-3">Platform <span className="text-gradient-blue">Leadership</span></h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {leadership.map(({ name, role, initials }) => (
                <div key={name} className="glass-card p-6 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary-gradient flex items-center justify-center text-white font-bold text-xl">
                    {initials}
                  </div>
                  <p className="text-white font-semibold">{name}</p>
                  <p className="text-white/50 text-sm mt-1">{role}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Accreditations */}
          <div className="glass-card p-8 mb-16">
            <h2 className="text-white font-bold text-2xl mb-6 text-center">Accreditations & Standards</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { title: 'IEEE Standards Aligned', desc: 'Courses follow IEEE electrical engineering standards' },
                { title: 'IEC Compliant', desc: 'International Electrotechnical Commission guidelines' },
                { title: 'Omani ERA Approved', desc: 'Electricity Regulatory Authority certification' },
                { title: 'ISO 9001:2015', desc: 'Quality Management System certified' },
                { title: 'ECITB Recognized', desc: 'Engineering Construction Industry Training Board' },
                { title: 'Vision 2040 Aligned', desc: 'Supporting Oman\'s national development goals' },
              ].map(({ title, desc }) => (
                <div key={title} className="flex items-start gap-3 p-4 rounded-xl bg-white/3">
                  <CheckCircle size={18} className="text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-white font-medium text-sm">{title}</p>
                    <p className="text-white/50 text-xs mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="glass-card p-10 text-center">
            <h2 className="text-2xl font-bold text-white mb-4">Ready to Join Our Community?</h2>
            <p className="text-white/50 mb-6 max-w-xl mx-auto">
              Start your professional development journey today with free access to our foundational courses.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/register" className="btn-primary flex items-center justify-center gap-2">
                Get Started Free <ArrowRight size={18} />
              </Link>
              <Link href="/courses" className="btn-secondary flex items-center justify-center gap-2">
                Browse Courses
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
