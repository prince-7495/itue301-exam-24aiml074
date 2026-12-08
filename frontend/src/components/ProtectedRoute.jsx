import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requireAgent = false }) => {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requireAgent && role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
};

export default ProtectedRoute;
