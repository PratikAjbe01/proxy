import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, QrCode, History, Users,
  BookOpen, BarChart3, Settings, ChevronRight, X
} from "lucide-react";
import useAuthStore from "../store/authStore";

const studentNav = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/student/dashboard" },
  { label: "Scan QR Code", icon: QrCode, to: "/student/scan" },
  { label: "Attendance History", icon: History, to: "/student/history" },
];

const facultyNav = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/faculty/dashboard" },
  { label: "Start Attendance", icon: QrCode, to: "/faculty/start-attendance" },
  { label: "Live Session", icon: BarChart3, to: "/faculty/session" },
  { label: "Reports", icon: BookOpen, to: "/faculty/reports" },
];

const adminNav = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/admin/dashboard" },
  { label: "Users", icon: Users, to: "/admin/users" },
  { label: "Departments", icon: Settings, to: "/admin/departments" },
];

const navByRole = { student: studentNav, faculty: facultyNav, admin: adminNav };

const SidebarContent = ({ onClose }) => {
  const { role, user } = useAuthStore();
  const navItems = navByRole[role] || [];

  return (
    <div className="h-full flex flex-col py-6 px-3">
      {/* Close button (mobile) */}
      {onClose && (
        <button
          onClick={onClose}
          className="lg:hidden self-end mb-4 w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {/* Nav items */}
      <nav className="flex-1 space-y-1">
        {navItems.map(({ label, icon: Icon, to }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? "bg-gradient-to-r from-green-500/20 to-emerald-500/10 text-green-400 border border-green-500/20"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-green-400" : ""}`} />
                <span className="flex-1">{label}</span>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-green-500" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="mt-auto pt-4 border-t border-white/10">
        <p className="text-xs text-gray-600 text-center capitalize">
          {role} Portal
        </p>
      </div>
    </div>
  );
};

const Sidebar = ({ isOpen, onClose }) => (
  <>
    {/* Desktop sidebar */}
    <aside className="hidden lg:block w-56 flex-shrink-0 bg-gray-900/60 border-r border-white/10 h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto">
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
            className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="lg:hidden fixed top-0 left-0 h-full w-64 bg-gray-900 border-r border-white/10 z-50 overflow-y-auto"
          >
            <SidebarContent onClose={onClose} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  </>
);

export default Sidebar;