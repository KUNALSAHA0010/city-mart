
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
import BuySlot from "./pages/owner/BuySlot";
import CreateStore from "./pages/owner/CreateStore";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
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
          path="/shop-owner/buy-slot"
          element={<BuySlot />}
        />

        <Route
          path="/shop-owner/create-store"
          element={<CreateStore />}
        />

      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
