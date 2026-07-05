import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { _DB } from '../Backend/Firebase';
import { useMyGarage } from './GarageContext';

export const ProtectedRoute = ({ children }) => {
  const { authuser } = useMyGarage();
  const location = useLocation();

  if (!authuser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export const AdminRoute = ({ children }) => {
  const { authuser } = useMyGarage();
  const location = useLocation();
  const [profile, setProfile] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!authuser?.uid) { setLoading(false); return; }
    const ref = doc(_DB, 'user-profile', authuser.uid);
    const unsub = onSnapshot(ref, (snap) => {
      setProfile(snap.exists() ? snap.data() : null);
      setLoading(false);
    });
    return () => unsub();
  }, [authuser]);

  if (!authuser) return <Navigate to="/login" state={{ from: location }} replace />;
  if (loading) return (
    <div className="w-full h-screen flex items-center justify-center bg-white dark:bg-slate-950">
      <div className="w-8 h-8 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
    </div>
  );
  if (profile?.Role?.toLowerCase() !== 'admin') return <Navigate to="/" replace />;

  return children;
};