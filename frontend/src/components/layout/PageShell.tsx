import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import Navbar from "./Navbar";

const PageShell = () => (
  <div className="min-h-screen bg-slate-100">
    <a
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-amber-400 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-slate-950"
      href="#main-content"
    >
      Skip to main content
    </a>
    <Navbar />
    <main id="main-content">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default PageShell;
