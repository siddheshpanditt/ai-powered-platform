import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { CustomersPage } from './pages/CustomersPage';
import { CustomerDetailPage } from './pages/CustomerDetailPage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductNewPage } from './pages/ProductNewPage';
import { ProductEditPage } from './pages/ProductEditPage';
import { ChallansPage } from './pages/ChallansPage';
import { NewChallanPage } from './pages/NewChallanPage';
import { ChallanDetailPage } from './pages/ChallanDetailPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* All authenticated routes share AppLayout */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />

            {/* Customers: ADMIN, SALES, ACCOUNTS, WAREHOUSE (read) */}
            <Route path="/customers" element={
              <ProtectedRoute roles={['ADMIN', 'SALES', 'ACCOUNTS', 'WAREHOUSE']}>
                <CustomersPage />
              </ProtectedRoute>
            } />
            <Route path="/customers/:id" element={
              <ProtectedRoute roles={['ADMIN', 'SALES', 'ACCOUNTS', 'WAREHOUSE']}>
                <CustomerDetailPage />
              </ProtectedRoute>
            } />

            {/* Products: all roles can view; ADMIN/WAREHOUSE can manage */}
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/new" element={
              <ProtectedRoute roles={['ADMIN', 'WAREHOUSE']}>
                <ProductNewPage />
              </ProtectedRoute>
            } />
            <Route path="/products/:id/edit" element={
              <ProtectedRoute roles={['ADMIN', 'WAREHOUSE']}>
                <ProductEditPage />
              </ProtectedRoute>
            } />

            {/* Challans: all roles can view */}
            <Route path="/challans" element={<ChallansPage />} />
            <Route path="/challans/new" element={
              <ProtectedRoute roles={['ADMIN', 'SALES']}>
                <NewChallanPage />
              </ProtectedRoute>
            } />
            <Route path="/challans/:id" element={<ChallanDetailPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
