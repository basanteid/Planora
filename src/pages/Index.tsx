import { Navigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';

const Index = () => {
  const { currentUser } = useStore();
  // If already logged in, go to dashboard; otherwise login
  return <Navigate to={currentUser ? '/dashboard' : '/login'} replace />;
};

export default Index;
