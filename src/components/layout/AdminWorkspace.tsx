import React from 'react';
import { Outlet } from 'react-router-dom';
import { PayscaleProvider } from '../../context/PayscaleContext';

// Admin child routes are authorized before this provider mounts. The
// same outer DashboardLayout remains mounted for both workspace modes.
const AdminWorkspace: React.FC = () => (
  <PayscaleProvider><Outlet /></PayscaleProvider>
);
export default AdminWorkspace;
