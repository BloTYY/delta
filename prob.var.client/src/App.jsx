import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from './components/Layout';
import BackendWarning from './components/BackendWarning';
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
import About from './pages/About';
import Blog from './pages/Blog';
import Promotions from './pages/Promotions';
import Team from './pages/Team';
import Production from './pages/Production';
import QualityGallery from './pages/QualityGallery';
import Careers from './pages/Careers';
import Partnership from './pages/Partnership';
import AdminDashboard from './pages/admin/Dashboard';
import { AuthProvider } from './contexts/AuthContext';
import './App.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      onError: (error) => {
        if (error.code === 'ECONNREFUSED' || error.message?.includes('Network Error')) {
          console.warn('Backend server is not running. Please start the backend server first.');
        }
      },
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BackendWarning />
        <Router>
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
              <Route path="promotions" element={<Promotions />} />
              <Route path="team" element={<Team />} />
              <Route path="production" element={<Production />} />
              <Route path="quality" element={<QualityGallery />} />
              <Route path="careers" element={<Careers />} />
              <Route path="partnership" element={<Partnership />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
              <Route path="admin/*" element={<AdminDashboard />} />
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
