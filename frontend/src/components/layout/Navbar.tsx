import { useState } from "react";
import {
  Gauge,
  Gavel,
  LogIn,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? "inline-flex min-h-10 items-center rounded-xl bg-slate-950 px-4 py-2 text-sm font-black text-white shadow-sm shadow-slate-950/15"
    : "inline-flex min-h-10 items-center rounded-xl px-4 py-2 text-sm font-bold text-slate-700 hover:bg-amber-50 hover:text-slate-950";

const authButtonClass =
  "inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 hover:bg-amber-50 hover:text-slate-950";

const ProfileChip = ({
  name,
  role,
}: {
  name: string;
  role: "BUYER" | "ADMIN";
}) => (
  <div className="flex min-h-12 items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-slate-950 shadow-sm shadow-amber-900/5">
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-500 text-sm font-black text-slate-950 shadow-sm shadow-amber-500/30">
      {name.charAt(0).toUpperCase()}
    </span>
    <span className="hidden min-w-0 sm:block">
      <span className="block max-w-32 truncate text-sm font-bold leading-4">{name}</span>
      <span className="text-[11px] font-black uppercase tracking-wide text-amber-700">
        {role}
      </span>
    </span>
  </div>
);

const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const roleLinks = user?.role === "ADMIN"
    ? [
        { href: "/admin", label: "Admin", icon: ShieldCheck },
        { href: "/admin/bikes", label: "Manage Bikes", icon: Settings },
        { href: "/admin/auctions", label: "Manage Auctions", icon: Gavel },
      ]
    : user?.role === "BUYER"
      ? [{ href: "/buyer/dashboard", label: "My Bids", icon: Gauge }]
      : [];

  const mainLinks = [{ href: "/auctions", label: "Auctions" }, ...roleLinks];

  return (
    <header className="sticky top-0 z-40 border-b border-amber-200 bg-white text-slate-950 shadow-md shadow-slate-950/8">
      <nav className="mx-auto flex min-h-20 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <NavLink className="group flex items-center gap-3 text-slate-950" to="/">
          <span className="flex size-12 items-center justify-center rounded-xl bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25 ring-1 ring-amber-600/20 group-hover:bg-amber-400">
            <Gauge aria-hidden className="size-5" />
          </span>
          <span className="text-2xl font-black tracking-normal">RideBid</span>
        </NavLink>
        <div className="hidden items-center gap-2 md:flex">
          {mainLinks.map((link) => (
            <NavLink className={linkClass} key={link.href} to={link.href}>
              {link.label}
            </NavLink>
          ))}
        </div>
        <div className="hidden items-center gap-2 md:flex">
          {isAuthenticated && user ? (
            <>
              <ProfileChip name={user.name} role={user.role} />
              <button className={authButtonClass} onClick={logout} type="button">
                <LogOut aria-hidden className="size-4" /> Logout
              </button>
            </>
          ) : isAuthenticated ? (
            <div className="h-11 w-32 animate-pulse rounded-xl bg-slate-100" />
          ) : (
            <>
              <NavLink className={linkClass} to="/login">
                <LogIn aria-hidden className="inline size-4" /> Login
              </NavLink>
              <NavLink
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-sm font-black text-slate-950 shadow-sm shadow-amber-500/25 hover:bg-amber-400"
                to="/register"
              >
                <UserPlus aria-hidden className="inline size-4" /> Register
              </NavLink>
            </>
          )}
        </div>
        <button
          aria-expanded={isMobileOpen}
          aria-label={isMobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 text-slate-800 hover:bg-amber-50 md:hidden"
          onClick={() => setIsMobileOpen((current) => !current)}
          type="button"
        >
          {isMobileOpen ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
        </button>
      </nav>
      {isMobileOpen ? (
      <div className="border-t border-amber-100 bg-white px-4 py-3 md:hidden">
        <div className="flex flex-col gap-2">
          {mainLinks.map((link) => (
            <NavLink className={linkClass} key={link.href} onClick={() => setIsMobileOpen(false)} to={link.href}>
              {link.label}
            </NavLink>
          ))}
          {isAuthenticated && user ? (
            <div className="px-3 py-2">
              <ProfileChip name={user.name} role={user.role} />
            </div>
          ) : null}
          {isAuthenticated ? (
            <button
              className={authButtonClass}
              onClick={() => {
                logout();
                setIsMobileOpen(false);
              }}
              type="button"
            >
              <LogOut aria-hidden className="size-4" /> Logout
            </button>
          ) : (
            <>
              <NavLink className={linkClass} onClick={() => setIsMobileOpen(false)} to="/login">
                Login
              </NavLink>
              <NavLink className={linkClass} onClick={() => setIsMobileOpen(false)} to="/register">
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
      ) : null}
    </header>
  );
};

export default Navbar;
