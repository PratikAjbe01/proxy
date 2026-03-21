import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, BarChart3, Download, Filter, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import { getFacultyReports } from "../../services/attendanceService";
import { formatDate, getAttendanceColor } from "../../utils/helpers";
import Loader from "../../components/Loader";

const FacultyReports = () => {
  const { token } = useAuthStore();
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getFacultyReports(token)
      .then((data) => setReports(data.reports || []))
      .catch(() => setReports([]))
      .finally(() => setLoading(false));
  }, [token]);

  const filtered = reports.filter(
    (r) =>
      !search ||
      r.studentName?.toLowerCase().includes(search.toLowerCase()) ||
      r.subject?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-2xl font-black text-white">Attendance Reports</h1>
            <p className="text-gray-400 text-sm">Subject-wise attendance summary</p>
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 text-gray-300 rounded-xl hover:bg-white/10 transition-colors text-sm">
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by student name or subject..."
          className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder:text-gray-600 focus:outline-none focus:border-green-500/40 transition-all text-sm"
        />
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden"
      >
        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader text="Loading reports..." />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <BarChart3 className="w-10 h-10 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500">No report data available</p>
            <p className="text-gray-600 text-sm mt-1">
              {search ? "Try a different search term." : "Run sessions first to generate reports."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  {["#", "Student Name", "Subject", "Lecture Date", "Status", "Attendance %"].map((h) => (
                    <th
                      key={h}
                      className="text-left py-3.5 px-4 text-gray-400 font-medium text-xs uppercase tracking-wide whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((rec, idx) => (
                  <motion.tr
                    key={rec._id || idx}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.02 }}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="py-3 px-4 text-gray-500">{idx + 1}</td>
                    <td className="py-3 px-4 text-white font-medium">{rec.studentName || "—"}</td>
                    <td className="py-3 px-4 text-gray-300">{rec.subject || "—"}</td>
                    <td className="py-3 px-4 text-gray-400">{formatDate(rec.date)}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${
                        rec.status === "Absent"
                          ? "bg-red-500/10 text-red-400 border-red-500/20"
                          : rec.status === "Late"
                          ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
                          : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      }`}>
                        {rec.status || "Present"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              (rec.percentage || 0) >= 75
                                ? "bg-emerald-500"
                                : (rec.percentage || 0) >= 60
                                ? "bg-yellow-500"
                                : "bg-red-500"
                            }`}
                            style={{ width: `${rec.percentage || 0}%` }}
                          />
                        </div>
                        <span className={`text-xs font-semibold ${getAttendanceColor(rec.percentage || 0)}`}>
                          {rec.percentage || 0}%
                        </span>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default FacultyReports;