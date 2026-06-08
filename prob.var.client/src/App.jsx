import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Suspense, lazy } from 'react';
import Layout from './components/Layout';
import { Skeleton } from './components/ui';

const Home = lazy(() => import('./pages/Home'));
const Catalog = lazy(() => import('./pages/Catalog'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Profile = lazy(() => import('./pages/Profile'));
const Orders = lazy(() => import('./pages/Orders'));
const OrderDetail = lazy(() => import('./pages/OrderDetail'));
const DeliveryTracking = lazy(() => import('./pages/DeliveryTracking'));
const Gamification = lazy(() => import('./pages/Gamification'));
const UgcGallery = lazy(() => import('./pages/UgcGallery'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const About = lazy(() => import('./pages/About'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const Promotions = lazy(() => import('./pages/Promotions'));
const Team = lazy(() => import('./pages/Team'));
const Production = lazy(() => import('./pages/Production'));
const QualityGallery = lazy(() => import('./pages/QualityGallery'));
const Careers = lazy(() => import('./pages/Careers'));
const Partnership = lazy(() => import('./pages/Partnership'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminInfo = lazy(() => import('./pages/admin/AdminInfo'));
const AdminTables = lazy(() => import('./pages/admin/AdminTables'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const UgcModeration = lazy(() => import('./pages/admin/UgcModeration'));
const Compare = lazy(() => import('./pages/Compare'));
const Support = lazy(() => import('./pages/Support'));
const NotFound = lazy(() => import('./pages/NotFound'));
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { CompareProvider } from './contexts/CompareContext';
import './App.css';
import ErrorBoundary from './components/ErrorBoundary';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 60 * 1000, // кэшируем, чтобы страницы грузились быстрее
      refetchOnMount: false,
    },
  },
});

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
        <CompareProvider>
        <ToastProvider>
        <AuthProvider>
          <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Suspense fallback={<Skeleton variant="page" />}>
              <Routes>
                <Route path="/" element={<Layout />}>
                  <Route index element={<Home />} />
                  <Route path="catalog" element={<Catalog />} />
                  <Route path="product/:id" element={<ProductDetail />} />
                  <Route path="cart" element={<Cart />} />
                  <Route path="checkout" element={<Checkout />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="orders" element={<Orders />} />
                  <Route path="order/:id" element={<OrderDetail />} />
                  <Route path="tracking/:orderId" element={<DeliveryTracking />} />
                  <Route path="gamification" element={<Gamification />} />
                  <Route path="gallery" element={<UgcGallery />} />
                  <Route path="about" element={<About />} />
                  <Route path="blog" element={<Blog />} />
                  <Route path="blog/:id" element={<BlogPost />} />
                  <Route path="promotions" element={<Promotions />} />
                  <Route path="team" element={<Team />} />
                  <Route path="production" element={<Production />} />
                  <Route path="quality" element={<QualityGallery />} />
                  <Route path="careers" element={<Careers />} />
                  <Route path="partnership" element={<Partnership />} />
                  <Route path="support" element={<Support />} />
                  <Route path="compare" element={<Compare />} />
                  <Route path="login" element={<Login />} />
                  <Route path="register" element={<Register />} />
                  <Route path="forgot-password" element={<ForgotPassword />} />
                  <Route path="reset-password" element={<ResetPassword />} />
                  <Route path="admin" element={<AdminLayout />}>
                    <Route index element={<AdminInfo />} />
                    <Route path="tables" element={<AdminTables />} />
                    <Route path="products" element={<AdminProducts />} />
                    <Route path="ugc-moderation" element={<UgcModeration />} />
                  </Route>
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </Router>
        </AuthProvider>
        </ToastProvider>
        </CompareProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
