import React, { useState } from "react";
import { Moon, Sun, Bell, ChevronDown, User, LogOut } from "lucide-react";
import { Button } from "./ui/button.jsx";
import { useDispatch, useSelector } from "react-redux";
import { toggleDarkMode } from "../theme/themeSlice.js";
import { logout } from "../auth/authSlice.js";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const [open, setOpen] = useState(false);
  const isDark = useSelector((state) => state.theme.isDark);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <nav className="w-full h-20 flex items-center justify-end gap-4 px-6 sm:mb-4 md:mb-4">
      <Button
        onClick={() => dispatch(toggleDarkMode())}
        variant="ghost"
        size="icon"
      >
        {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </Button>

      <div className="h-8 w-px bg-slate-300 dark:bg-slate-700" />
      <div className="relative">

        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-3 rounded-full px-3 py-1 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <div className="h-9 w-9 rounded-full bg-[#0e7490] flex items-center justify-center text-white text-xs font-medium">
            SP
          </div>
          <div className="hidden sm:flex items-center gap-1">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Shivanshu Patel
            </span>
            <ChevronDown className="h-4 w-4" />
          </div>
        </button>

        {open && (
          <div className="absolute right-0 mt-3 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg overflow-hidden z-50">
            <button
              onClick={() => navigate("/profile")}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <User className="h-4 w-4" />
              Profile
            </button>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;