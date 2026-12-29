import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  User,
  Lock,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/common/ThemeToggle';
import '../styles/mercury-login.css';

const BLOBS_DATA = [
  { size: 280, left: 14, top: 16, delay: -4, duration: 22 },
  { size: 340, left: 62, top: 36, delay: -8, duration: 18 },
  { size: 230, left: 26, top: 58, delay: -12, duration: 25 },
  { size: 270, left: 74, top: 10, delay: -16, duration: 20 },
  { size: 200, left: 42, top: 74, delay: -5, duration: 19 },
  { size: 250, left: 6, top: 68, delay: -10, duration: 24 },
];

export const LoginPage: React.FC = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const { signIn, signInWithGoogle, updateUserAccount, currentUser, role } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'login' | 'change_password' | 'password_updated'>('login');
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resolvedRole, setResolvedRole] = useState<'admin' | 'member'>('member');

  const blobRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    if (err) {
      setErrorMessage(decodeURIComponent(err));
    }
  }, []);

  useEffect(() => {
    if (step === 'login' && currentUser && role !== 'public') {
      const target = role === 'admin' || role === 'coach' ? '/admin' : '/profile';
      navigate(target, { replace: true });
    }
  }, [currentUser, role, step, navigate]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      blobRefs.current.forEach((blob, index) => {
        if (blob) {
          const speed = (index + 1) * 12;
          blob.style.marginLeft = `${x * speed}px`;
          blob.style.marginTop = `${y * speed}px`;
        }
      });
    };

    document.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameOrEmail || !password) {
      setErrorMessage('Please enter both your Student ID/Email and password.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const result = await signIn(usernameOrEmail, password);
      if (result.success) {
        const destRole = (result.role === 'admin' || result.role === 'coach') ? 'admin' : 'member';
        setResolvedRole(destRole);

        if (result.mustChangePassword) {
          setStep('change_password');
          return;
        }

        navigate(destRole === 'admin' ? '/admin' : '/profile');
      } else {
        setErrorMessage(result.message || 'Invalid credentials. Please verify your Roll Number / Email and password.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const result = await signInWithGoogle();
      if (result.success) {
        if (result.role === 'admin') {
          navigate('/admin');
        } else if (result.role === 'member') {
          navigate('/profile');
        }
      } else {
        setErrorMessage(result.message || 'Google account not authorized for student portal.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Google sign-in verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      await updateUserAccount({ password: newPassword });
      setStep('password_updated');
      setTimeout(() => {
        navigate(resolvedRole === 'admin' ? '/admin' : '/profile');
      }, 1500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = (type: 'admin' | 'student_email' | 'student_id') => {
    setErrorMessage(null);
    if (type === 'admin') {
      setUsernameOrEmail('admin@svec.ac.in');
      setPassword('Admin@SVEC2026');
    } else if (type === 'student_id') {
      setUsernameOrEmail('24A81A0501');
      setPassword('Student@SVEC2026');
    } else {
      setUsernameOrEmail('student.cse2@svec.ac.in');
      setPassword('Student@SVEC2026');
    }
  };

  return (
    <div className="mercury-wrapper" data-theme={isLight ? 'light' : 'dark'}>
      {/* SVG Gooey Filter */}
      <svg className="svg-filter-hidden" aria-hidden="true">
        <defs>
          <filter id="gooey">
            <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div className="mercury-grid-bg" aria-hidden="true" />

      <div className="mercury-stage" aria-hidden="true">
        {BLOBS_DATA.map((blob, index) => (
          <div
            key={index}
            ref={(el) => {
              blobRefs.current[index] = el;
            }}
            className="mercury-blob"
            style={{
              width: `${blob.size}px`,
              height: `${blob.size}px`,
              left: `${blob.left}%`,
              top: `${blob.top}%`,
              animationDelay: `${blob.delay}s`,
              animationDuration: `${blob.duration}s`,
            }}
          />
        ))}
      </div>

      {/* Top Navigation Bar */}
      <header className="mercury-top-bar">
        <Link to="/" className="mercury-top-brand">
          <img src="/svec-logo.png" alt="Sri Vasavi Sports Club" className="w-9 h-9 object-contain" />
          <div className="mercury-brand-divider" aria-hidden="true" />
          <div className="mercury-institution-text">
            <span className="mercury-institution-title">Sri Vasavi Engineering College</span>
            <span className="mercury-institution-sub">Autonomous · Tadepalligudem</span>
          </div>
        </Link>

        <ThemeToggle />
      </header>

      {/* Main Mercury Auth Container */}
      <main className="mercury-auth-container">
        {step === 'login' && (
          <>
            <header className="mercury-header">
              <span className="mercury-brand-id">
                <span className="mercury-brand-dot" aria-hidden="true" />
                SVEC SPORTS CLUB · ATHLETICS
              </span>
              <h1>
                PORTAL<br />ACCESS
              </h1>
              <p className="mercury-header-sub">
                Sign in with your Student Roll Number, institutional email, or authorized Google account.
              </p>
            </header>

            {errorMessage && (
              <div className="mercury-error" role="alert" aria-live="polite">
                <AlertCircle size={15} className="shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleLogin} autoComplete="off" className="mercury-form">
              <div className="mercury-form-group">
                <label htmlFor="svec-login-id">Student ID / Email</label>
                <div className="mercury-input-row">
                  <input
                    id="svec-login-id"
                    type="text"
                    value={usernameOrEmail}
                    onChange={(e) => setUsernameOrEmail(e.target.value)}
                    placeholder="e.g. 24A81A0501 or name@svec.ac.in"
                    required
                  />
                  <div className="mercury-input-glow" />
                </div>
              </div>

              <div className="mercury-form-group">
                <label htmlFor="svec-login-password">Password</label>
                <div className="mercury-input-row">
                  <input
                    id="svec-login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="mercury-eye-btn"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <div className="mercury-input-glow" />
                </div>
              </div>

              <div className="mercury-submit-wrap">
                <div className="mercury-drop" />
                <button type="submit" disabled={loading} className="mercury-btn-base" aria-busy={loading}>
                  {loading ? (
                    <>
                      <span
                        style={{
                          width: '14px',
                          height: '14px',
                          border: '2px solid currentColor',
                          borderTopColor: 'transparent',
                          borderRadius: '50%',
                          animation: 'mercury-spin 0.6s linear infinite',
                        }}
                      />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight size={15} strokeWidth={2.4} />
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="mercury-divider">or continue with</div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="mercury-google-btn"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="mercury-quick-demo">
              <div className="mercury-quick-title">Testing Quick Credentials</div>
              <div className="mercury-quick-grid">
                <button type="button" onClick={() => handleFillDemo('admin')} className="mercury-quick-btn">
                  <ShieldCheck size={12} />
                  <span>Admin</span>
                </button>
                <button type="button" onClick={() => handleFillDemo('student_id')} className="mercury-quick-btn">
                  <User size={12} />
                  <span>Roll No ID</span>
                </button>
                <button type="button" onClick={() => handleFillDemo('student_email')} className="mercury-quick-btn">
                  <User size={12} />
                  <span>Student Email</span>
                </button>
              </div>
            </div>

            <footer className="mercury-footer-nav">
              <Link to="/" className="inline-flex items-center gap-1.5">
                <ArrowLeft size={12} />
                <span>BACK TO PUBLIC PORTAL</span>
              </Link>
              <Link to="/privacy">PRIVACY POLICY</Link>
            </footer>
          </>
        )}

        {step === 'change_password' && (
          <>
            <header className="mercury-header">
              <span className="mercury-brand-id">
                <Lock size={12} />
                FIRST LOGIN SECURITY
              </span>
              <h1>
                UPDATE<br />PASSWORD
              </h1>
              <p className="mercury-header-sub">
                For security, please set a new personal password before accessing your athletic portal.
              </p>
            </header>

            {errorMessage && (
              <div className="mercury-error" role="alert" aria-live="polite">
                <AlertCircle size={15} className="shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="mercury-form">
              <div className="mercury-form-group">
                <label htmlFor="svec-new-password">New Password (min 6 chars)</label>
                <div className="mercury-input-row">
                  <input
                    id="svec-new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="mercury-eye-btn"
                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                  >
                    {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <div className="mercury-input-glow" />
                </div>
              </div>

              <div className="mercury-form-group">
                <label htmlFor="svec-confirm-password">Confirm New Password</label>
                <div className="mercury-input-row">
                  <input
                    id="svec-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="mercury-eye-btn"
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <div className="mercury-input-glow" />
                </div>
              </div>

              <div className="mercury-submit-wrap">
                <div className="mercury-drop" />
                <button type="submit" disabled={loading} className="mercury-btn-base" aria-busy={loading}>
                  <span>{loading ? 'Updating...' : 'Save Password & Enter'}</span>
                  <ArrowRight size={15} strokeWidth={2.4} />
                </button>
              </div>
            </form>
          </>
        )}

        {step === 'password_updated' && (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-heading font-black uppercase tracking-tight">
              Password Updated
            </h2>
            <p className="text-sm opacity-75">
              Redirecting to your portal...
            </p>
          </div>
        )}
      </main>
    </div>
  );
};
