import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Profile from './pages/Profile.jsx';
import Layout from './components/Layout.jsx';

// only signed-in users may see these pages
function Private({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading...</p>;
 return user ? <Layout>{children}</Layout> : <Navigate to="/login" replace />;
}

// signed-in users skip the login and register pages
function Public({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading...</p>;
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Public><Login /></Public>} />
      <Route path="/register" element={<Public><Register /></Public>} />
      <Route path="/" element={<Private><Dashboard /></Private>} />

      <Route path="/profile" element={<Private><Profile /></Private>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}