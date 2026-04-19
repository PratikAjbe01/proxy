import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { LogOut, User, Bell, Shield, Terminal } from "lucide-react";
import useAuthStore from "../store/authStore";
import { logoutUser } from "../services/authService";
import toast from "react-hot-toast";

const Navbar = ({ onMenuClick }) => {
  const { user, token, logout, role } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      // Logic for session termination
      await logoutUser(token);
    } finally {
      logout();
      navigate("/login");
      toast.success("SESSION_TERMINATED");
    }
  };

  return (
    <header className="h-16 border-b border-[#2A2D35] bg-[#0A0C10]/90 backdrop-blur-md flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
      
      {/* Left: Terminal Brand & Menu */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden w-10 h-10 flex flex-col items-center justify-center border border-[#2A2D35] hover:border-[#00D4FF] transition-colors group"
        >
          <div className="w-5 flex flex-col gap-1">
            <span className="block h-0.5 w-full bg-[#00D4FF] group-hover:shadow-[0_0_8px_#00D4FF]" />
            <span className="block h-0.5 w-3/4 bg-[#00D4FF] group-hover:shadow-[0_0_8px_#00D4FF]" />
            <span className="block h-0.5 w-full bg-[#00D4FF] group-hover:shadow-[0_0_8px_#00D4FF]" />
          </div>
        </button>

        <div className="flex items-center gap-3">
          <Shield className="w-6 h-6 text-[#00D4FF]" strokeWidth={1.5} />
          <div className="hidden sm:block">
            <h1 className="text-lg font-black tracking-tighter text-[#00D4FF] uppercase leading-none">
              ProxyShield
            </h1>
            <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-[#64748B] mt-1">
              Mainframe_Access
            </p>
          </div>
        </div>
      </div>

      {/* Right: Operator Intel & Session Control */}
      <div className="flex items-center gap-3">
        
        {/* Alerts / Logs */}
        <button className="hidden md:flex w-10 h-10 items-center justify-center border border-[#2A2D35] text-[#334155] hover:text-[#00D4FF] hover:border-[#00D4FF] transition-all">
          <Bell className="w-4 h-4" />
        </button>

        {/* User Identity Chip */}
        <div className="flex items-center gap-3 px-3 py-1.5 bg-[#111318] border border-[#2A2D35]">
          <div className="w-7 h-7 bg-[#0A0C10] border border-[#00D4FF]/30 flex items-center justify-center">
            <User className="w-3.5 h-3.5 text-[#00D4FF]" />
          </div>
          <div className="hidden sm:block border-l border-[#2A2D35] pl-3">
            <p className="text-[#F1F5F9] font-mono text-[10px] font-black uppercase leading-none tracking-tight">
              {user?.name?.split(" ")[0] || "OPERATOR"}
            </p>
            <p className="text-[#64748B] font-mono text-[8px] uppercase tracking-widest mt-1">
              ID: {role}_SECURED
            </p>
          </div>
        </div>

        {/* Logout / Kill Switch */}
        <motion.button
          whileHover={{ backgroundColor: "rgba(239, 68, 68, 0.1)" }}
          whileTap={{ scale: 0.98 }}
          onClick={handleLogout}
          className="h-10 px-3 flex items-center gap-2 border border-red-500/30 text-red-500 hover:border-red-500 transition-all group"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden lg:block font-mono text-[10px] font-black uppercase tracking-tighter">
            Kill_Session
          </span>
        </motion.button>
      </div>
    </header>
  );
};

export default Navbar;