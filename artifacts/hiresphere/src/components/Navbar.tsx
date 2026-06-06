import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Bell,
  ChevronDown,
  LogOut,
  User,
  Settings,
  LayoutDashboard,
  Briefcase,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useListNotifications } from "@workspace/api-client-react";
import logoPath from "@assets/ChatGPT_Image_Jun_1,_2026,_08_13_01_PM_1780522820528.png";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout, isAuthenticated, isJobSeeker, isRecruiter, isAdmin } =
    useAuth();
  const [location, setLocation] = useLocation();

  const { data: notifications } = useListNotifications();
  const unreadCount = notifications?.filter((n) => !n.readStatus).length ?? 0;

  const handleLogout = () => {
    logout();
    setLocation(BASE + "/");
  };

  const getDashboardLink = () => {
    if (isAdmin) return BASE + "/admin";
    if (isRecruiter) return BASE + "/recruiter/dashboard";
    return BASE + "/dashboard";
  };

  const publicLinks = [
    { href: BASE + "/jobs", label: "Find Jobs" },
    { href: BASE + "/companies", label: "Companies" },
    { href: BASE + "/about", label: "About" },
    { href: BASE + "/contact", label: "Contact" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href={BASE + "/"} className="flex items-center flex-shrink-0">
            <img
              src={logoPath}
              alt="HireSphere"
              className="h-20 w-auto object-contain"
            />
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {publicLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  location === link.href
                    ? "text-primary bg-primary/8"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  href={getDashboardLink()}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  href={BASE + "/notifications"}
                  className="relative p-2 rounded-md hover:bg-muted transition-colors"
                >
                  <Bell className="h-5 w-5 text-muted-foreground" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-muted transition-colors"
                      data-testid="user-menu-trigger"
                    >
                      <div className="h-7 w-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-semibold overflow-hidden">
                        {user?.profilePicture ? (
                          <img
                            src={user.profilePicture}
                            alt={user.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          user?.name?.charAt(0).toUpperCase()
                        )}
                      </div>
                      <span className="text-sm font-medium max-w-24 truncate">
                        {user?.name}
                      </span>
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <div className="px-3 py-2 border-b">
                      <p className="text-sm font-medium">{user?.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {user?.role}
                      </p>
                    </div>
                    <DropdownMenuItem asChild>
                      <Link
                        href={getDashboardLink()}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <LayoutDashboard className="h-4 w-4" /> Dashboard
                      </Link>
                    </DropdownMenuItem>
                    {isJobSeeker && (
                      <DropdownMenuItem asChild>
                        <Link
                          href={BASE + "/profile"}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <User className="h-4 w-4" /> My Profile
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isRecruiter && (
                      <DropdownMenuItem asChild>
                        <Link
                          href={BASE + "/recruiter/company"}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <Briefcase className="h-4 w-4" /> Company
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild>
                      <Link
                        href={BASE + "/settings"}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <Settings className="h-4 w-4" /> Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="text-destructive focus:text-destructive cursor-pointer"
                      data-testid="logout-btn"
                    >
                      <LogOut className="h-4 w-4 mr-2" /> Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link href={BASE + "/login"}>
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link href={BASE + "/register"}>
                  <Button size="sm" className="bg-primary hover:bg-primary/90">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 rounded-md hover:bg-muted transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            data-testid="mobile-menu-toggle"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t bg-white"
          >
            <div className="px-4 py-3 space-y-1">
              {publicLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-md"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-2 border-t mt-2">
                {isAuthenticated ? (
                  <>
                    <Link
                      href={getDashboardLink()}
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 text-sm font-medium hover:bg-muted rounded-md"
                    >
                      Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 text-sm font-medium text-destructive hover:bg-muted rounded-md"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <div className="flex gap-2">
                    <Link
                      href={BASE + "/login"}
                      onClick={() => setMobileOpen(false)}
                      className="flex-1"
                    >
                      <Button variant="outline" size="sm" className="w-full">
                        Sign In
                      </Button>
                    </Link>
                    <Link
                      href={BASE + "/register"}
                      onClick={() => setMobileOpen(false)}
                      className="flex-1"
                    >
                      <Button size="sm" className="w-full">
                        Get Started
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
