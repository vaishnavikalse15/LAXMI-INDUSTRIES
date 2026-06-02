import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import CEODashboard from './components/CEODashboard';
import HRDashboard from './components/HRDashboard';
import ProductionDashboard from './components/ProductionHeadDashboard';
import ContractorDashboard from './components/ContractorDashboard';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [userData, setUserData] = useState(null);
  const [activeMenu, setActiveMenu] = useState('dashboard');

  useEffect(() => {
    // Check for existing session
    const savedSession = localStorage.getItem('laxmi_session');
    if (savedSession) {
      try {
        const session = JSON.parse(savedSession);
        setIsAuthenticated(true);
        setUserRole(session.userRole);
        setUserData({
          userId: session.userId,
          userName: session.userName,
          userRole: session.userRole
        });
      } catch (e) {
        console.error('Error parsing session:', e);
        localStorage.removeItem('laxmi_session');
      }
    }
  }, []);

  const handleLogin = (user) => {
    setIsAuthenticated(true);
    setUserRole(user.role);
    setUserData({
      userId: user.loginId,
      userName: user.name,
      userRole: user.role
    });
    setActiveMenu('dashboard');
  };

  const renderDashboard = () => {
    const session = {
      userId: userData?.userId,
      userName: userData?.userName,
      userRole: userData?.userRole,
      role: userData?.userRole
    };

    switch(userRole) {
      case 'admin':
        return <AdminDashboard session={session} activeMenu={activeMenu} setActiveMenu={setActiveMenu} />;
      case 'ceo':
        return <CEODashboard session={session} activeMenu={activeMenu} setActiveMenu={setActiveMenu} />;
      case 'hr':
        return <HRDashboard session={session} activeMenu={activeMenu} setActiveMenu={setActiveMenu} />;
      case 'production_head':
        return <ProductionDashboard session={session} activeMenu={activeMenu} setActiveMenu={setActiveMenu} />;
      case 'contractor':
        return <ContractorDashboard session={session} activeMenu={activeMenu} setActiveMenu={setActiveMenu} />;
      default:
        return <div>Unknown role. Please contact administrator.</div>;
    }
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="App">
      {renderDashboard()}
    </div>
  );
}

export default App;