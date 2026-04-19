import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion"; // Added AnimatePresence here
import { Play, Activity, Target, Zap } from "lucide-react";
import useAuthStore from "../../store/authStore";
import useAttendanceStore from "../../store/attendanceStore";
import { facultyAPI } from "../../services/authService";
import toast from "react-hot-toast";

const StartAttendancePage = () => {
  const { token } = useAuthStore();
  const { startSession, isSessionActive } = useAttendanceStore();
  const navigate = useNavigate();

  const [assignedClasses, setAssignedClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [loading, setLoading] = useState(false);

  // GUARD: If a session is already active, jump straight to the Live View
  useEffect(() => {
    if (isSessionActive) {
      navigate("/faculty/session");
    }
  }, [isSessionActive, navigate]);

  useEffect(() => {
    if (token) {
      facultyAPI.getMyClasses(token)
        .then(res => setAssignedClasses(res.assignedClasses))
        .catch(() => toast.error("SYNC_ERROR: CLASS_RETRIEVAL_FAILED"));
    }
  }, [token]);

  const handleStart = async () => {
    if (!selectedClass || !selectedSubject) return toast.error("MISSING_PARAMETER: SELECT_ALL_NODES");

    setLoading(true);
    try {
      const res = await facultyAPI.startSession(token, {
        classId: selectedClass.classId,
        subjectId: selectedSubject
      });

      // Update Global Store with persistence
      startSession({
        sessionId: res.session._id,
        className: selectedClass.className,
        subjectName: selectedClass.subjects.find(s => s._id === selectedSubject)?.name,
        startTime: res.session.startTime
      });

      toast.success("BROADCAST_INITIALIZED");
      navigate("/faculty/session");
    } catch (err) {
      toast.error(err.message || "UPLINK_FAILURE: SESSION_FAILED");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10">
      <div className="bg-[#111318] border border-[#2A2D35] overflow-hidden">
        {/* Tactical Header */}
        <div className="bg-[#0A0C10] border-b border-[#2A2D35] p-6 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Activity className="w-3 h-3 text-[#00D4FF]" />
              <span className="font-mono text-[9px] font-bold text-[#64748B] uppercase tracking-[0.3em]">Protocol // session_init</span>
            </div>
            <h2 className="text-2xl font-black text-[#F1F5F9] tracking-tighter uppercase leading-none">Initialize_Session</h2>
          </div>
          <div className="flex gap-1">
            <div className="w-1 h-4 bg-[#2A2D35]"></div>
            <div className="w-1 h-4 bg-[#00D4FF]"></div>
          </div>
        </div>

        {/* Configuration Body */}
        <div className="p-8 space-y-8">
          {/* Class Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-mono text-[10px] font-bold text-[#64748B] uppercase tracking-widest">01. Target_Class_Node</label>
              <Target className="w-3 h-3 text-[#334155]" />
            </div>
            <div className="relative group">
              <select
                className="w-full bg-[#0A0C10] border border-[#2A2D35] p-4 text-xs font-mono text-[#F1F5F9] outline-none focus:border-[#00D4FF] appearance-none cursor-pointer group-hover:bg-[#161920] transition-all"
                onChange={(e) => {
                  const cls = assignedClasses.find(c => c.classId === e.target.value);
                  setSelectedClass(cls);
                  setSelectedSubject("");
                }}
              >
                <option value="">SELECT_CLASSROOM_UPLINK...</option>
                {assignedClasses.map(c => (
                  <option key={c.classId} value={c.classId} className="bg-[#111318]">
                    {c.className.toUpperCase()}
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#334155] group-hover:text-[#00D4FF]">
                <Zap className="w-3 h-3 fill-current" />
              </div>
            </div>
          </div>

          {/* Subject Selection */}
          <AnimatePresence>
            {selectedClass && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: "auto" }} 
                exit={{ opacity: 0, height: 0 }}
                className="space-y-3 overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <label className="font-mono text-[10px] font-bold text-[#64748B] uppercase tracking-widest">02. Operational_Subject</label>
                  <Activity className="w-3 h-3 text-[#334155]" />
                </div>
                <div className="relative group">
                  <select
                    className="w-full bg-[#0A0C10] border border-[#2A2D35] p-4 text-xs font-mono text-[#F1F5F9] outline-none focus:border-[#00D4FF] appearance-none cursor-pointer group-hover:bg-[#161920] transition-all"
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                  >
                    <option value="">SELECT_CURRENT_LECTURE...</option>
                    {selectedClass.subjects?.map(s => (
                      <option key={s._id} value={s._id} className="bg-[#111318]">
                        {s.name.toUpperCase()} ({s.code})
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#334155] group-hover:text-[#00D4FF]">
                    <Zap className="w-3 h-3 fill-current" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Execution Button */}
          <div className="pt-4">
            <button
              onClick={handleStart}
              disabled={loading || !selectedSubject}
              className="w-full bg-[#00D4FF] text-[#0A0C10] py-4 px-6 font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:brightness-110 active:scale-[0.99] transition-all disabled:opacity-20 group"
            >
              {loading ? (
                "GENERATING_HASH..."
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current transition-transform group-hover:scale-110" /> 
                  Broadcast_Live_QR
                </>
              )}
            </button>
            <div className="mt-4 flex justify-between items-center opacity-30">
              <div className="h-[1px] flex-1 bg-[#334155]"></div>
              <span className="font-mono text-[8px] px-3 text-[#64748B]">SECURE_UPLINK_READY</span>
              <div className="h-[1px] flex-1 bg-[#334155]"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StartAttendancePage;