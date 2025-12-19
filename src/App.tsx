
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import CensusForm from './pages/CensusForm';
import Dashboard from './pages/Dashboard';
import EmergencyDashboard from './pages/EmergencyDashboard';
import { Button } from './components/ui';
import { LogOut } from 'lucide-react';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function AppContent() {
  const { user, profile, signOut } = useAuth();

  return (
    <Router>
      <div className="min-h-screen bg-slate-50/50">
        {user && (
          <nav className="sticky top-0 z-50 w-full border-b border-white/20 bg-white/80 backdrop-blur-xl shadow-sm transition-all">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
              <div className="font-bold text-xl tracking-tight text-slate-900 flex items-center gap-2">
                <span className="bg-primary text-white p-1.5 rounded-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18" /><path d="M5 21V7l8-4 8 4v14" /><path d="M8 21v-2a4 4 0 0 1 4-4v0a4 4 0 0 1 4 4v2" /></svg>
                </span>
                <span>CENSUS 2025</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-sm">
                  <span className="font-semibold text-slate-700">
                    {profile?.full_name || profile?.email}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Link to="/" className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-primary hover:bg-slate-100/80 rounded-lg transition-colors">Census Form</Link>
                  <Link to="/dashboard" className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-primary hover:bg-slate-100/80 rounded-lg transition-colors">Dashboard</Link>
                  <Button
                    onClick={signOut}
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </Button>
                </div>
              </div>
            </div>
          </nav>
        )}
        <main className={user ? "py-8 md:py-12 animate-in fade-in duration-500" : ""}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <CensusForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit/:id"
              element={
                <ProtectedRoute>
                  <CensusForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/emergency"
              element={
                <ProtectedRoute>
                  <EmergencyDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App
