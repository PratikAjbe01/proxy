import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  QrCode,
  BookOpen,
  TrendingUp,
  Calendar,
  CheckCircle,
  LogOut,
  Menu,
  X,
  Shield,
  Activity,
} from "lucide-react";

import useAuthStore from "../../store/authStore";
import { studentAPI } from "../../services/authService";
import Loader from "../../components/Loader";
import { formatDate } from "../../utils/helpers";

const StudentDashboard = () => {
  const { user, token, logout } = useAuthStore();
  const navigate = useNavigate();

  const [dashData, setDashData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    studentAPI
      .getDashboard(token)
      .then((data) => setDashData(data))
      .catch(() =>
        setDashData({
          stats: {
            totalClasses: 0,
            attendedClasses: 0,
            percentage: 0,
            enrolledSubjects: 0,
          },
        })
      )
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0A0C10]">
        <Loader />
      </div>
    );
  }

  // Extract stats safely
  const stats = dashData?.stats || {};
  const percentage = stats.percentage || 0;
  const attended = stats.attendedClasses || 0;
  const total = stats.totalClasses || 0;
  const subjects = stats.enrolledSubjects || 0;
  const lastAttendance = stats.lastAttendance || null;

  // Circular progress math
  const radius = 15.9;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#0A0C10] text-[#F1F5F9] font-sans selection:bg-[#00D4FF] selection:text-[#0A0C10] relative overflow-hidden">
      
      {/* Tactical UI Artifacts - Background Grid */}
      <div className="absolute inset-0 pointer-events-none opacity-5">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(0,212,255,0.02),rgba(0,255,0,0.01),rgba(0,212,255,0.02))] bg-[length:100%_4px,3px_100%]" />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="relative z-10"
      >
        {/* Header Navigation */}
        <div className="border-b border-[#2A2D35]/50 bg-[#0A0C10]/80 backdrop-blur-sm sticky top-0 z-20">
          <div className="px-4 sm:px-6 lg:px-10 py-4 flex items-center justify-between">
            
            {/* Brand */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <Shield className="w-7 h-7 text-[#00D4FF]" strokeWidth={1.5} />
              <h1 className="text-lg font-semibold tracking-tight text-[#00D4FF] uppercase hidden sm:block">
                ProxyShield
              </h1>
            </motion.div>

            {/* Desktop Navigation */}
            <div className="hidden sm:flex items-center gap-6">
              <div className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold px-4 py-2 border border-[#2A2D35] rounded-sm">
                SEC_ID: {user?.rollNumber}
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-[#64748B] hover:text-[#00D4FF] border border-[#2A2D35] rounded-sm hover:border-[#00D4FF] transition-all"
              >
                <LogOut className="w-4 h-4" />
                <span>Terminate</span>
              </button>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="sm:hidden text-[#64748B] hover:text-[#00D4FF] transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-[#2A2D35]/50 px-4 py-4 sm:hidden flex flex-col gap-3"
            >
              <div className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold px-4 py-2 border border-[#2A2D35] rounded-sm">
                SEC_ID: {user?.rollNumber}
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 w-full px-4 py-2 text-[10px] font-black uppercase tracking-widest text-[#64748B] hover:text-[#00D4FF] border border-[#2A2D35] rounded-sm hover:border-[#00D4FF] transition-all"
              >
                <LogOut className="w-4 h-4" />
                <span>Terminate Session</span>
              </button>
            </motion.div>
          )}
        </div>

        {/* Main Content */}
        <div className="px-4 sm:px-6 lg:px-10 py-8 space-y-8">
          
          {/* Welcome Header */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-2"
          >
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#00D4FF]" strokeWidth={1.5} />
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Welcome, {user?.name}
              </h2>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#64748B] font-bold">
              Active Session • System Operational
            </p>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              {
                id: "attendance",
                label: "Attendance",
                value: `${percentage}%`,
                icon: TrendingUp,
                color: "from-[#10B981] to-[#34D399]",
                status: percentage >= 75 ? "COMPLIANT" : "WARNING",
              },
              {
                id: "present",
                label: "Total Present",
                value: attended,
                subtitle: `of ${total} lectures`,
                icon: CheckCircle,
                color: "from-[#0EA5E9] to-[#06B6D4]",
              },
              {
                id: "subjects",
                label: "Enrolled Subjects",
                value: subjects,
                icon: BookOpen,
                color: "from-[#A855F7] to-[#D946EF]",
              },
              {
                id: "scan",
                label: "Last Sync",
                value: lastAttendance ? "Synced" : "No Data",
                subtitle: lastAttendance ? formatDate(lastAttendance) : "—",
                icon: Calendar,
                color: "from-[#F97316] to-[#EA580C]",
              },
            ].map((stat, idx) => (
              <motion.div
                key={stat.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + idx * 0.05 }}
                className="group relative"
              >
                {/* Card Background with Border */}
                <div className="absolute inset-0 bg-[#111318] border border-[#2A2D35] rounded-sm pointer-events-none" />

                {/* Gradient Accent - Top */}
                <div
                  className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r ${stat.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                />

                {/* Content */}
                <div className="relative p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold">
                        {stat.label}
                      </p>
                      {stat.status && (
                        <div className="flex items-center gap-2 mt-2">
                          <div
                            className={`w-1.5 h-1.5 rounded-none ${
                              stat.status === "COMPLIANT"
                                ? "bg-[#10B981]"
                                : "bg-[#EF4444]"
                            } animate-pulse`}
                          />
                          <span
                            className={`text-[8px] font-mono font-bold tracking-widest ${
                              stat.status === "COMPLIANT"
                                ? "text-[#10B981]"
                                : "text-[#EF4444]"
                            }`}
                          >
                            {stat.status}
                          </span>
                        </div>
                      )}
                    </div>
                    <stat.icon
                      className={`w-5 h-5 text-[#64748B] group-hover:text-[#00D4FF] transition-colors`}
                      strokeWidth={1.5}
                    />
                  </div>

                  <div>
                    <div className="text-3xl font-black tracking-tight">
                      {stat.value}
                    </div>
                    {stat.subtitle && (
                      <p className="text-xs text-[#64748B] mt-1">
                        {stat.subtitle}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Attendance Overview Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-[#111318] border border-[#2A2D35] rounded-sm pointer-events-none" />
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-[#00D4FF]/0 via-[#00D4FF]/50 to-[#00D4FF]/0 opacity-50" />

            <div className="relative p-8 space-y-8">
              
              {/* Section Header */}
              <div>
                <h3 className="flex items-center gap-2 text-lg font-bold tracking-tight mb-1">
                  <Shield className="w-5 h-5 text-[#00D4FF]" strokeWidth={1.5} />
                  Status Analysis
                </h3>
                <p className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold">
                  Attendance Compliance Report
                </p>
              </div>

              <div className="flex flex-col lg:flex-row items-center gap-8">
                
                {/* Circular Progress */}
                <div className="relative w-48 h-48 flex-shrink-0">
                  <svg
                    className="w-full h-full -rotate-90"
                    viewBox="0 0 36 36"
                  >
                    {/* Background circle */}
                    <circle
                      cx="18"
                      cy="18"
                      r={radius}
                      fill="none"
                      stroke="rgba(100, 116, 139, 0.1)"
                      strokeWidth="2.5"
                    />

                    {/* Animated progress circle */}
                    <motion.circle
                      cx="18"
                      cy="18"
                      r={radius}
                      fill="none"
                      stroke={
                        percentage >= 75 ? "#10B981" : "#EF4444"
                      }
                      strokeWidth="2.5"
                      strokeDasharray={circumference}
                      initial={{ strokeDashoffset: circumference }}
                      animate={{ strokeDashoffset: offset }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      strokeLinecap="round"
                    />

                    {/* Outer glow circle on hover */}
                    <circle
                      cx="18"
                      cy="18"
                      r={radius}
                      fill="none"
                      stroke={
                        percentage >= 75
                          ? "rgba(16, 185, 129, 0.1)"
                          : "rgba(239, 68, 68, 0.1)"
                      }
                      strokeWidth="4"
                      opacity="0"
                    />
                  </svg>

                  {/* Center text */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-black tracking-tight">
                      {percentage}%
                    </span>
                    <span className="text-[9px] font-mono uppercase tracking-widest text-[#64748B] font-bold mt-1">
                      Attendance
                    </span>
                  </div>
                </div>

                {/* Info Section */}
                <div className="flex-1 space-y-4">
                  
                  {/* Status Message */}
                  <div className="space-y-3">
                    <p className="text-sm leading-relaxed text-[#CBD5E1]">
                      Your attendance is{" "}
                      <span
                        className={`font-black uppercase tracking-widest ${
                          percentage >= 75
                            ? "text-[#10B981]"
                            : "text-[#EF4444]"
                        }`}
                      >
                        {percentage >= 75 ? "COMPLIANT" : "CRITICAL"}
                      </span>
                      . You need{" "}
                      <span className="text-[#00D4FF] font-black">
                        {Math.max(
                          0,
                          Math.ceil((0.75 * total - attended) / 0.25)
                        )}
                      </span>{" "}
                      more classes to stay eligible.
                    </p>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono uppercase tracking-widest text-[#64748B] font-bold">
                        Progress
                      </span>
                      <span className="text-[9px] font-mono text-[#64748B]">
                        {attended}/{total}
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#0A0C10] border border-[#2A2D35] rounded-sm overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${(attended / total) * 100}%`,
                        }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className={`h-full ${
                          percentage >= 75
                            ? "bg-gradient-to-r from-[#10B981] to-[#34D399]"
                            : "bg-gradient-to-r from-[#EF4444] to-[#F87171]"
                        }`}
                      />
                    </div>
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => navigate("/student/scan")}
                    className="w-full mt-6 py-3 bg-[#00D4FF] text-[#0A0C10] px-4 rounded-sm text-xs font-black uppercase tracking-[0.2em] hover:brightness-110 active:scale-[0.99] transition-all shadow-[0_0_20px_rgba(0,212,255,0.1)] flex items-center justify-center gap-2 group"
                  >
                    <QrCode className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                    Initiate QR Scan
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* System Status Footer */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 bg-[#0A0C10] border border-[#2A2D35] rounded-sm"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-[#10B981] rounded-none animate-pulse shadow-[0_0_8px_#10B981]" />
              <span className="text-[9px] font-mono text-[#64748B] font-bold uppercase tracking-widest">
                ENCRYPTION: AES_256_ACTIVE
              </span>
            </div>
            <span className="text-[9px] font-mono text-[#64748B] uppercase tracking-widest">
              Last Updated: {new Date().toLocaleTimeString()}
            </span>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default StudentDashboard;