'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { authApi } from '@/lib/api';
import { logout, isAuthenticated, getUserRole } from '@/lib/auth';
import {
  Zap, LayoutDashboard, BookOpen, Award, Briefcase, Info,
  LogOut, User, Shield, Menu, X, Bell, ChevronDown
} from 'lucide-react';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isAuthenticated()) {
      authApi.me().then(r => setUser(r.data)).catch(() => setUser(null));
    }
  }, [pathname]);

  const navLinks = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Courses', href: '/courses', icon: BookOpen },
    { label: 'Certificates', href: '/certificates', icon: Award },
    { label: 'Jobs', href: '/jobs', icon: Briefcase },
    { label: 'About', href: '/about', icon: Info },
  ];

  if (user?.role === 'admin') {
    navLinks.push({ label: 'Admin', href: '/admin', icon: Shield });
  }

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#020817]/90 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-black/20' : 'bg-[#020817]/70 backdrop-blur-md border-b border-white/5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-primary-gradient flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-white text-xs leading-tight">NAMA Supply</p>
              <p className="text-sky-400 text-[10px] leading-tight">Training Platform</p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ label, href, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${pathname?.startsWith(href) ? 'bg-sky-500/20 text-sky-400' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 glass-card px-3 py-1.5 hover:bg-white/10 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-primary-gradient flex items-center justify-center text-white text-xs font-bold">
                    {user.first_name?.[0]}{user.last_name?.[0]}
                  </div>
                  <span className="text-white text-sm font-medium hidden sm:block">{user.first_name}</span>
                  <ChevronDown size={14} className="text-white/40" />
                </button>

                {dropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
                    <div className="absolute right-0 mt-2 w-52 glass-card py-2 z-20 shadow-xl shadow-black/30">
                      <div className="px-4 py-3 border-b border-white/10">
                        <p className="text-white font-medium text-sm">{user.first_name} {user.last_name}</p>
                        <p className="text-white/40 text-xs truncate">{user.email}</p>
                        <span className={`mt-1 inline-flex badge text-[10px] ${user.role === 'admin' ? 'badge-amber' : 'badge-blue'}`}>
                          {user.role}
                        </span>
                      </div>
                      <Link href="/dashboard" onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-white/70 hover:text-white hover:bg-white/5 text-sm transition-colors">
                        <LayoutDashboard size={14} /> Dashboard
                      </Link>
                      {user.role === 'admin' && (
                        <Link href="/admin" onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-white/70 hover:text-white hover:bg-white/5 text-sm transition-colors">
                          <Shield size={14} /> Admin Panel
                        </Link>
                      )}
                      <button
                        onClick={() => { setDropdownOpen(false); logout(); }}
                        className="flex items-center gap-2 px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/5 text-sm transition-colors w-full"
                      >
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link href="/auth/login" className="text-white/60 hover:text-white text-sm px-3 py-2 transition-colors">
                  Sign In
                </Link>
                <Link href="/auth/register" className="btn-primary text-sm py-2">
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-white/70 hover:text-white p-1">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-[#0F172A]/95 backdrop-blur-xl border-b border-white/10">
          <div className="px-4 py-3 space-y-1">
            {navLinks.map(({ label, href, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${pathname?.startsWith(href) ? 'bg-sky-500/20 text-sky-400' : 'text-white/70 hover:text-white hover:bg-white/5'}`}
              >
                <Icon size={16} />{label}
              </Link>
            ))}
            {!user && (
              <div className="pt-2 border-t border-white/10 space-y-2">
                <Link href="/auth/login" onClick={() => setMenuOpen(false)} className="btn-secondary w-full text-center text-sm block">Sign In</Link>
                <Link href="/auth/register" onClick={() => setMenuOpen(false)} className="btn-primary w-full text-center text-sm block">Get Started</Link>
              </div>
            )}
            {user && (
              <button onClick={() => { setMenuOpen(false); logout(); }}
                className="flex items-center gap-2 text-red-400 hover:text-red-300 px-3 py-2.5 text-sm w-full">
                <LogOut size={16} /> Sign Out
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
