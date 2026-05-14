import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from './components/Layout';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Profile from './pages/Profile';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import DeliveryTracking from './pages/DeliveryTracking';
import Gamification from './pages/Gamification';
import UgcGallery from './pages/UgcGallery';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import About from './pages/About';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import Promotions from './pages/Promotions';
import Team from './pages/Team';
import Production from './pages/Production';
import QualityGallery from './pages/QualityGallery';
import Careers from './pages/Careers';
import Partnership from './pages/Partnership';
import AdminLayout from './pages/admin/AdminLayout';
import AdminInfo from './pages/admin/AdminInfo';
import AdminTables from './pages/admin/AdminTables';
import AdminProducts from './pages/admin/AdminProducts';
import Support from './pages/Support';
import { AuthProvider } from './contexts/AuthContext';
import './App.css';
import NotFound from './pages/NotFound';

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
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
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
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
              <Route path="forgot-password" element={<ForgotPassword />} />
              <Route path="reset-password" element={<ResetPassword />} />
              <Route path="admin" element={<AdminLayout />}>
                <Route index element={<AdminInfo />} />
                <Route path="tables" element={<AdminTables />} />
                <Route path="products" element={<AdminProducts />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
