import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Filter, History } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import { getStudentAttendanceHistory } from "../../services/attendanceService";
import { formatDate, getAttendanceColor, getAttendanceBg } from "../../utils/helpers";
import Loader from "../../components/Loader";

const AttendanceHistory = () => {
  const { token } = useAuthStore();
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getStudentAttendanceHistory(token);
        setRecords(data.records || []);
      } catch {
        setRecords([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [token]);

  const filtered = filter === "all" ? records : records.filter((r) => r.status?.toLowerCase() === filter);

  const stats = {
    total: records.length,
    present: records.filter((r) => r.status !== "Absent").length,
  };
  const percentage = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-black text-white">Attendance History</h1>
          <p className="text-gray-400 text-sm">Full record of your attendance</p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Classes", value: stats.total, color: "text-white" },
          { label: "Present", value: stats.present, color: "text-emerald-400" },
          { label: "Percentage", value: `${percentage}%`, color: getAttendanceColor(percentage) },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
            <p className={`text-2xl font-black ${color}`}>{value}</p>
            <p className="text-gray-500 text-xs mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-gray-500" />
        {["all", "present", "absent"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
              filter === f
                ? "bg-green-500/20 text-green-400 border border-green-500/30"
                : "bg-white/5 text-gray-400 border border-white/10 hover:text-white"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-12 flex justify-center"><Loader /></div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center">
            <History className="w-10 h-10 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500">No records found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  {["#", "Subject", "Date", "Time", "Status"].map((h) => (
                    <th key={h} className="text-left py-3 px-4 text-gray-400 font-medium text-xs uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((rec, idx) => (
                  <motion.tr
                    key={rec._id || idx}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.03 }}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="py-3 px-4 text-gray-500">{idx + 1}</td>
                    <td className="py-3 px-4 text-white font-medium">{rec.subject?.name || "—"}</td>
                    <td className="py-3 px-4 text-gray-400">{formatDate(rec.date || rec.createdAt)}</td>
                    <td className="py-3 px-4 text-gray-400">{rec.time || "—"}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${
                        rec.status === "Absent"
                          ? "bg-red-500/10 text-red-400 border-red-500/20"
                          : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      }`}>
                        {rec.status || "Present"}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceHistory;