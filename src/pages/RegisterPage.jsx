import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Info, UserPlus } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { FormField, INPUT_CLASSES, INPUT_ERROR_CLASSES } from '../components/common/FormField';
import { useAuth } from '../hooks/useAuth';

/**
 * Citizen Registration Page (Module 1, SRS FR-01).
 * Validates required fields, 10-digit mobile, duplicate mobile check, and password match.
 * Clearly labelled as demo frontend registration only.
 */
export function RegisterPage() {
  const { registerCitizen } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    const digits = form.mobile.replace(/\D/g, '');
    if (!digits) {
      nextErrors.mobile = 'Mobile number is required.';
    } else if (digits.length !== 10) {
      nextErrors.mobile = 'Enter a valid 10-digit mobile number.';
    }

    if (!form.password || form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const result = registerCitizen({
      fullName: form.fullName,
      mobile: digits,
      password: form.password,
    });

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    navigate(result.redirectTo, { replace: true });
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-start gap-3 rounded-xl border border-[#99F6E4] bg-[#F0FDFA] px-4 py-3 text-xs sm:text-sm text-[#0F172A]">
        <Info className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong>Demo Registration Only:</strong> New citizen accounts are saved in browser
          localStorage for frontend testing. No real backend database or password hashing runs yet.
        </p>
      </div>

      <Card
        title="Citizen Registration"
        subtitle="Create a demo citizen account to submit and track waste complaints."
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {submitError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {submitError}
            </div>
          )}

          <FormField
            id="reg-fullname"
            label="Full Name"
            required
            error={errors.fullName}
          >
            <input
              id="reg-fullname"
              type="text"
              autoComplete="name"
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder="e.g., Priya Joshi"
              className={`${INPUT_CLASSES} ${errors.fullName ? INPUT_ERROR_CLASSES : ''}`}
              aria-invalid={Boolean(errors.fullName)}
            />
          </FormField>

          <FormField
            id="reg-mobile"
            label="Mobile Number"
            required
            helper="10 digits. Duplicate numbers are blocked (e.g., 9876543210 is already in use)."
            error={errors.mobile}
          >
            <input
              id="reg-mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              value={form.mobile}
              onChange={(e) => updateField('mobile', e.target.value)}
              placeholder="e.g., 9123456789"
              className={`${INPUT_CLASSES} font-mono tabular-nums ${
                errors.mobile ? INPUT_ERROR_CLASSES : ''
              }`}
              aria-invalid={Boolean(errors.mobile)}
            />
          </FormField>

          <FormField
            id="reg-password"
            label="Password"
            required
            helper="Minimum 6 characters."
            error={errors.password}
          >
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              placeholder="Create a password"
              className={`${INPUT_CLASSES} ${errors.password ? INPUT_ERROR_CLASSES : ''}`}
              aria-invalid={Boolean(errors.password)}
            />
          </FormField>

          <FormField
            id="reg-confirm-password"
            label="Confirm Password"
            required
            error={errors.confirmPassword}
          >
            <input
              id="reg-confirm-password"
              type="password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) => updateField('confirmPassword', e.target.value)}
              placeholder="Re-enter your password"
              className={`${INPUT_CLASSES} ${errors.confirmPassword ? INPUT_ERROR_CLASSES : ''}`}
              aria-invalid={Boolean(errors.confirmPassword)}
            />
          </FormField>

          <Button type="submit" size="lg" className="w-full">
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            Register
          </Button>

          <p className="text-xs text-center text-[#475569] pt-1">
            Already registered?{' '}
            <Link to="/login" className="font-medium text-[#0F766E] hover:underline">
              Log in here
            </Link>
          </p>
        </form>
      </Card>
    </div>
  );
}
