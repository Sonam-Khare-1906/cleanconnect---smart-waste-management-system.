import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, Trash2, X } from 'lucide-react';
import { ROLE_META, ROLE_NAV_LINKS } from '../../data/mockUsers';
import { useAuth } from '../../hooks/useAuth';
import { useComplaints } from '../../hooks/useComplaints';
import { Button } from '../common/Button';

const PUBLIC_NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/contact', label: 'Contact' },
];

/**
 * Sticky 64px frosted navigation bar supporting public website navigation
 * and role-specific authenticated navigation (with demo Logout UI).
 */
export function Navbar() {
  const { currentUser, isAuthenticated, logout } = useAuth();
  const { unreadCount } = useComplaints();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = isAuthenticated
    ? ROLE_NAV_LINKS[currentUser.role] || ROLE_NAV_LINKS.citizen
    : PUBLIC_NAV_LINKS;

  const roleMeta = isAuthenticated ? ROLE_META[currentUser.role] : null;

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#0F172A] whitespace-nowrap shrink-0 group"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-8.5 w-8.5 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F766E] to-[#0D9488] text-white shadow-[0_2px_8px_-2px_rgba(15,118,110,0.45)] transition-transform duration-150 group-hover:scale-[1.03] shrink-0">
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="text-[17px] font-bold tracking-tight">CleanConnect</span>
        </Link>

        {/* Zone 2: Desktop Navigation (>= 900px) */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `relative py-5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#0F766E] after:absolute after:inset-x-0 after:bottom-0 after:h-[2.5px] after:rounded-t-full after:bg-[#0F766E]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Auth Actions or Logged-In Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {isAuthenticated ? (
            <>
              <Link
                to="/notifications"
                aria-label={
                  unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'
                }
                className="relative flex h-10 w-10 items-center justify-center rounded-xl text-[#475569] hover:bg-slate-100 hover:text-[#0F172A] transition-colors shrink-0"
              >
                <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0F766E] px-1 text-[10px] font-semibold text-white tabular-nums ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
              </Link>

              <Link
                to={roleMeta?.dashboardPath || '/dashboard'}
                className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/80 px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-[#0F766E] to-[#0D9488] text-[10px] font-semibold text-white shrink-0">
                  {currentUser.initials}
                </span>
                <span>{roleMeta?.label || currentUser.role}</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="hidden md:inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-[#475569] hover:bg-slate-100 hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-label="Log out"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <div className="hidden md:flex items-center gap-2.5">
              <Link
                to="/login"
                className="px-3.5 py-2 text-sm font-medium text-[#475569] hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0"
              >
                Login
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Register
                </Button>
              </Link>
            </div>
          )}

          {/* Mobile Hamburger Button (< 900px) */}
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex md:hidden h-10 w-10 items-center justify-center rounded-xl text-[#475569] hover:bg-slate-100 hover:text-[#0F172A] transition-colors shrink-0 cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer (< 900px) */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-white border-b border-slate-200 px-4 py-3 shadow-md animate-fade-in"
        >
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F0FDFA] text-[#0F766E]'
                      : 'text-[#475569] hover:bg-slate-50 hover:text-[#0F172A]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}

            {isAuthenticated ? (
              <div className="pt-2 mt-2 border-t border-slate-100 space-y-2">
                <div className="px-3 py-1 text-xs text-[#475569]">
                  Signed in as <span className="font-medium text-[#0F172A]">{currentUser.name}</span>{' '}
                  · {roleMeta?.label} (Demo)
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="pt-2 mt-2 border-t border-slate-100 flex flex-col gap-2">
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Citizen Registration
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
