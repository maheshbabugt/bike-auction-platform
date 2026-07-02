import { Navigate, Route, Routes } from "react-router-dom";
import PageShell from "./components/layout/PageShell";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";
import AdminAuctions from "./pages/AdminAuctions";
import AdminBikes from "./pages/AdminBikes";
import AdminDashboard from "./pages/AdminDashboard";
import AuctionDetails from "./pages/AuctionDetails";
import Auctions from "./pages/Auctions";
import BuyerDashboard from "./pages/BuyerDashboard";
import Home from "./pages/Home";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Register from "./pages/Register";

const App = () => (
  <Routes>
    <Route element={<PageShell />}>
      <Route index element={<Home />} />
      <Route path="login" element={<Login />} />
      <Route path="register" element={<Register />} />
      <Route path="auctions" element={<Auctions />} />
      <Route path="auctions/:id" element={<AuctionDetails />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRoles={["BUYER"]} />}>
          <Route path="buyer/dashboard" element={<BuyerDashboard />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRoles={["ADMIN"]} />}>
        <Route path="admin" element={<AdminDashboard />} />
        <Route path="admin/bikes" element={<AdminBikes />} />
        <Route path="admin/auctions" element={<AdminAuctions />} />
        </Route>
      </Route>
      <Route path="not-found" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/not-found" replace />} />
    </Route>
  </Routes>
);

export default App;
