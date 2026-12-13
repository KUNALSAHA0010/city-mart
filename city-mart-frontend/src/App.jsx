
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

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

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        {/* ================================
            PUBLIC PAGES
        ================================= */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/store/:slug"
          element={<StoreDetails />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* ================================
            CUSTOMER PAGES
        ================================= */}

        <Route
          path="/customer/profile"
          element={<CustomerProfile />}
        />

        {/* ================================
            SHOP OWNER PAGES
        ================================= */}

        {/* Shop Owner Dashboard */}
        <Route
          path="/shop-owner/dashboard"
          element={<OwnerDashboard />}
        />

        {/* Shop Owner My Profile */}
        <Route
          path="/shop-owner/profile"
          element={<OwnerProfile />}
        />

        {/* Shop Owner Verification */}
        <Route
          path="/shop-owner/verification"
          element={<OwnerVerification />}
        />

        {/* Buy Shop Listing Slot */}
        <Route
          path="/shop-owner/buy-slot"
          element={<BuySlot />}
        />

        {/* Create Store */}
        <Route
          path="/shop-owner/create-store"
          element={<CreateStore />}
        />

        {/* Manage Store */}
        <Route
          path="/shop-owner/manage-store/:storeId"
          element={<ManageStore />}
        />

      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
