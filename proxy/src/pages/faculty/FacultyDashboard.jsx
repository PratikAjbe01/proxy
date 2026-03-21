import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  QrCode, BarChart3, BookOpen, Users, Play,
  ChevronRight, Sparkles, Calendar
} from "lucide-react";
import useAuthStore from "../../store/authStore";
import DashboardCard from "../../components/DashboardCard";
import Loader from "../../components/Loader";
import { getFacultyClasses } from "../../services/attendanceService";
import { formatDate } from "../../utils/helpers";

const FacultyDashboard = () => {
  const { user, token } = useAuthStore();
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFacultyClasses(token)
      .then((data) => setClasses(data.assignedClasses || []))
      .catch(() => setClasses([]))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <Loader size="lg" text="Loading your classes..." />;

  const totalSubjects = classes.reduce((acc, c) => acc + (c.subjects?.length || 0), 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">Faculty Dashboard</h1>
          <p className="text-gray-400 mt-1">{formatDate(new Date())} • Dr. {user?.name}</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate("/faculty/start-attendance")}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-green-500/20 hover:shadow-green-500/30 transition-all"
        >
          <Play className="w-4 h-4" />
          Start Attendance
        </motion.button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard title="Assigned Classes" value={classes.length} subtitle="Active this semester" icon={BookOpen} gradient="from-purple-500 to-pink-500" delay={0} />
        <DashboardCard title="Total Subjects" value={totalSubjects} subtitle="Across all classes" icon={QrCode} gradient="from-green-500 to-emerald-500" delay={0.05} />
        <DashboardCard title="Sessions Today" value={0} subtitle="Attendance sessions" icon={Calendar} gradient="from-cyan-500 to-blue-500" delay={0.1} />
        <DashboardCard title="Total Students" value={classes.reduce((acc, c) => acc + (c.studentCount || 0), 0) || "—"} subtitle="Enrolled" icon={Users} gradient="from-orange-500 to-red-500" delay={0.15} />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          {
            title: "Start Attendance Session",
            description: "Generate a dynamic QR code and begin tracking attendance in real-time.",
            icon: QrCode,
            gradient: "from-green-500/20 to-emerald-500/10",
            border: "border-green-500/30 hover:border-green-500/50",
            iconColor: "text-green-400",
            to: "/faculty/start-attendance",
          },
          {
            title: "View Reports",
            description: "Analyse attendance trends, view subject-wise data and export records.",
            icon: BarChart3,
            gradient: "from-blue-500/20 to-cyan-500/10",
            border: "border-blue-500/30 hover:border-blue-500/50",
            iconColor: "text-blue-400",
            to: "/faculty/reports",
          },
        ].map(({ title, description, icon: Icon, gradient, border, iconColor, to }, i) => (
          <motion.button
            key={to}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.05 }}
            whileHover={{ y: -4 }}
            onClick={() => navigate(to)}
            className={`relative group p-6 bg-gradient-to-br ${gradient} border ${border} rounded-2xl transition-all duration-200 text-left overflow-hidden`}
          >
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-white/5 rounded-full blur-2xl" />
            <Icon className={`w-10 h-10 ${iconColor} mb-3`} />
            <h3 className="text-white font-bold text-lg mb-1">{title}</h3>
            <p className="text-gray-400 text-sm">{description}</p>
            <ChevronRight className={`absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 ${iconColor} opacity-0 group-hover:opacity-100 transition-opacity`} />
          </motion.button>
        ))}
      </div>

      {/* Assigned Classes */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-purple-400" />
            Your Assigned Classes
          </h2>
          <span className="text-xs text-gray-500 bg-white/5 px-2 py-1 rounded-lg border border-white/10">
            {classes.length} class{classes.length !== 1 ? "es" : ""}
          </span>
        </div>

        {classes.length === 0 ? (
          <div className="text-center py-10">
            <BookOpen className="w-10 h-10 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500">No classes assigned yet.</p>
            <p className="text-gray-600 text-sm">Contact the admin to get classes assigned.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {classes.map((cls, idx) => (
              <motion.div
                key={cls.classId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + idx * 0.05 }}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 bg-white/5 border border-white/10 rounded-xl hover:border-white/20 transition-colors"
              >
                <div>
                  <p className="text-white font-semibold">{cls.className}</p>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {cls.subjects?.map((sub) => (
                      <span key={sub._id} className="text-xs text-purple-300 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full">
                        {sub.name}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => navigate("/faculty/start-attendance", { state: { preselect: cls } })}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400 text-sm font-semibold hover:bg-green-500/20 transition-colors flex-shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  Start Session
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Tip banner */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45 }}
        className="flex items-start gap-3 px-5 py-4 bg-gradient-to-r from-green-500/10 to-emerald-500/5 border border-green-500/20 rounded-2xl"
      >
        <Sparkles className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-gray-400">
          <span className="text-green-400 font-semibold">Pro tip: </span>
          Display the QR code on your projector and it will automatically refresh every 20 seconds to prevent proxy attendance.
        </p>
      </motion.div>
    </div>
  );
};

export default FacultyDashboard;