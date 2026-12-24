import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { DEMO_USERS, ROLE_META, getInitials } from '../data/mockUsers';

const STORAGE_KEYS = {
  users: 'cleanconnect_demo_users_v1',
  session: 'cleanconnect_demo_session_v1',
};

export const AuthContext = createContext(null);

function loadStoredUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.users);
    if (!raw) return DEMO_USERS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEMO_USERS;
  } catch {
    return DEMO_USERS;
  }
}

function loadStoredSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.session);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * AuthProvider (Demo Frontend Authentication Only)
 * Simulates Citizen Registration, Login, Logout, 5-role switching, and Admin role management.
 * IMPORTANT: Frontend route protection never replaces backend JWT/RBAC authorization.
 */
export function AuthProvider({ children }) {
  const [users, setUsers] = useState(loadStoredUsers);
  const [currentUser, setCurrentUser] = useState(loadStoredSession);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
    } catch {
      // Ignore storage quota errors
    }
  }, [users]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.session);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [currentUser]);

  const login = useCallback(
    (mobile, password) => {
      const normalizedMobile = (mobile || '').replace(/\D/g, '');
      const matched = users.find((user) => user.mobile === normalizedMobile);

      if (!matched || matched.password !== password) {
        return {
          ok: false,
          error: 'Invalid mobile number or password. Try one of the demo accounts below.',
        };
      }

      const safeUser = {
        id: matched.id,
        name: matched.name,
        initials: matched.initials || getInitials(matched.name),
        mobile: matched.mobile,
        role: matched.role,
        ward: matched.ward,
      };
      setCurrentUser(safeUser);
      return {
        ok: true,
        user: safeUser,
        redirectTo: ROLE_META[safeUser.role]?.dashboardPath || '/dashboard',
      };
    },
    [users]
  );

  const loginAsDemoRole = useCallback(
    (roleId) => {
      const matched = users.find((user) => user.role === roleId) || DEMO_USERS[0];
      const safeUser = {
        id: matched.id,
        name: matched.name,
        initials: matched.initials || getInitials(matched.name),
        mobile: matched.mobile,
        role: matched.role,
        ward: matched.ward,
      };
      setCurrentUser(safeUser);
      return {
        ok: true,
        user: safeUser,
        redirectTo: ROLE_META[safeUser.role]?.dashboardPath || '/dashboard',
      };
    },
    [users]
  );

  const registerCitizen = useCallback(
    ({ fullName, mobile, password }) => {
      const normalizedMobile = (mobile || '').replace(/\D/g, '');
      const alreadyExists = users.some((user) => user.mobile === normalizedMobile);
      if (alreadyExists) {
        return {
          ok: false,
          error: 'This mobile number is already registered. Please log in instead.',
        };
      }

      const newUser = {
        id: `USER-${Date.now()}`,
        name: fullName.trim(),
        initials: getInitials(fullName),
        mobile: normalizedMobile,
        password,
        role: 'citizen',
        ward: 'Citizen Account (Demo)',
      };

      setUsers((prev) => [...prev, newUser]);

      const safeUser = {
        id: newUser.id,
        name: newUser.name,
        initials: newUser.initials,
        mobile: newUser.mobile,
        role: newUser.role,
        ward: newUser.ward,
      };
      setCurrentUser(safeUser);

      return {
        ok: true,
        user: safeUser,
        redirectTo: '/dashboard',
      };
    },
    [users]
  );

  const updateUserRole = useCallback(
    (userId, newRole) => {
      if (!ROLE_META[newRole]) return { ok: false, error: 'Invalid role selected.' };
      const target = users.find((u) => u.id === userId);
      if (!target) return { ok: false, error: 'User not found.' };

      const adminCount = users.filter((u) => u.role === 'admin').length;
      if (target.role === 'admin' && newRole !== 'admin' && adminCount <= 1) {
        return { ok: false, error: 'At least one Admin account must remain active.' };
      }

      setUsers((prev) =>
        prev.map((user) => (user.id === userId ? { ...user, role: newRole } : user))
      );

      if (currentUser && currentUser.id === userId) {
        setCurrentUser((prev) => (prev ? { ...prev, role: newRole } : prev));
      }

      return { ok: true };
    },
    [users, currentUser]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const value = useMemo(
    () => ({
      currentUser,
      isAuthenticated: Boolean(currentUser),
      users,
      login,
      loginAsDemoRole,
      registerCitizen,
      updateUserRole,
      logout,
    }),
    [currentUser, users, login, loginAsDemoRole, registerCitizen, updateUserRole, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
