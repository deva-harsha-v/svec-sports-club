import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const TermsOfServicePage: React.FC = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const cardClass = isLight
    ? 'bg-white border border-slate-200 text-slate-700'
    : 'bg-[#0B0F17] border border-[#1E293B] text-[#CBD5E1]';
  const headingClass = isLight ? 'text-slate-900' : 'text-[#F5F7FA]';
  const mutedClass = isLight ? 'text-slate-500' : 'text-[#8B95A7]';

  return (
    <div
      className={`min-h-screen py-12 px-4 sm:px-6 lg:px-8 transition-colors ${
        isLight ? 'bg-[#F8FAFC]' : 'bg-[#070A0F]'
      }`}
    >
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          to="/"
          className={`inline-flex items-center gap-2 text-xs font-mono transition-colors ${
            isLight
              ? 'text-slate-600 hover:text-slate-900'
              : 'text-[#8B95A7] hover:text-[#B8FF3D]'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>

        <div className={`rounded-2xl p-6 sm:p-8 space-y-6 ${cardClass}`}>
          <div className="space-y-2 border-b pb-5 border-current/10">
            <p
              className={`text-[11px] font-mono uppercase tracking-widest ${
                isLight ? 'text-emerald-700' : 'text-[#B8FF3D]'
              }`}
            >
              Sri Vasavi Sports Club · Institutional Terms
            </p>
            <h1 className={`font-heading text-2xl sm:text-3xl font-black ${headingClass}`}>
              Terms of Service
            </h1>
            <p className={`text-xs ${mutedClass}`}>
              Effective Date: December 2026 · Sri Vasavi Engineering College (Autonomous), Pedatadepalli, Tadepalligudem
            </p>
          </div>

          <section className="space-y-2 text-sm leading-relaxed">
            <h2 className={`font-heading text-base font-bold ${headingClass}`}>
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using the Sri Vasavi Sports Club portal, you agree to comply with these Terms of Service and the athletic code of conduct established by Sri Vasavi Engineering College.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed">
            <h2 className={`font-heading text-base font-bold ${headingClass}`}>
              2. Authorized Accounts
            </h2>
            <p>
              Student and staff portal accounts are provisioned exclusively by the Physical Education Department. You are responsible for safeguarding your login credentials and must only sign in with your own authorized roll number, college email, or linked Google account.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed">
            <h2 className={`font-heading text-base font-bold ${headingClass}`}>
              3. Selection Trials, Tournaments &amp; Fair Play
            </h2>
            <p>
              Trial registrations, team submissions, and live tournament records are subject to eligibility verification by coaches and athletic administrators. Falsifying roll numbers, eligibility details, or impersonating another student may result in account suspension and disciplinary action.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed">
            <h2 className={`font-heading text-base font-bold ${headingClass}`}>
              4. Certificates &amp; Official Records
            </h2>
            <p>
              Digital athletic certificates issued through the portal remain official records of the Physical Education Department. Any tampering with or misrepresentation of issued certificates is prohibited.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed">
            <h2 className={`font-heading text-base font-bold ${headingClass}`}>
              5. Changes &amp; Availability
            </h2>
            <p>
              The college reserves the right to update schedules, eligibility rules, and portal features as needed for campus sports operations.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
