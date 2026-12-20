import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminConsolePage from './pages/AdminConsolePage';
import AuthPage from './pages/AuthPage';
import FeedPage from './pages/FeedPage';
import MyRegistrationsPage from './pages/MyRegistrationsPage';

function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="muted">Checking session...</p>;
  if (!user) return <Navigate to="/auth" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="container">
          <Routes>
            <Route path="/" element={<FeedPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route
              path="/my-registrations"
              element={
                <ProtectedRoute role="student">
                  <MyRegistrationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="club_admin">
                  <AdminConsolePage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}