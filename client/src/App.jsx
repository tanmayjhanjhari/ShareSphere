import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import BrowseResources from './pages/BrowseResources';
import AddResource from './pages/AddResource';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import ResourceDetails from './pages/ResourceDetails';
import AboutPage from './pages/AboutPage';
import { AuthProvider } from './contexts/AuthContext';
import { ResourceProvider } from './contexts/ResourceContext';
import { BorrowProvider } from './contexts/BorrowContext';

// Helper: protected layout route
const ProtectedLayout = ({ children }) => (
  <ProtectedRoute>
    <Layout>{children}</Layout>
  </ProtectedRoute>
);

function App() {
  return (
    <AuthProvider>
      <ResourceProvider>
        <BorrowProvider>
          <BrowserRouter>
            <Routes>
              {/* Public pages — no sidebar */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Semi-public — guests see limited preview */}
              <Route path="/browse" element={<Layout><BrowseResources /></Layout>} />

              {/* Protected pages — must be logged in */}
              <Route path="/dashboard" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
              <Route path="/add-resource" element={<ProtectedLayout><AddResource /></ProtectedLayout>} />
              <Route path="/profile" element={<ProtectedLayout><ProfilePage /></ProtectedLayout>} />
              <Route path="/notifications" element={<ProtectedLayout><NotificationsPage /></ProtectedLayout>} />
              <Route path="/resources/:id" element={<ProtectedLayout><ResourceDetails /></ProtectedLayout>} />
              <Route path="/about" element={<Layout><AboutPage /></Layout>} />
            </Routes>
          </BrowserRouter>
        </BorrowProvider>
      </ResourceProvider>
    </AuthProvider>
  );
}

export default App;
