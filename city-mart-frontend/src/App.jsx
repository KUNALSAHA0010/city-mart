
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import StoreDetails from "./pages/StoreDetails";
import "./App.css";

function AuthPlaceholder({ type }) {
  return (
    <div className="not-found">
      <h2>{type} Page</h2>
      <p>This feature will be developed in our authentication module.</p>
      <a href="/" className="primary-btn">Back to Home</a>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/store/:slug" element={<StoreDetails />} />
        <Route path="/login" element={<AuthPlaceholder type="Login" />} />
        <Route path="/register" element={<AuthPlaceholder type="Registration" />} />
        <Route path="*" element={<AuthPlaceholder type="404 - Page Not Found" />} />
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
