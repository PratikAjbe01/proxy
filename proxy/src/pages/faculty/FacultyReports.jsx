import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Download, Search, History, 
  FileBarChart, ChevronRight, Database, Shield, LayoutGrid
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import { facultyAPI } from "../../services/authService";
import { formatDate, getAttendanceColor } from "../../utils/helpers";
import Loader from "../../components/Loader";
import toast from "react-hot-toast";

const FacultyReports = () => {
  const { token } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("sessions"); 
  const [reports, setReports] = useState([]); 
  const [sessions, setSessions] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => { loadAllData(); }, [token]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [reportData, sessionData] = await Promise.all([
        facultyAPI.getReports(token),
        facultyAPI.getSessions(token)
      ]);
      setReports(reportData.reports || []);
      setSessions(sessionData.sessions || []);
    } catch (err) {
      toast.error("FETCH_ERROR: RECORD_SYNC_FAILED");
    } finally {
      setLoading(false);
    }
  };

  const exportSessionToCSV = (session) => {
    const headers = "Student Name,Roll Number,Email,Department,Marked Time\n";
    const rows = session.attendees.map(a => (
      `"${a.student?.name || 'N/A'}","${a.student?.rollNumber || 'N/A'}","${a.student?.email || 'N/A'}","${a.student?.department || 'N/A'}","${a.markedAtTime}"`
    )).join("\n");

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `AUDIT_${session.subject?.code}_${formatDate(session.date)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("EXPORT_SUCCESS: CSV_GENERATED");
  };

  const filteredSessions = sessions.filter(s => 
    s.class?.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.subject?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredLedger = reports.filter(r => 
    r.studentName?.toLowerCase().includes(search.toLowerCase()) ||
    r.rollNumber?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Tactical Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)} 
            className="p-3 bg-[#111318] border border-[#2A2D35] text-[#64748B] hover:text-[#00D4FF] hover:border-[#00D4FF] transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-3 h-3 text-[#00D4FF]" />
              <span className="font-mono text-[9px] font-bold text-[#64748B] uppercase tracking-[0.3em]">Module // Audit_Vault</span>
            </div>
            <h1 className="text-3xl font-black text-[#F1F5F9] uppercase tracking-tighter leading-none">
              Analytics_<span className="text-[#00D4FF]">Reports</span>
            </h1>
          </div>
        </div>

        {/* Tab Switcher - ProxyShield Style */}
        <div className="flex bg-[#111318] border border-[#2A2D35] p-1">
          <button 
            onClick={() => setActiveTab("sessions")}
            className={`flex items-center gap-2 px-6 py-2.5 font-mono text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === "sessions" ? "bg-[#00D4FF] text-[#0A0C10]" : "text-[#64748B] hover:text-[#F1F5F9]"}`}
          >
            <History className="w-3.5 h-3.5" /> Session_History
          </button>
          <button 
            onClick={() => setActiveTab("ledger")}
            className={`flex items-center gap-2 px-6 py-2.5 font-mono text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === "ledger" ? "bg-[#10B981] text-[#0A0C10]" : "text-[#64748B] hover:text-[#F1F5F9]"}`}
          >
            <FileBarChart className="w-3.5 h-3.5" /> Master_Ledger
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#334155] group-focus-within:text-[#00D4FF] transition-colors" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={activeTab === "sessions" ? "QUERY: CLASS_OR_SUBJECT..." : "QUERY: IDENTITY_OR_ROLL..."}
          className="w-full bg-[#111318] border border-[#2A2D35] pl-12 pr-4 py-4 text-xs font-mono text-[#F1F5F9] focus:border-[#00D4FF] outline-none transition-all placeholder:text-[#334155]"
        />
      </div>

      {/* Data Grid Section */}
      <motion.div 
        layout
        className="bg-[#111318] border border-[#2A2D35] overflow-hidden"
      >
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center">
            <Loader size="lg" />
            <p className="font-mono text-[10px] text-[#64748B] uppercase tracking-[0.4em] mt-4">Decrypting_Ledger...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {activeTab === "sessions" ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0A0C10] border-b border-[#2A2D35]">
                    <th className="py-4 px-6 font-mono text-[9px] text-[#64748B] uppercase tracking-widest">Timestamp</th>
                    <th className="py-4 px-6 font-mono text-[9px] text-[#64748B] uppercase tracking-widest">Node / Subject</th>
                    <th className="py-4 px-6 font-mono text-[9px] text-[#64748B] uppercase tracking-widest text-center">Strength</th>
                    <th className="py-4 px-6 font-mono text-[9px] text-[#64748B] uppercase tracking-widest text-right">Data_Export</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A2D35]/30">
                  {filteredSessions.map((session) => (
                    <tr key={session._id} className="hover:bg-[#00D4FF]/5 transition-colors group">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#0A0C10] border border-[#2A2D35] flex flex-col items-center justify-center">
                            <span className="text-[8px] text-[#00D4FF] font-mono font-black uppercase leading-none">{new Date(session.date).toLocaleString('default', { month: 'short' })}</span>
                            <span className="text-sm text-[#F1F5F9] font-mono font-black leading-none">{new Date(session.date).getDate()}</span>
                          </div>
                          <div>
                            <p className="text-[#F1F5F9] text-xs font-bold uppercase tracking-tighter">{formatDate(session.date)}</p>
                            <p className="text-[9px] text-[#64748B] font-mono uppercase">{new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <p className="text-[#F1F5F9] text-xs font-bold uppercase">{session.subject?.name}</p>
                        <p className="text-[9px] text-[#00D4FF] font-mono uppercase tracking-widest">{session.class?.name} // {session.class?.section}</p>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="bg-[#0A0C10] text-[#00D4FF] px-3 py-1 font-mono text-[10px] font-black border border-[#2A2D35]">
                          {session.attendeeCount.toString().padStart(3, '0')} PRESENT
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button 
                          onClick={() => exportSessionToCSV(session)}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-[#111318] border border-[#2A2D35] text-[#10B981] hover:border-[#10B981] transition-all text-[9px] font-black uppercase tracking-widest"
                        >
                          <Download className="w-3 h-3" /> EXPORT_CSV
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0A0C10] border-b border-[#2A2D35]">
                    <th className="py-4 px-6 font-mono text-[9px] text-[#64748B] uppercase tracking-widest">Identity_Node</th>
                    <th className="py-4 px-6 font-mono text-[9px] text-[#64748B] uppercase tracking-widest">Roll_Index</th>
                    <th className="py-4 px-6 font-mono text-[9px] text-[#64748B] uppercase tracking-widest text-center">Load</th>
                    <th className="py-4 px-6 font-mono text-[9px] text-[#64748B] uppercase tracking-widest text-right">Efficiency_Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A2D35]/30">
                  {filteredLedger.map((rec) => (
                    <tr key={rec._id} className="hover:bg-[#10B981]/5 transition-colors">
                      <td className="py-4 px-6 font-bold text-[#F1F5F9] text-xs uppercase tracking-tight">{rec.studentName}</td>
                      <td className="py-4 px-6 text-[#64748B] font-mono text-xs uppercase">{rec.rollNumber}</td>
                      <td className="py-4 px-6 text-center">
                        <span className="font-mono text-xs text-[#00D4FF] font-black">{rec.attended} / {rec.totalClasses}</span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <span className={`font-mono font-black text-xs ${getAttendanceColor(rec.percentage)}`}>
                          {rec.percentage.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </motion.div>
      
      {/* Footer System Info */}
      <div className="flex justify-between items-center px-2 opacity-30">
        <div className="h-[1px] flex-1 bg-[#2A2D35]"></div>
        <div className="flex gap-4 px-4 font-mono text-[8px] text-[#64748B] uppercase tracking-[0.2em]">
          <span>Vault_ID: {activeTab.toUpperCase()}</span>
          <span>Records: {activeTab === "sessions" ? filteredSessions.length : filteredLedger.length}</span>
        </div>
        <div className="h-[1px] flex-1 bg-[#2A2D35]"></div>
      </div>
    </div>
  );
};

export default FacultyReports;