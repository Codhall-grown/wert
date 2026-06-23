import { createBrowserRouter } from 'react-router';
import { Root } from './Root';
import { HomePage } from './components/HomePage';
import { LoginPage } from './components/LoginPage';
import { CatalogPage } from './components/CatalogPage';
import { ConfiguratorPage } from './components/ConfiguratorPage';
import { CartPage } from './components/CartPage';
import { CheckoutPage } from './components/CheckoutPage';
import { DashboardPage } from './components/DashboardPage';
import { AdminPage } from './components/AdminPage';
import { ProductPage } from './components/ProductPage';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { index: true, Component: HomePage },
      { path: 'login', Component: LoginPage },
      { path: 'catalog', Component: CatalogPage },
      { path: 'product/:id', Component: ProductPage },
      { path: 'configurator', Component: ConfiguratorPage },
      { path: 'cart', Component: CartPage },
      { path: 'checkout', Component: CheckoutPage },
      // /dashboard: solo usuarios autenticados.
      {
        path: 'dashboard',
        element: (
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        ),
      },
      // /admin: solo usuarios con rol admin.
      {
        path: 'admin',
        element: (
          <AdminRoute>
            <AdminPage />
          </AdminRoute>
        ),
      },
    ],
  },
]);
