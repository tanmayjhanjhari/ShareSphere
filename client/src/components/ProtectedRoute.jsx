import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

/**
 * ProtectedRoute – redirects unauthenticated users to /login.
 * Wrap any route element with this component in App.jsx.
 */
const ProtectedRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);

    // While auth state is being determined, render nothing (avoid flash)
    if (loading) return null;

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default ProtectedRoute;
