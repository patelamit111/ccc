import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ResponsiveLandingPage from './components/ResponsiveLandingPage';
import EnhancedMyWallet from './components/EnhancedMyWallet';
import AuthPage from './components/AuthPage';
import useAuthStore from './stores/useAuthStore';
import './styles/index.css';

function App() {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    // Check authentication status on app load
    checkAuth();
  }, [checkAuth]);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<ResponsiveLandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/app" element={<EnhancedMyWallet />} />
      </Routes>
    </Router>
  );
}

export default App;