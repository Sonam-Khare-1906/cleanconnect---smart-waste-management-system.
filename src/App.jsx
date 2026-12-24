import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ComplaintProvider } from './context/ComplaintContext';
import { AppRoutes } from './routes/AppRoutes';

/**
 * Root Application Component
 * Wraps the app in BrowserRouter, AuthProvider (demo auth), and ComplaintProvider.
 */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ComplaintProvider>
          <AppRoutes />
        </ComplaintProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
