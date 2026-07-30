import React from "react";
import { useNavigate } from "react-router-dom";
import { Home, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-[--background] flex items-center justify-center p-3">
      <div className="max-w-md w-full text-center space-y-8">

        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="relative">
              <div className="text-[120px] font-black text-[#0e7490]/10 dark:text-[#0e7490]/20 select-none">
                404
              </div>
            </div>
          </div>
          
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Page Not Found
          </h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
            Oops! The page you are looking for doesn't exist or has been moved.
          </p>
        </div>

        <div className="pt-4">
          <Button 
            onClick={() => navigate("/login")}
            className="h-12 px-8 bg-[#0e7490] hover:bg-[#0b5d75] text-white font-medium shadow-sm transition-all duration-300"
          >
            <Home className="w-4 h-4 mr-2" />
            Back to Login
          </Button>
        </div>

        <p className="text-xs text-slate-400 dark:text-slate-600">
          If you believe this is a mistake, please contact support.
        </p>

      </div>
    </div>
  );
};

export default NotFound;