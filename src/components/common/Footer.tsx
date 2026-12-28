import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export const Footer: React.FC = () => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <footer
      className={`border-t text-xs py-6 px-4 sm:px-6 lg:px-8 mt-auto pb-24 md:pb-6 transition-colors ${
        isLight
          ? 'bg-white border-[#E2E8F0] text-[#64748B]'
          : 'bg-[#05070B] border-[#1E293B] text-[#8B95A7]'
      }`}
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
        {/* Brand Information */}
        <div className="flex flex-col items-center md:items-start gap-1.5">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <img
              src="/svec-logo.png"
              alt="Sri Vasavi Sports Club Logo"
              className="w-6 h-6 object-contain group-hover:scale-105 transition-transform"
            />
            <span
              className={`font-heading font-black text-sm tracking-tight uppercase ${
                isLight ? 'text-[#0F172A]' : 'text-[#F5F7FA]'
              }`}
            >
              SRI VASAVI{' '}
              <span className={isLight ? 'text-[#15803D]' : 'text-[#B8FF3D]'}>
                SPORTS CLUB
              </span>
            </span>
          </Link>
          <p className="text-[11px] leading-snug">
            Sri Vasavi Engineering College · Tadepalligudem
          </p>
        </div>

        {/* Compact Creator Credit */}
        <div
          className={`inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-3.5 py-2 rounded-xl border text-[11px] ${
            isLight
              ? 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
              : 'bg-[#0B0F17] border-[#1E293B] text-[#8B95A7]'
          }`}
        >
          <span>Built by</span>
          <span
            className={`font-heading font-bold ${
              isLight ? 'text-[#0F172A]' : 'text-[#F5F7FA]'
            }`}
          >
            Deva Harsha Veerla
          </span>
          <span className="opacity-50">·</span>
          <span>CSE &apos;23–&apos;27</span>
          <span className="opacity-50">·</span>
          <a
            href="https://devaharshaveerla.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1 font-semibold hover:underline cursor-pointer ${
              isLight ? 'text-[#15803D]' : 'text-[#B8FF3D]'
            }`}
          >
            <span>Portfolio</span>
            <ExternalLink className="w-3 h-3 shrink-0" />
          </a>
        </div>
      </div>

      {/* Bottom Copyright & Legal Links */}
      <div
        className={`max-w-7xl mx-auto pt-4 mt-5 border-t flex flex-col sm:flex-row items-center justify-between text-[11px] text-center gap-2 ${
          isLight
            ? 'border-[#E2E8F0] text-[#64748B]'
            : 'border-[#1E293B]/80 text-[#64748B]'
        }`}
      >
        <span>© {new Date().getFullYear()} Sri Vasavi Engineering College.</span>
        <div className="flex items-center gap-3">
          <Link
            to="/privacy"
            className={`hover:underline ${isLight ? 'hover:text-[#0F172A]' : 'hover:text-[#F5F7FA]'}`}
          >
            Privacy Policy
          </Link>
          <span className="opacity-40">·</span>
          <Link
            to="/terms"
            className={`hover:underline ${isLight ? 'hover:text-[#0F172A]' : 'hover:text-[#F5F7FA]'}`}
          >
            Terms of Service
          </Link>
        </div>
        <span>Pedatadepalli, Tadepalligudem · Autonomous</span>
      </div>
    </footer>
  );
};
