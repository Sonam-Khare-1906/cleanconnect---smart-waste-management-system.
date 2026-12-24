import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';

/**
 * Clean, quiet multi-column civic footer with useful navigation links.
 */
export function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5 text-[#0F172A]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#0F766E] to-[#0D9488] text-white shadow-xs shrink-0">
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="text-sm font-bold tracking-tight">CleanConnect</span>
            </Link>
            <p className="text-xs text-[#475569] leading-relaxed max-w-xs">
              Smart waste complaint reporting and transparent resolution tracking for citizens and
              municipal teams.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-[#0F172A]">Website</h3>
            <ul className="space-y-2 text-xs text-[#475569]">
              <li>
                <Link to="/" className="hover:text-[#0F172A] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#0F172A] transition-colors">
                  About CleanConnect
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-[#0F172A] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#0F172A] transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-[#0F172A]">Citizen Portal</h3>
            <ul className="space-y-2 text-xs text-[#475569]">
              <li>
                <Link to="/dashboard" className="hover:text-[#0F172A] transition-colors">
                  Citizen Dashboard
                </Link>
              </li>
              <li>
                <Link to="/report" className="hover:text-[#0F172A] transition-colors">
                  Report Waste
                </Link>
              </li>
              <li>
                <Link to="/complaints" className="hover:text-[#0F172A] transition-colors">
                  My Complaints
                </Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-[#0F172A] transition-colors">
                  Track Complaint ID
                </Link>
              </li>
              <li>
                <Link to="/lifecycle" className="hover:text-[#0F172A] transition-colors">
                  8-State Lifecycle
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-[#0F172A]">Account (Demo)</h3>
            <ul className="space-y-2 text-xs text-[#475569]">
              <li>
                <Link to="/login" className="hover:text-[#0F172A] transition-colors">
                  Login &amp; Demo Roles
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#0F172A] transition-colors">
                  Citizen Registration
                </Link>
              </li>
              <li>
                <Link to="/notifications" className="hover:text-[#0F172A] transition-colors">
                  Notifications
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#475569]">
          <p>CleanConnect — Smart Waste Management System</p>
          <p>Frontend prototype using clearly labelled demo authentication &amp; sample data.</p>
        </div>
      </div>
    </footer>
  );
}
