import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  QrCode, History, BookOpen, TrendingUp, User,
  Calendar, CheckCircle, AlertCircle, Sparkles
} from "lucide-react";
import useAuthStore from "../../store/authStore";
import DashboardCard from "../../components/DashboardCard";
import Loader from "../../components/Loader";
import { getStudentDashboardData } from "../../services/attendanceService";
import { getAttendanceColor, formatDate } from "../../utils/helpers";

const StudentDashboard = () => {
  const { user, token } = useAuthStore();
  const navigate = useNavigate();
  const [dashData, setDashData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getStudentDashboardData(token);
        setDashData(data);
      } catch {
        // Use fallback data if endpoint isn't ready
        setDashData({ totalClasses: 0, attendedClasses: 0, percentage: 0, recentSessions: [] });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  if (loading) return <Loader size="lg" text="Loading dashboard..." />;

  const percentage = dashData?.percentage ?? 0;
  const attended = dashData?.attendedClasses ?? 0;
  const total = dashData?.totalClasses ?? 0;

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-black text-white">
            Hello, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-gray-400 mt-1">
            {formatDate(new Date())} • {user?.course || "Student"} • Sem {user?.semester || "—"}
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-xl">
          <Sparkles className="w-4 h-4 text-green-400" />
          <span className="text-green-400 text-sm font-semibold">Roll: {user?.rollNumber || "—"}</span>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard title="Overall Attendance" value={`${percentage}%`} subtitle="Across all subjects" icon={TrendingUp} gradient="from-green-500 to-emerald-500" delay={0} />
        <DashboardCard title="Classes Attended" value={attended} subtitle={`out of ${total} total`} icon={CheckCircle} gradient="from-cyan-500 to-blue-500" delay={0.05} />
        <DashboardCard title="Subjects Enrolled" value={dashData?.subjects || "—"} subtitle="Active semester" icon={BookOpen} gradient="from-purple-500 to-pink-500" delay={0.1} />
        <DashboardCard title="Last Attendance" value={dashData?.lastAttendance ? "Today" : "—"} subtitle={dashData?.lastAttendance ? formatDate(dashData.lastAttendance) : "Not yet"} icon={Calendar} gradient="from-orange-500 to-red-500" delay={0.15} />
      </div>

      {/* Attendance indicator */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6"
      >
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-green-400" />
          Attendance Overview
        </h2>
        <div className="flex items-center gap-6">
          <div className="relative w-24 h-24 flex-shrink-0">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2.5" />
              <circle
                cx="18" cy="18" r="15.9" fill="none"
                stroke={percentage >= 75 ? "#10b981" : percentage >= 60 ? "#f59e0b" : "#ef4444"}
                strokeWidth="2.5"
                strokeDasharray={`${percentage} ${100 - percentage}`}
                strokeLinecap="round"
                style={{ transition: "stroke-dasharray 0.8s ease" }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className={`text-lg font-bold ${getAttendanceColor(percentage)}`}>{percentage}%</span>
            </div>
          </div>
          <div>
            {percentage >= 75 ? (
              <div className="flex items-center gap-2 text-emerald-400 font-semibold mb-1">
                <CheckCircle className="w-4 h-4" /> Great attendance!
              </div>
            ) : (
              <div className="flex items-center gap-2 text-red-400 font-semibold mb-1">
                <AlertCircle className="w-4 h-4" /> Attendance below 75%
              </div>
            )}
            <p className="text-gray-400 text-sm">
              You need{" "}
              <span className="text-white font-semibold">
                {Math.max(0, Math.ceil((0.75 * total - attended) / (1 - 0.75)))}
              </span>{" "}
              more classes to reach 75%
            </p>
          </div>
        </div>
      </motion.div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          whileHover={{ y: -4 }}
          onClick={() => navigate("/student/scan")}
          className="relative group p-6 bg-gradient-to-br from-green-500/20 to-emerald-500/10 border border-green-500/30 rounded-2xl hover:border-green-500/50 transition-all duration-200 text-left overflow-hidden"
        >
          <div className="absolute -top-6 -right-6 w-24 h-24 bg-green-500/10 rounded-full blur-2xl group-hover:bg-green-500/20 transition-colors" />
          <QrCode className="w-10 h-10 text-green-400 mb-3" />
          <h3 className="text-white font-bold text-lg mb-1">Scan QR Code</h3>
          <p className="text-gray-400 text-sm">Mark your attendance for today's class</p>
        </motion.button>

        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          whileHover={{ y: -4 }}
          onClick={() => navigate("/student/history")}
          className="relative group p-6 bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border border-blue-500/30 rounded-2xl hover:border-blue-500/50 transition-all duration-200 text-left overflow-hidden"
        >
          <div className="absolute -top-6 -right-6 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-colors" />
          <History className="w-10 h-10 text-blue-400 mb-3" />
          <h3 className="text-white font-bold text-lg mb-1">View History</h3>
          <p className="text-gray-400 text-sm">Check your full attendance records</p>
        </motion.button>
      </div>
    </div>
  );
};

export default StudentDashboard;