import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu, X, Wallet } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { ConfirmModal } from "./ConfirmModal";

const link = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-1.5 text-sm rounded-md transition ${
    isActive ? "bg-ink text-white" : "text-muted hover:text-ink hover:bg-line/60"
  }`;

export const Navbar = () => {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const onLogout = () => {
    setMobileOpen(false);
    setShowLogoutModal(true);
  };

  const confirmLogout = async () => {
    setShowLogoutModal(false);
    await logout();
    toast.success("Signed out");
    nav("/login");
  };

  const closeMobileMenu = () => setMobileOpen(false);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-bg/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-white">
              <Wallet size={16} />
            </div>
            <span className="text-sm font-semibold tracking-tight">SpendWise</span>
          </div>

          <nav className="hidden items-center gap-1 sm:flex">
            <NavLink to="/dashboard" className={link}>Dashboard</NavLink>
            <NavLink to="/expenses" className={link}>Expenses</NavLink>
            {user?.role === "admin" && (
              <>
                <NavLink to="/reports" className={link}>AI Reports</NavLink>
                <NavLink to="/admin" className={link}>Admin</NavLink>
              </>
            )}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-xs font-medium">{user?.name}</div>
              <div className="text-[10px] uppercase tracking-wide text-muted">{user?.role}</div>
            </div>
            <button onClick={onLogout} className="btn-ghost hidden sm:inline-flex" aria-label="Logout">
              <LogOut size={16} />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className="btn-ghost inline-flex sm:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="sm:hidden border-t border-line bg-bg/95 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-3">
              <NavLink to="/dashboard" className={link} onClick={closeMobileMenu}>
                Dashboard
              </NavLink>
              <NavLink to="/expenses" className={link} onClick={closeMobileMenu}>
                Expenses
              </NavLink>
              {user?.role === "admin" && (
                <>
                  <NavLink to="/reports" className={link} onClick={closeMobileMenu}>
                    AI Reports
                  </NavLink>
                  <NavLink to="/admin" className={link} onClick={closeMobileMenu}>
                    Admin
                  </NavLink>
                </>
              )}
              <button
                type="button"
                onClick={onLogout}
                className="btn-ghost w-full justify-start rounded-md px-3 py-2 text-left text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </header>

      <ConfirmModal
        open={showLogoutModal}
        title="Confirm Logout"
        description="Are you sure you want to log out? You will need to sign in again to continue."
        confirmLabel="Log out"
        cancelLabel="Stay logged in"
        onConfirm={confirmLogout}
        onCancel={() => setShowLogoutModal(false)}
      />
    </>
  );
};
