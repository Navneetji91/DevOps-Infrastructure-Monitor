import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import DashboardLayout from './components/layout/DashboardLayout';
import LandingPage from './pages/LandingPage';
import DashboardOverview from './pages/DashboardOverview';
import InfrastructurePage from './pages/InfrastructurePage';
import DeploymentPage from './pages/DeploymentPage';
import MonitoringPage from './pages/MonitoringPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardOverview />} />
          <Route path="infrastructure" element={<InfrastructurePage />} />
          <Route path="deployment" element={<DeploymentPage />} />
          <Route path="monitoring" element={<MonitoringPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
