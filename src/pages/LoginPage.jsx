import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Info, LogIn } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { FormField, INPUT_CLASSES, INPUT_ERROR_CLASSES } from '../components/common/FormField';
import { DEMO_USERS, ROLE_META } from '../data/mockUsers';
import { useAuth } from '../hooks/useAuth';

/**
 * Login Page (Module 1) — Clearly labelled DEMO authentication only.
 * Allows manual login validation and one-click switching into any of the 5 SRS roles.
 */
export function LoginPage() {
  const { login, loginAsDemoRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setAuthError('');

    const nextErrors = {};
    const digits = mobile.replace(/\D/g, '');
    if (!digits) {
      nextErrors.mobile = 'Mobile number is required.';
    } else if (digits.length !== 10) {
      nextErrors.mobile = 'Enter a valid 10-digit mobile number.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const result = login(digits, password);
    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    const from = location.state?.from;
    navigate(from || result.redirectTo, { replace: true });
  };

  const handleQuickDemo = (roleId) => {
    setAuthError('');
    setErrors({});
    const result = loginAsDemoRole(roleId);
    navigate(result.redirectTo, { replace: true });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-start gap-3 rounded-xl border border-[#99F6E4] bg-[#F0FDFA] px-4 py-3 text-xs sm:text-sm text-[#0F172A]">
        <Info className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong>Demo Authentication Mode:</strong> Real backend authentication is not connected
          yet. Accounts below use mock frontend data stored locally in your browser so you can test
          all 5 user roles.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Login Form */}
        <div className="lg:col-span-6">
          <Card
            title="Log in to CleanConnect"
            subtitle="Enter your registered mobile number and password."
          >
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {authError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {authError}
                </div>
              )}

              <FormField
                id="login-mobile"
                label="Mobile Number"
                required
                helper="10-digit demo mobile number (e.g., 9876543210)."
                error={errors.mobile}
              >
                <input
                  id="login-mobile"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value);
                    if (errors.mobile) setErrors((prev) => ({ ...prev, mobile: '' }));
                  }}
                  placeholder="9876543210"
                  className={`${INPUT_CLASSES} font-mono tabular-nums ${
                    errors.mobile ? INPUT_ERROR_CLASSES : ''
                  }`}
                  aria-invalid={Boolean(errors.mobile)}
                />
              </FormField>

              <FormField
                id="login-password"
                label="Password"
                required
                helper="All mock demo accounts use password: password123"
                error={errors.password}
              >
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    placeholder="Enter your password"
                    className={`${INPUT_CLASSES} pr-10 ${
                      errors.password ? INPUT_ERROR_CLASSES : ''
                    }`}
                    aria-invalid={Boolean(errors.password)}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </FormField>

              <Button type="submit" size="lg" className="w-full">
                <LogIn className="w-4 h-4" aria-hidden="true" />
                Login
              </Button>

              <p className="text-xs text-center text-[#475569] pt-1">
                New citizen?{' '}
                <Link to="/register" className="font-medium text-[#0F766E] hover:underline">
                  Create a citizen account
                </Link>
              </p>
            </form>
          </Card>
        </div>

        {/* Demo Accounts Switcher */}
        <div className="lg:col-span-6">
          <Card
            title="Demo Role Quick Login"
            subtitle="Test role-specific navigation and dashboard previews with one click."
          >
            <ul className="divide-y divide-slate-200">
              {DEMO_USERS.map((user) => {
                const roleMeta = ROLE_META[user.role];
                return (
                  <li
                    key={user.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 px-2 -mx-2 rounded-xl first:pt-2 last:pb-2 hover:bg-slate-50/80 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0FDFA] border border-[#99F6E4]/80 text-xs font-semibold text-[#0F766E]">
                        {user.initials}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-semibold text-[#0F172A] truncate">
                          {roleMeta?.label}{' '}
                          <span className="font-normal text-[#475569]">· {user.name}</span>
                        </p>
                        <p className="text-xs font-mono text-[#64748B] tabular-nums">
                          {user.mobile} · {user.password}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleQuickDemo(user.role)}
                    >
                      Sign in
                    </Button>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
