import { motion } from "framer-motion";
import { Bell, LogOut, Menu, ShieldCheck, UserCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { logoutUser } from "../lib/api";
import { useAuthStore } from "../store/authStore";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { accessToken, refreshToken, user, clearSession } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const isLanding = location.pathname === "/";

  async function handleLogout() {
    if (accessToken) {
      try {
        await logoutUser(accessToken, refreshToken);
      } catch {
        // proceed with local sign-out
      }
    }
    clearSession();
    navigate("/login");
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navBg =
    isLanding && !scrolled
      ? "border-transparent bg-transparent"
      : "border-slate-200/80 bg-white/95 shadow-2xs backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95";

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${navBg}`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#243B64] text-white shadow-xs">
            <ShieldCheck className="h-5 w-5 text-[#10B981]" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight text-[#111827] dark:text-white">
              RentSafe
            </span>
            <span className="text-[10px] font-semibold tracking-wider text-[#64748B] dark:text-slate-400">
              VERIFIED RENTAL ECOSYSTEM
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex">
          {user ? (
            <>
              <Link
                to="/marketplace"
                className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
              >
                Explore
              </Link>
              {(user.role === "landlord" || user.role === "broker" || user.role === "admin") && (
                <Link
                  to="/properties"
                  className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
                >
                  Properties
                </Link>
              )}
              {user.role === "landlord" && (
                <Link
                  to="/landlord/tenants"
                  className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
                >
                  Tenants
                </Link>
              )}
              {user.role === "tenant" && (
                <Link
                  to="/tenant/saved-properties"
                  className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
                >
                  Saved
                </Link>
              )}
              <Link
                to="/applications"
                className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
              >
                Applications
              </Link>
              <Link
                to="/agreements"
                className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
              >
                Agreements
              </Link>
              <Link
                to="/tenancy"
                className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
              >
                Ledger
              </Link>
              <Link
                to="/maintenance"
                className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
              >
                Maintenance
              </Link>
              <Link
                to="/messages"
                className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
              >
                Messages
              </Link>
              <Link
                to="/ai"
                className="text-sm font-semibold text-[#10B981] transition-colors hover:text-emerald-400"
              >
                AI
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/"
                className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
              >
                Home
              </Link>
              <Link
                to="/marketplace"
                className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
              >
                Explore Properties
              </Link>
              <a
                href="/#how-it-works"
                className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
              >
                How It Works
              </a>
              <a
                href="/#for-tenants"
                className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
              >
                For Tenants
              </a>
              <a
                href="/#for-landlords"
                className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
              >
                For Landlords
              </a>
              <a
                href="/#for-brokers"
                className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
              >
                For Brokers
              </a>
            </>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <ThemeToggle />
          {user ? (
            <>
              <Link
                to="/notifications"
                aria-label="Notifications"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                <Bell className="h-4 w-4" />
              </Link>
              <Link
                to={user.role === "landlord" || user.role === "broker" ? "/landlord/profile" : "/tenant/profile"}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <UserCheck className="h-3.5 w-3.5 text-[#10B981]" />
                Profile
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#172554] px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1e3a8a]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-[#111827] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#243B64] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1b2d4d]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-900 md:hidden">
          <div className="flex flex-col gap-2.5">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Home
            </Link>
            <Link
              to="/marketplace"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Explore Properties
            </Link>
            <a
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              How It Works
            </a>
            <a
              href="/#for-landlords"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              For Landlords
            </a>
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              {user ? (
                <>
                  <Link
                    to={user.role === "landlord" || user.role === "broker" ? "/landlord/profile" : "/tenant/profile"}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    Profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      handleLogout();
                    }}
                    className="rounded-xl bg-[#172554] px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-[#243B64] px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </motion.header>
  );
}
