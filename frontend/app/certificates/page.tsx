'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { certificatesApi, enrollmentsApi } from '@/lib/api';
import { authApi } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';
import toast from 'react-hot-toast';
import { Award, Download, Share2, CheckCircle, Search, ExternalLink, Shield, Zap } from 'lucide-react';

export default function CertificatesPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<any>(null);
  const [verifying, setVerifying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [issuing, setIssuing] = useState<number | null>(null);
  const [completedEnrollments, setCompletedEnrollments] = useState<any[]>([]);

  useEffect(() => {
    if (!isAuthenticated()) { router.replace('/auth/login'); return; }
    Promise.all([authApi.me(), certificatesApi.myCertificates(), enrollmentsApi.myEnrollments()])
      .then(([u, c, e]) => {
        setUser(u.data);
        setCertificates(c.data);
        setCompletedEnrollments(e.data.filter((en: any) => en.status === 'completed'));
      })
      .finally(() => setLoading(false));
  }, []);

  const issueCertificate = async (courseId: number) => {
    setIssuing(courseId);
    try {
      await certificatesApi.issue(courseId);
      const res = await certificatesApi.myCertificates();
      setCertificates(res.data);
      toast.success('Certificate issued!');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Could not issue certificate');
    } finally { setIssuing(null); }
  };

  const verifyCert = async () => {
    if (!verifyInput.trim()) return;
    setVerifying(true);
    setVerifyResult(null);
    try {
      const res = await certificatesApi.verify(verifyInput.trim());
      setVerifyResult({ valid: true, ...res.data });
    } catch {
      setVerifyResult({ valid: false });
    } finally { setVerifying(false); }
  };

  const printCert = (cert: any) => {
    const w = window.open('', '_blank')!;
    w.document.write(`
      <!DOCTYPE html><html><head><title>Certificate - ${cert.course?.title}</title>
      <style>
        body { margin: 0; font-family: 'Georgia', serif; background: linear-gradient(135deg, #020817 0%, #0F172A 100%); color: white; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
        .cert { width: 900px; min-height: 600px; border: 3px solid rgba(14,165,233,0.5); border-radius: 20px; padding: 60px; text-align: center; background: linear-gradient(135deg, rgba(14,165,233,0.05) 0%, rgba(16,185,129,0.05) 100%); position: relative; }
        .logo { font-size: 24px; font-weight: bold; color: #0EA5E9; margin-bottom: 10px; }
        h1 { font-size: 42px; font-weight: bold; margin: 20px 0 10px; color: #F8FAFC; }
        .subtitle { color: rgba(255,255,255,0.6); font-size: 18px; margin-bottom: 30px; }
        .name { font-size: 36px; font-weight: bold; color: #0EA5E9; border-bottom: 2px solid rgba(14,165,233,0.3); display: inline-block; padding-bottom: 8px; margin: 20px 0; }
        .course { font-size: 22px; color: #F8FAFC; margin: 15px 0; }
        .details { color: rgba(255,255,255,0.5); font-size: 14px; margin-top: 20px; }
        .cert-no { font-size: 12px; color: rgba(255,255,255,0.3); margin-top: 30px; font-family: monospace; }
        .seal { width: 80px; height: 80px; border-radius: 50%; background: linear-gradient(135deg, #0EA5E9, #10B981); margin: 20px auto; display: flex; align-items: center; justify-content: center; font-size: 36px; }
        @media print { body { background: white; color: black; } .cert { border-color: #0EA5E9; } }
      </style></head><body>
      <div class="cert">
        <div class="logo">⚡ NAMA Supply Training Platform</div>
        <div class="seal">🎓</div>
        <h1>Certificate of Completion</h1>
        <div class="subtitle">This is to certify that</div>
        <div class="name">${cert.user?.first_name || user?.first_name} ${cert.user?.last_name || user?.last_name}</div>
        <div class="subtitle">has successfully completed</div>
        <div class="course">${cert.course?.title}</div>
        <div class="details">
          Issued on ${new Date(cert.issued_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}<br/>
          NAMA Supply Training & Certification Platform — Sultanate of Oman
        </div>
        <div class="cert-no">Certificate No: ${cert.certificate_number}</div>
      </div>
      </body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 500);
  };

  if (loading) return (
    <div className="min-h-screen bg-[#020817] flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin" />
    </div>
  );

  const certCourseIds = new Set(certificates.map(c => c.course_id));
  const pendingCerts = completedEnrollments.filter(e => !certCourseIds.has(e.course_id));

  return (
    <div className="min-h-screen bg-[#020817]">
      <Navbar />
      <div className="pt-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="py-8">
          <div className="badge-amber inline-flex mb-4"><Award size={12} /> Certifications</div>
          <h1 className="text-3xl font-bold text-white mb-2">My Certificates</h1>
          <p className="text-white/50">Industry-verified certificates earned through NAMA Supply training programs.</p>
        </div>

        {/* Verify section */}
        <div className="glass-card p-6 mb-8">
          <h3 className="text-white font-bold mb-2 flex items-center gap-2">
            <Shield size={18} className="text-sky-400" /> Verify a Certificate
          </h3>
          <p className="text-white/50 text-sm mb-4">Enter a certificate number to verify its authenticity.</p>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                value={verifyInput}
                onChange={e => setVerifyInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && verifyCert()}
                placeholder="e.g. NAMA-AB1C2D3E"
                className="input-glass pl-10"
              />
            </div>
            <button onClick={verifyCert} disabled={verifying} className="btn-primary px-5 text-sm disabled:opacity-50">
              {verifying ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Verify'}
            </button>
          </div>
          {verifyResult && (
            <div className={`mt-4 p-4 rounded-xl flex items-start gap-3 ${verifyResult.valid ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
              {verifyResult.valid ? (
                <><CheckCircle size={18} className="text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-emerald-400 font-semibold">✓ Valid Certificate</p>
                  <p className="text-white/60 text-sm">
                    Awarded to <strong>{verifyResult.user?.first_name} {verifyResult.user?.last_name}</strong> for
                    completing <strong>{verifyResult.course?.title}</strong>
                  </p>
                  <p className="text-white/40 text-xs mt-1">
                    Issued: {new Date(verifyResult.issued_at).toLocaleDateString()}
                  </p>
                </div></>
              ) : (
                <><ExternalLink size={18} className="text-red-400 shrink-0 mt-0.5" />
                <p className="text-red-400">Certificate not found or invalid</p></>
              )}
            </div>
          )}
        </div>

        {/* Pending certificates */}
        {pendingCerts.length > 0 && (
          <div className="mb-8">
            <h2 className="text-white font-bold text-lg mb-4">Ready to Issue</h2>
            <div className="space-y-3">
              {pendingCerts.map((e: any) => (
                <div key={e.id} className="glass-card p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                    <Award size={18} className="text-amber-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium text-sm">{e.course?.title}</p>
                    <p className="text-white/40 text-xs">Completed — Certificate pending</p>
                  </div>
                  <button
                    onClick={() => issueCertificate(e.course_id)}
                    disabled={issuing === e.course_id}
                    className="btn-primary text-sm py-2 disabled:opacity-50"
                  >
                    {issuing === e.course_id ? 'Issuing...' : 'Issue Certificate'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My certificates */}
        <div>
          <h2 className="text-white font-bold text-lg mb-5">Earned Certificates</h2>
          {certificates.length === 0 ? (
            <div className="glass-card p-16 text-center">
              <Award size={48} className="text-white/20 mx-auto mb-4" />
              <p className="text-white/50 text-lg mb-2">No certificates yet</p>
              <p className="text-white/30 text-sm mb-6">Complete a course and pass the assessment to earn your first certificate.</p>
              <a href="/courses" className="btn-primary inline-flex items-center gap-2 text-sm">
                Browse Courses
              </a>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {certificates.map((cert: any) => (
                <div key={cert.id} className="glass-card overflow-hidden group">
                  {/* Certificate preview */}
                  <div className="relative h-36 overflow-hidden bg-gradient-to-br from-sky-900/50 via-[#020817] to-emerald-900/30 p-5">
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-sky-500/50 to-transparent" />
                    <div className="flex items-center gap-2 mb-2">
                      <Zap size={14} className="text-sky-400" />
                      <span className="text-sky-400 text-xs font-bold">NAMA Supply</span>
                    </div>
                    <div className="text-white font-bold text-sm mb-1">Certificate of Completion</div>
                    <div className="text-white/80 text-xs mb-1">
                      {user?.first_name} {user?.last_name}
                    </div>
                    <div className="text-sky-400 text-xs font-medium line-clamp-1">{cert.course?.title}</div>
                    <div className="absolute bottom-3 right-3">
                      <div className="w-8 h-8 rounded-full bg-amber-500/30 flex items-center justify-center">
                        <Award size={14} className="text-amber-400" />
                      </div>
                    </div>
                  </div>
                  {/* Details */}
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle size={14} className="text-emerald-400" />
                      <span className="text-emerald-400 text-xs font-semibold">Verified Certificate</span>
                    </div>
                    <p className="text-white font-semibold text-sm mb-1 line-clamp-1">{cert.course?.title}</p>
                    <p className="text-white/40 text-xs mb-1">
                      Issued: {new Date(cert.issued_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                    <p className="text-white/30 text-xs font-mono mb-4">{cert.certificate_number}</p>
                    <div className="flex gap-2">
                      <button onClick={() => printCert(cert)}
                        className="flex-1 flex items-center justify-center gap-1.5 btn-primary text-xs py-2">
                        <Download size={13} /> Download
                      </button>
                      <button onClick={() => { navigator.clipboard.writeText(cert.certificate_number); toast.success('Certificate number copied!'); }}
                        className="flex items-center justify-center gap-1.5 btn-secondary text-xs py-2 px-3">
                        <Share2 size={13} />
                      </button>
                    </div>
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
