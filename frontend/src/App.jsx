import { Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import Home from "./pages/Home";
import Donations from "./pages/Donations";
import DonationDetails from "./pages/DonationDetails";
import DonateFood from "./pages/DonateFood";
import ManageDonations from "./pages/ManageDonations";
import EditDonation from "./pages/EditDonation";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import AdminReports from "./pages/AdminReports";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return <AuthProvider><div className="app-shell">
    <ScrollToTop /><Navbar />
    <main><Routes>
      <Route path="/" element={<Home />} />
      <Route path="/donations" element={<Donations />} />
      <Route path="/donations/:id" element={<DonationDetails />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/donate" element={<ProtectedRoute roles={["PROVIDER"]}><DonateFood /></ProtectedRoute>} />
      <Route path="/manage" element={<ProtectedRoute roles={["PROVIDER"]}><ManageDonations /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute roles={["ADMIN"]}><AdminReports /></ProtectedRoute>} />
      <Route path="/edit/:id" element={<ProtectedRoute roles={["PROVIDER"]}><EditDonation /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes></main>
    <Footer />
  </div></AuthProvider>;
}
