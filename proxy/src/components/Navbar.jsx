import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { LogOut, User, Bell, QrCode } from "lucide-react";
import useAuthStore from "../store/authStore";
import { logoutUser } from "../services/authService";
import toast from "react-hot-toast";

const Navbar = ({ onMenuClick }) => {
  const { user, token, logout, role } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutUser(token);
    } finally {
      logout();
      navigate("/login");
      toast.success("Logged out successfully");
    }
  };

  const roleColors = {
    student: "from-cyan-500 to-blue-500",
    faculty: "from-purple-500 to-pink-500",
    admin: "from-orange-500 to-red-500",
  };

  return (
    <header className="h-16 border-b border-white/10 bg-gray-900/80 backdrop-blur-xl flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
      {/* Left: Logo + menu toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
        >
          <span className="sr-only">Menu</span>
          <div className="w-5 flex flex-col gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="block h-0.5 w-full bg-white/70 rounded" />
            ))}
          </div>
        </button>
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
            <QrCode className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-white hidden sm:block">
            Smart<span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">Attend</span>
          </span>
        </Link>
      </div>

      {/* Right: User info */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-gray-400 hover:text-white">
          <Bell className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-xl">
          <div className={`w-7 h-7 bg-gradient-to-br ${roleColors[role] || "from-gray-500 to-gray-600"} rounded-lg flex items-center justify-center`}>
            <User className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="hidden sm:block">
            <p className="text-white text-sm font-medium leading-none">{user?.name?.split(" ")[0]}</p>
            <p className="text-gray-500 text-xs capitalize">{role}</p>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleLogout}
          className="w-9 h-9 flex items-center justify-center rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors border border-red-500/20"
        >
          <LogOut className="w-4 h-4" />
        </motion.button>
      </div>
    </header>
  );
};

export default Navbar;