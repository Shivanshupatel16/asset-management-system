import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { LayoutGrid, Briefcase, BarChart3, User, Users, CheckCircle, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const currentPath = location.pathname;

  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const role = user?.role || "Employee";
  const menuItems = [];

  if (role === "Employee") {
    menuItems.push({
      id: "my-assets",
      label: "MY ASSETS",
      icon: Briefcase,
      path: "/my-assets",
    });
  }

  if (role === "Admin") {
    menuItems.push({
      id: "dashboard",
      label: "DASHBOARD",
      icon: LayoutGrid,
      path: "/dashboard",
    });
    menuItems.push({
      id: "assets",
      label: "ASSETS",
      icon: Briefcase,
      path: "/assets",
    });
    menuItems.push({
      id: "analytics",
      label: "ANALYTICS",
      icon: BarChart3,
      path: "/analytics",
    });
    menuItems.push({
      id: "employees",
      label: "EMPLOYEES",
      icon: Users,
      path: "/employees",
    });
  } 

  else if (role === "Manager") {
     menuItems.push({
      id: "manager-dashboard",
      label: "DASHBOARD",
      icon: LayoutGrid,
      path: "/manager-dashboard",
    });
    menuItems.push({
      id: "approval",
      label: "APPROVAL",
      icon: CheckCircle,
      path: "/approval",
    });
  }

  menuItems.push({
    id: "profile",
    label: "PROFILE",
    icon: User,
    path: "/profile",
  });

  const handleNavigation = (path) => {
    navigate(path);
    setIsMobileOpen(false);
  };

  return (
    <>
      <div className="lg:hidden fixed top-4 left-4 z-40">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="h-10 w-10 rounded-lg bg-[--card] border border-[--border] shadow-md text-[--foreground] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 z-50 h-screen w-[280px] bg-[--card] flex flex-col px-6 py-8 border-r border-[--border] shadow-2xl lg:shadow-none transition-transform duration-300 ease-in-out
          ${isMobileOpen ? "translate-x-0" : "-translate-x-full"} 
          lg:translate-x-0 lg:block lg:w-72
        `}
      >
        <button
          onClick={() => setIsMobileOpen(false)}
          className="lg:hidden absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="h-5 w-5 text-[--foreground]" />
        </button>

        <div
          className="flex items-center gap-3 mb-12 pl-2 cursor-pointer"
          onClick={() => handleNavigation(
            role === "Admin" ? "/dashboard" :
            role === "Manager" ? "/manager-dashboard" :
            "/my-assets"
          )}
        >
          <img
            src="/assetra.png"
            alt="ASSETRA"
            className="h-11 w-auto object-contain"
          />
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-[--foreground] tracking-tight leading-none">
              ASSETRA
            </h1>
            <p className="text-[9px] tracking-widest text-slate-500 dark:text-slate-400 uppercase mt-1">
              Asset Management Platform
            </p>
          </div>
        </div>

        <nav className="flex flex-col gap-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              currentPath === item.path ||
              (item.path === "/dashboard" && currentPath === "/") ||
              (role === "Employee" && item.id === "my-assets" && currentPath === "/my-assets");

            return (
              <Button
                key={item.id}
                variant="ghost"
                onClick={() => handleNavigation(item.path)}
                className={`
                  w-full justify-start items-center gap-4 h-14 px-4 rounded-xl transition-all cursor-pointer
                  ${
                    isActive
                      ? "bg-slate-100 dark:bg-slate-800/60 text-[#0e7490] dark:text-emerald-400"
                      : "bg-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white"
                  }
                `}
              >
                <Icon
                  className={`w-5 h-5 transition-colors ${isActive ? "text-[#0e7490] dark:text-emerald-400" : "text-slate-600 dark:text-slate-400"}`}
                  strokeWidth={1.5}
                />
                <span className="text-sm font-medium tracking-wide">
                  {item.label}
                </span>
              </Button>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;