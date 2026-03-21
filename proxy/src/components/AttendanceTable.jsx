import { motion } from "framer-motion";
import { formatTime } from "../utils/helpers";
import { UserCheck } from "lucide-react";

const AttendanceTable = ({ records = [], showStatus = false }) => {
  if (records.length === 0) {
    return (
      <div className="text-center py-12">
        <UserCheck className="w-12 h-12 text-gray-600 mx-auto mb-3" />
        <p className="text-gray-500">No attendance records yet</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/10">
            <th className="text-left py-3 px-4 text-gray-400 font-medium">#</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Student</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Roll No</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Time</th>
            {showStatus && (
              <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
            )}
          </tr>
        </thead>
        <tbody>
          {records.map((record, idx) => (
            <motion.tr
              key={record._id || idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="border-b border-white/5 hover:bg-white/5 transition-colors"
            >
              <td className="py-3 px-4 text-gray-500">{idx + 1}</td>
              <td className="py-3 px-4 text-white font-medium">
                {record.name || record.student?.name || "—"}
              </td>
              <td className="py-3 px-4 text-gray-400">
                {record.rollNumber || record.student?.rollNumber || "—"}
              </td>
              <td className="py-3 px-4 text-gray-400">
                {record.time || (record.timestamp ? formatTime(record.timestamp) : "—")}
              </td>
              {showStatus && (
                <td className="py-3 px-4">
                  <span className="px-2 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    {record.status || "Present"}
                  </span>
                </td>
              )}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AttendanceTable;