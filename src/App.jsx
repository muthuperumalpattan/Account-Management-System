import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './layouts/AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UserManagement from './pages/UserManagement';
import CustomerManagement from './pages/CustomerManagement';
import SupplierManagement from './pages/SupplierManagement';
import Transactions from './pages/Transactions';
import Payments from './pages/Payments';
import Ledger from './pages/Ledger';
import FileViewPage from './pages/FileViewPage';
import CustomerFormPage from './pages/forms/CustomerFormPage';
import SupplierFormPage from './pages/forms/SupplierFormPage';
import UserFormPage from './pages/forms/UserFormPage';
import TransactionFormPage from './pages/forms/TransactionFormPage';
import PaymentFormPage from './pages/forms/PaymentFormPage';
import useAuthStore from './store/authStore';

const ProtectedRoute = ({ children, role }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) return <Navigate to="/login" />;
  if (role && user?.role !== role && user?.role !== 'Admin') return <Navigate to="/" />;

  return children;
};

import TopProgressBar from './components/TopProgressBar';

function App() {
  const { checkAuth } = useAuthStore();

  React.useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <Router>
      <TopProgressBar />
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="users" element={<ProtectedRoute role="Admin"><UserManagement /></ProtectedRoute>} />
          <Route path="users/new" element={<ProtectedRoute role="Admin"><UserFormPage /></ProtectedRoute>} />
          <Route path="users/:id/edit" element={<ProtectedRoute role="Admin"><UserFormPage /></ProtectedRoute>} />
          <Route path="customers" element={<CustomerManagement />} />
          <Route path="customers/new" element={<CustomerFormPage />} />
          <Route path="customers/:id/edit" element={<CustomerFormPage />} />
          <Route path="suppliers" element={<SupplierManagement />} />
          <Route path="suppliers/new" element={<SupplierFormPage />} />
          <Route path="suppliers/:id/edit" element={<SupplierFormPage />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="transactions/new" element={<TransactionFormPage />} />
          <Route path="payments" element={<Payments />} />
          <Route path="payments/new" element={<PaymentFormPage />} />
          <Route path="files/:id" element={<FileViewPage />} />
          <Route path="ledger/:type/:id" element={<Ledger />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
