import { Link, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_META } from '../../data/mockUsers';
import { Card } from './Card';
import { Button } from './Button';

/**
 * Frontend Route Guard (Demo RBAC preview — SRS TC12).
 * Note: Real role-based authorization must always be enforced on the backend API.
 */
export function ProtectedRoute({ allowedRoles, children }) {
  const { currentUser, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <div className="max-w-lg mx-auto py-8">
        <Card
          title="Sign in to continue"
          subtitle="This screen uses demo role navigation. Real authentication will connect to the backend later."
        >
          <div className="space-y-4">
            <p className="text-sm text-[#475569] leading-relaxed">
              Log in with any demo account (or register a demo citizen account) to access{' '}
              <span className="font-mono text-xs text-[#0F172A]">{location.pathname}</span>.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/login" state={{ from: location.pathname }}>
                <Button variant="primary">Go to Login</Button>
              </Link>
              <Link to="/register">
                <Button variant="secondary">Citizen Registration</Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    const userRoleMeta = ROLE_META[currentUser.role];
    return (
      <div className="max-w-lg mx-auto py-8">
        <Card>
          <div className="space-y-4 text-center py-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700">
              <ShieldAlert className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="text-lg font-semibold text-[#0F172A]">Access Restricted</h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              You are signed in as <strong>{userRoleMeta?.label || currentUser.role}</strong>.
              This dashboard view is reserved for{' '}
              {allowedRoles.map((r) => ROLE_META[r]?.label || r).join(', ')}.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link to={userRoleMeta?.dashboardPath || '/'}>
                <Button variant="primary">Open My Dashboard</Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary">Switch Demo Role</Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return children;
}
