import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, QrCode, History, Users,
  BookOpen, BarChart3, Settings, ChevronRight, X, Cpu
} from "lucide-react";
import useAuthStore from "../store/authStore";

const studentNav = [
  { label: "DASHBOARD", icon: LayoutDashboard, to: "/student/dashboard" },
  { label: "SCAN_QR_CODE", icon: QrCode, to: "/student/scan" },
  { label: "ATTENDANCE_HISTORY", icon: History, to: "/student/history" },
];

const facultyNav = [
  { label: "DASHBOARD", icon: LayoutDashboard, to: "/faculty/dashboard" },
  { label: "START_ATTENDANCE", icon: QrCode, to: "/faculty/start-attendance" },
  { label: "LIVE_SESSION", icon: BarChart3, to: "/faculty/session" },
  { label: "REPORTS", icon: BookOpen, to: "/faculty/reports" },
];

const adminNav = [
  { label: "DASHBOARD", icon: LayoutDashboard, to: "/admin/dashboard" },
  { label: "USER_MANAGEMENT", icon: Users, to: "/admin/users" },
  { label: "DEPT_CONFIG", icon: Settings, to: "/admin/departments" },
];

const navByRole = { student: studentNav, faculty: facultyNav, admin: adminNav };

const SidebarContent = ({ onClose }) => {
  const { role } = useAuthStore();
  const navItems = navByRole[role] || [];

  return (
    <div className="h-full flex flex-col py-6 px-4">
      {/* Mobile Close Button */}
      {onClose && (
        <button
          onClick={onClose}
          className="lg:hidden self-end mb-6 w-8 h-8 flex items-center justify-center border border-[#2A2D35] text-[#64748B] hover:text-[#00D4FF]"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {/* Role Indicator */}
      <div className="mb-8 px-2">
        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#64748B] font-bold mb-1">Authorization_Level</p>
        <div className="text-[#00D4FF] font-mono text-xs font-black tracking-widest uppercase italic">
          {role}::active
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 space-y-2">
        {navItems.map(({ label, icon: Icon, to }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-3 border transition-all duration-200 ${
                isActive
                  ? "bg-[#00D4FF]/10 border-[#00D4FF] text-[#00D4FF]"
                  : "bg-transparent border-transparent text-[#64748B] hover:text-[#F1F5F9] hover:border-[#2A2D35]"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`w-4 h-4 transition-transform duration-300 ${isActive ? "scale-110" : "group-hover:text-[#00D4FF]"}`} />
                <span className="flex-1 font-mono text-[11px] font-bold tracking-wider">{label}</span>
                {isActive && (
                   <motion.div layoutId="activeIndicator">
                      <ChevronRight className="w-3.5 h-3.5" />
                   </motion.div>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer System Stats */}
      <div className="mt-auto pt-6 border-t border-[#2A2D35]/50">
        <div className="flex items-center gap-3 px-2">
          <div className="relative">
            <Cpu className="w-4 h-4 text-[#334155]" />
            <div className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-[#10B981] animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="text-[8px] font-mono text-[#334155] font-black leading-none uppercase">Core_System</span>
            <span className="text-[9px] font-mono text-[#64748B] font-bold uppercase">v3.0.2-Stable</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const Sidebar = ({ isOpen, onClose }) => (
  <>
    {/* Desktop sidebar */}
    <aside className="hidden lg:block w-64 flex-shrink-0 bg-[#0D0F14] border-r border-[#2A2D35] h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto">
      <SidebarContent />
    </aside>

    {/* Mobile drawer */}
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="lg:hidden fixed inset-0 bg-black/80 z-40 backdrop-blur-md"
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="lg:hidden fixed top-0 left-0 h-full w-72 bg-[#0A0C10] border-r border-[#2A2D35] z-50 overflow-y-auto"
          >
            <SidebarContent onClose={onClose} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  </>
);

export default Sidebar;