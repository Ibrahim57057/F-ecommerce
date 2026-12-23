import { Suspense, lazy, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { posts } from './data/posts';
import { useCatalog } from './hooks/useCatalog';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import SmoothScroll from './components/SmoothScroll';
import ScrollProgress from './components/ScrollProgress';
import Marquee from './components/Marquee';
import { useCart } from './context/CartContext';
import Home from './pages/Home';

const Shop = lazy(() => import('./pages/Shop'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Contact = lazy(() => import('./pages/Contact'));
const Blog = lazy(() => import('./pages/Blog'));
const Compare = lazy(() => import('./pages/Compare'));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const About = lazy(() => import('./pages/About'));
const Account = lazy(() => import('./pages/Account'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const NotFound = lazy(() => import('./pages/NotFound'));
const AdminOrders = lazy(() => import('./pages/AdminOrders'));

function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-label="Loading page">
      <span className="page-loader__spinner" />
    </div>
  );
}

const STATIC_TITLES = {
  '/': 'Furniro — Furniture eCommerce',
  '/shop': 'Shop — Furniro',
  '/cart': 'Shopping Cart — Furniro',
  '/checkout': 'Checkout — Furniro',
  '/order-success': 'Order Confirmed — Furniro',
  '/contact': 'Contact — Furniro',
  '/blog': 'Blog — Furniro',
  '/compare': 'Compare Products — Furniro',
  '/wishlist': 'Wishlist — Furniro',
  '/about': 'About — Furniro',
  '/account': 'Account — Furniro',
  '/admin': 'Admin — Furniro',
  '/forgot-password': 'Forgot Password — Furniro',
  '/reset-password': 'Reset Password — Furniro',
  '/verify-email': 'Verify Email — Furniro',
};

function resolveTitle(pathname, getProductById) {
  if (STATIC_TITLES[pathname]) return STATIC_TITLES[pathname];

  const productMatch = pathname.match(/^\/product\/([^/]+)/);
  if (productMatch) {
    const p = getProductById(decodeURIComponent(productMatch[1]));
    if (p) return `${p.name} — Furniro`;
  }

  const postMatch = pathname.match(/^\/blog\/([^/]+)/);
  if (postMatch) {
    const post = posts.find((x) => x.id === decodeURIComponent(postMatch[1]));
    if (post) return `${post.title} — Furniro`;
  }

  return 'Page not found — Furniro';
}

export default function App() {
  const { pathname } = useLocation();
  const { isOpen: cartOpen } = useCart();
  const { getProductById, products } = useCatalog();

  // keep the browser tab title in sync with the current route
  useEffect(() => {
    document.title = resolveTitle(pathname, getProductById);
  }, [pathname, getProductById, products]);

  return (
    <div className="app">
      <SmoothScroll />
      <ScrollProgress />
      <Header />
      <AnimatePresence mode="wait">
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
        >
          <Suspense fallback={<PageLoader />}>
            <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success" element={<OrderSuccess />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:id" element={<BlogPost />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/about" element={<About />} />
            <Route path="/account" element={<Account />} />
            <Route path="/admin" element={<AdminOrders />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </motion.main>
      </AnimatePresence>
      <Marquee />
      <Footer />
      <AnimatePresence>{cartOpen && <CartDrawer key="cart-drawer" />}</AnimatePresence>
    </div>
  );
}
