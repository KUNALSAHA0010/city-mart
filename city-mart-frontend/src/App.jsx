
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  Navigate
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";

import AdminRoute from "./components/admin/AdminRoute";
import AdminLayout from "./components/admin/AdminLayout";

// Public Pages
import Home from "./pages/Home";
import StoreDetails from "./pages/StoreDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Customer Pages
import CustomerProfile from "./pages/customer/CustomerProfile";

// Shop Owner Pages
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import OwnerProfile from "./pages/owner/OwnerProfile";
import OwnerVerification from "./pages/owner/OwnerVerification";
import BuySlot from "./pages/owner/BuySlot";
import CreateStore from "./pages/owner/CreateStore";
import ManageStore from "./pages/owner/ManageStore";
import StoreModules from "./pages/owner/StoreModules";

// New Shop Dashboard
import ShopDashboard from "./pages/owner/ShopDashboard";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminShopOwners from "./pages/admin/AdminShopOwners";
import AdminOwnerVerification from "./pages/admin/AdminOwnerVerification";
import AdminStores from "./pages/admin/AdminStores";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminCustomers from "./pages/admin/AdminCustomers";

import "./App.css";

// Main Layout for Public, Customer and Shop Owner Pages
function MainLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>

        {/* ===================================== */}
        {/* PUBLIC, CUSTOMER AND SHOP OWNER PAGES */}
        {/* ===================================== */}

        <Route element={<MainLayout />}>

          {/* Public Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/store/:slug" element={<StoreDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Customer Pages */}
          <Route
            path="/customer/profile"
            element={<CustomerProfile />}
          />

          {/* Shop Owner Pages */}
          <Route
            path="/shop-owner/dashboard"
            element={<OwnerDashboard />}
          />

          <Route
            path="/shop-owner/profile"
            element={<OwnerProfile />}
          />

          <Route
            path="/shop-owner/verification"
            element={<OwnerVerification />}
          />

          <Route
            path="/shop-owner/buy-slot"
            element={<BuySlot />}
          />

          <Route
            path="/shop-owner/create-store"
            element={<CreateStore />}
          />

          <Route
            path="/shop-owner/manage-store/:storeId"
            element={<ManageStore />}
          />

          <Route
            path="/shop-owner/stores/:storeId/modules"
            element={<StoreModules />}
          />

        </Route>

        {/* ===================================== */}
        {/* INDIVIDUAL SHOP DASHBOARD */}
        {/* No Main Navbar or Footer */}
        {/* ===================================== */}

        <Route
          path="/shop-owner/stores/:storeId/dashboard"
          element={<ShopDashboard />}
        />

        {/* ================= */}
        {/* ADMIN PANEL ROUTES */}
        {/* ================= */}

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >

          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<AdminDashboard />}
          />

          <Route
            path="shop-owners"
            element={<AdminShopOwners />}
          />

          <Route
            path="verifications"
            element={<AdminOwnerVerification />}
          />

          <Route
            path="stores"
            element={<AdminStores />}
          />

          <Route
            path="categories"
            element={<AdminCategories />}
          />

          <Route
            path="customers"
            element={<AdminCustomers />}
          />

        </Route>

        {/* ========== */}
        {/* FALLBACK */}
        {/* ========== */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
