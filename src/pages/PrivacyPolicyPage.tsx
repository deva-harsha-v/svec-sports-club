import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const PrivacyPolicyPage: React.FC = () => {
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
              Sri Vasavi Sports Club · Official Policy
            </p>
            <h1 className={`font-heading text-2xl sm:text-3xl font-black ${headingClass}`}>
              Privacy Policy
            </h1>
            <p className={`text-xs ${mutedClass}`}>
              Effective Date: December 2026 · Sri Vasavi Engineering College (Autonomous), Pedatadepalli, Tadepalligudem
            </p>
          </div>

          <section className="space-y-2 text-sm leading-relaxed">
            <h2 className={`font-heading text-base font-bold ${headingClass}`}>
              1. Information We Collect
            </h2>
            <p>
              The Sri Vasavi Sports Club portal collects only the information required to verify student identity, manage athletic selection trials, organize campus tournaments, and issue verifiable participation certificates:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Student academic identity provisioned by the Physical Education Department (full name, roll number, program, branch, studying year, gender, and college email).</li>
              <li>Authorized Google account email address and basic profile details when you choose to sign in via Google OAuth.</li>
              <li>Selection trial registrations, tournament team rosters, match participation records, and issued certificates.</li>
            </ul>
          </section>

          <section className="space-y-2 text-sm leading-relaxed">
            <h2 className={`font-heading text-base font-bold ${headingClass}`}>
              2. How We Use Google Sign-In Data
            </h2>
            <p>
              When you use <strong>Continue with Google</strong>, the portal requests only standard non-sensitive scopes (<code>openid</code>, <code>email</code>, and <code>profile</code>) solely to verify that your Gmail address matches a pre-authorized student account in our database. We do not access your Gmail messages, Google Drive, contacts, or any other Google Workspace data, and we never sell or share user data with third-party advertisers.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed">
            <h2 className={`font-heading text-base font-bold ${headingClass}`}>
              3. Data Storage &amp; Security
            </h2>
            <p>
              All authentication and athletic records are stored securely in our managed PostgreSQL database with Row-Level Security (RLS) policies restricting access to authorized students and Physical Education administrators.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed">
            <h2 className={`font-heading text-base font-bold ${headingClass}`}>
              4. Data Retention &amp; Deletion
            </h2>
            <p>
              Student profiles and athletic records are maintained for institutional sports administration and certificate verification. Authorized administrators can update or permanently delete student accounts from the Student Accounts console upon request.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed">
            <h2 className={`font-heading text-base font-bold ${headingClass}`}>
              5. Contact
            </h2>
            <p>
              For privacy questions or account removal requests, contact the Department of Physical Education, Sri Vasavi Engineering College, Pedatadepalli, Tadepalligudem, Andhra Pradesh.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
