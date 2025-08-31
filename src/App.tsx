import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Navigation, ProtectedRoute, Login } from './components';
import { Home, Measure, History, Settings, AdminDashboard, Programs, Children } from './pages';
import './App.css';

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <Routes>
        <Route 
          path="/" 
          element={<Home />} 
        />
        <Route 
          path="/measure" 
          element={
            <ProtectedRoute allowedRoles={['chw', 'admin']}>
              <Measure />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/history" 
          element={<History />} 
        />
        <Route 
          path="/settings" 
          element={<Settings />} 
        />
        <Route 
           path="/admin" 
           element={
             <ProtectedRoute requiredRole="admin">
               <AdminDashboard />
             </ProtectedRoute>
           } 
         />
        <Route path="/programs" element={
          <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
            <Programs />
          </ProtectedRoute>
        } />
        <Route path="/children" element={
          <ProtectedRoute allowedRoles={['admin', 'supervisor', 'chw']}>
            <Children />
          </ProtectedRoute>
        } />
      </Routes>
      <Navigation />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
