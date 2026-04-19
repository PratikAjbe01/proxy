import { motion } from "framer-motion";
import { formatTime } from "../utils/helpers";
import { UserCheck, ShieldAlert } from "lucide-react";

const AttendanceTable = ({ records = [], showStatus = false }) => {
  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 border border-dashed border-[#2A2D35] bg-[#0A0C10]">
        <ShieldAlert className="w-8 h-8 text-[#334155] mb-4" />
        <p className="font-mono text-[10px] text-[#64748B] uppercase tracking-[0.4em]">Zero_Records_Found</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto bg-[#111318] border border-[#2A2D35]">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#0A0C10] border-b border-[#2A2D35]">
            <th className="py-4 px-5 font-mono text-[9px] text-[#64748B] uppercase tracking-widest">Index</th>
            <th className="py-4 px-5 font-mono text-[9px] text-[#64748B] uppercase tracking-widest">Identity_Node</th>
            <th className="py-4 px-5 font-mono text-[9px] text-[#64748B] uppercase tracking-widest">Roll_Index</th>
            <th className="py-4 px-5 font-mono text-[9px] text-[#64748B] uppercase tracking-widest">Timestamp</th>
            {showStatus && (
              <th className="py-4 px-5 font-mono text-[9px] text-[#64748B] uppercase tracking-widest text-right">Auth_Status</th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#2A2D35]/30">
          {records.map((record, idx) => (
            <motion.tr
              key={record._id || idx}
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="hover:bg-[#00D4FF]/5 transition-colors group"
            >
              <td className="py-3 px-5 font-mono text-[10px] text-[#334155] group-hover:text-[#00D4FF]">
                {(idx + 1).toString().padStart(3, '0')}
              </td>
              <td className="py-3 px-5">
                <span className="text-xs font-bold text-[#F1F5F9] uppercase tracking-tight">
                  {record.name || record.student?.name || "UNIDENTIFIED"}
                </span>
              </td>
              <td className="py-3 px-5 font-mono text-[10px] text-[#64748B]">
                {record.rollNumber || record.student?.rollNumber || "NULL_PTR"}
              </td>
              <td className="py-3 px-5 font-mono text-[10px] text-[#64748B]">
                {record.time || (record.timestamp ? formatTime(record.timestamp) : "—")}
              </td>
              {showStatus && (
                <td className="py-3 px-5 text-right">
                  <span className="inline-flex items-center px-2 py-0.5 font-mono text-[8px] font-black uppercase tracking-tighter bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/30">
                    {record.status || "Verified"}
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