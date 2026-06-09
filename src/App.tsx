/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import CategoryList from "./pages/CategoryList";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";
import NotFound from "./pages/NotFound";
import ServerError from "./pages/ServerError";
// Admin Routes
import AdminLayout from "./components/AdminLayout";
import AdminDashboard from "./pages/AdminDashboard";
import AdminOrders from "./pages/AdminOrders";
import AdminOrderDetail from "./pages/AdminOrderDetail";
import AdminProducts from "./pages/AdminProducts";
import AdminProductForm from "./pages/AdminProductForm";

import AdminCustomers from "./pages/AdminCustomers";
import AdminCustomerDetail from "./pages/AdminCustomerDetail";
import AdminCoupons from "./pages/AdminCoupons";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminInventory from "./pages/AdminInventory";
import AdminAIInsights from "./pages/AdminAIInsights";
import Chatbot from "./components/Chatbot";
import AdminReturns from "./pages/AdminReturns";
import ReturnPortal from "./pages/ReturnPortal";
import ReferAndEarn from "./pages/ReferAndEarn";

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" toastOptions={{ className: 'uppercase tracking-widest font-bold text-xs' }} />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="cart" element={<Cart />} />
          <Route path="order-confirmation/:orderId?" element={<OrderConfirmation />} />
          <Route path="returns" element={<ReturnPortal />} />
          <Route path="refer-and-earn" element={<ReferAndEarn />} />
          <Route path="products/:slug" element={<ProductDetail />} />
          <Route path="500" element={<ServerError />} />
          <Route path=":category" element={<CategoryList />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/checkout" element={<Checkout />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:orderId" element={<AdminOrderDetail />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/:id" element={<AdminProductForm />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="customers/:id" element={<AdminCustomerDetail />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="inventory" element={<AdminInventory />} />
          <Route path="returns" element={<AdminReturns />} />
          <Route path="ai-insights" element={<AdminAIInsights />} />
        </Route>
      </Routes>
      <Chatbot />
    </BrowserRouter>
  );
}
