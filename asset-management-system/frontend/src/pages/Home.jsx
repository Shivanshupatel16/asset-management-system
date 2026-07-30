import { useState } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  PieChart,
  Activity,
  ShieldCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {loginUser} from "@/auth/authSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

const LoginPage = () => {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex font-sans light">
      <div className="hidden md:flex flex-col w-1/2 bg-[#f4f8fa] p-12 relative overflow-hidden justify-center">
        <div className="z-10 flex flex-col w-full max-w-md mx-auto">
          <div className="mb-12 flex justify-center">
            <div className="flex flex-col items-center">
              <img
                src="/assetra.png"
                alt="Logo"
                className="w-32 h-32 object-contain mb-2"
              />
            </div>
          </div>

          <div className="mb-8 space-y-4 text-center">
            <h2 className="text-[28px] font-semibold text-slate-800 leading-tight">
              Unified Digital Asset
              <br />
              Portfolio Tracking
              <br />
              and Optimization
              <br />
              Platform
            </h2>
            <div className="w-10 h-1 bg-[#0e7490] mx-auto"></div>
            <p className="text-slate-500 text-lg leading-relaxed">
              Empowering smarter decisions with real-time insights, analytics,
              and performance tracking.
            </p>
          </div>

          <div className="space-y-6 mt-4 max-w-sm mx-auto w-full">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-white/80 rounded-full shadow-sm">
                <PieChart className="w-5 h-5 text-slate-700" />
              </div>
              <div>
                <p className="font-medium text-slate-800 text-sm">
                  Portfolio Overview
                </p>
                <p className="text-slate-500 text-xs">
                  Track performance and allocation
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 bg-white/80 rounded-full shadow-sm">
                <Activity className="w-5 h-5 text-slate-700" />
              </div>
              <div>
                <p className="font-medium text-slate-800 text-sm">
                  Real-time Analytics
                </p>
                <p className="text-slate-500 text-xs">
                  Actionable insights at your fingertips
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 bg-white/80 rounded-full shadow-sm">
                <ShieldCheck className="w-5 h-5 text-slate-700" />
              </div>
              <div>
                <p className="font-medium text-slate-800 text-sm">
                  Secure & Reliable
                </p>
                <p className="text-slate-500 text-xs">
                  Enterprise-grade security and uptime
                </p>
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#e0f2fe] to-transparent opacity-50 z-0 pointer-events-none" />
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="text-center space-y-2 mb-8">
            <div className="inline-flex items-center justify-center mb-2">
              <Lock className="w-10 h-10 text-[#0e7490]" strokeWidth={2} />
            </div>
            <h2 className="text-2xl font-semibold text-slate-900">
              Welcome Back
            </h2>
          </div>

          <Card className="border border-slate-200 shadow-sm bg-white">
            <CardContent className="p-6 bg-white">
              <LoginForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

const LoginForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const result = await dispatch(
        loginUser({
          email,
          password,
        }),
      ).unwrap();
      
      if(result.user.role === "Admin" ) {
        navigate("/dashboard");
      }else if(result.user.role === "Employee") {
        navigate("/my-assets");
      }
      else if(result.user.role === "Manager") {
        navigate("/manager-dashboard");
      }
    } catch (error) {
      console.log("Login failed:", error);
    }
  };
  return (
    <form className="space-y-6 bg-white" onSubmit={handleLogin}>
      <div className="space-y-4">
        <div className="relative">
          <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="pl-10 h-11 border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:ring-[#0e7490]"
            required
          />
        </div>

        <div className="relative">
          <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pl-10 pr-10 h-11 border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:ring-[#0e7490]"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none bg-white z-10"
          >
            {showPassword ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      <Button
        type="submit"
        className="w-full h-11 bg-[#0e7490] hover:bg-[#0b5d75] text-white font-medium"
      >
        Log In
      </Button>
    </form>
  );
};

export default LoginPage;
