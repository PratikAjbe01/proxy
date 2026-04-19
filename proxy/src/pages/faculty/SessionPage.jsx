import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, Maximize2, Minimize2, ArrowLeft, 
  AlertCircle, Trash2, Shield, Activity, Radio
} from "lucide-react";
import useAuthStore from "../../store/authStore";
import useAttendanceStore from "../../store/attendanceStore";
import { useSocket } from "../../hooks/useSocket";
import { endAttendanceSession } from "../../services/attendanceService";
import { facultyAPI } from "../../services/authService";
import QRCodeDisplay from "../../components/QRCodeDisplay";
import SessionTimer from "../../components/SessionTimer";
import Modal from "../../components/Modal";
import toast from "react-hot-toast";

const SessionPage = () => {
  const { token } = useAuthStore();
  const {
    currentSession, qrToken, attendanceList,
    setQrToken, addAttendanceRecord, removeAttendanceRecord,
    endSession, isSessionActive,
  } = useAttendanceStore();
  const navigate = useNavigate();
  const { connect, disconnect, joinSession, onQRUpdate, onAttendanceMarked, off } = useSocket();

  const [ending, setEnding] = useState(false);
  const [showEndModal, setShowEndModal] = useState(false);
  const [isQRFullscreen, setIsQRFullscreen] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const initialized = useRef(false);

  useEffect(() => {
    if (!currentSession || !isSessionActive) navigate("/faculty/start-attendance");
  }, [currentSession, isSessionActive, navigate]);

  useEffect(() => {
    if (!currentSession?.sessionId || initialized.current) return;
    initialized.current = true;
    const socket = connect();

    socket.on("connect", () => {
      setSocketConnected(true);
      joinSession({ sessionId: currentSession.sessionId });
    });

    onQRUpdate((data) => {
      if (data?.qrToken) setQrToken(data.qrToken);
    });

    onAttendanceMarked((record) => {
      addAttendanceRecord(record);
      toast.success(`ID_${record.rollNumber}_VERIFIED`, {
        style: { background: '#0A0C10', color: '#00D4FF', border: '1px solid #2A2D35', fontSize: '10px', fontWeight: 'bold' }
      });
    });

    return () => {
      off("qr-refresh");
      off("attendance-marked");
      disconnect();
      initialized.current = false;
    };
  }, [currentSession]);

  const handleRemoveStudent = async (studentId) => {
    if (!window.confirm("CONFIRM_IDENTITY_PURGE?")) return;
    try {
      await facultyAPI.removeStudentFromSession(token, currentSession.sessionId, studentId);
      removeAttendanceRecord(studentId);
      toast.success("RECORD_PURGED");
    } catch (err) {
      toast.error("PURGE_FAILED");
    }
  };

  const handleEndSession = async () => {
    setEnding(true);
    try {
      await endAttendanceSession(currentSession.sessionId, token);
      endSession();
      toast.success("SESSION_ENCRYPTED_AND_SAVED");
      navigate("/faculty/dashboard");
    } catch (err) {
      toast.error("TERMINATION_ERROR");
    } finally {
      setEnding(false);
    }
  };

  if (!currentSession) return null;

  return (
    <>
      <div className="space-y-6">
        {/* Tactical Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate("/faculty/dashboard")} 
              className="p-3 bg-[#111318] border border-[#2A2D35] text-[#64748B] hover:text-[#00D4FF] hover:border-[#00D4FF] transition-all group"
            >
              <ArrowLeft className="w-5 h-5 group-active:translate-x-[-2px] transition-transform" />
            </button>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Radio className={`w-3 h-3 ${socketConnected ? "text-[#00D4FF] animate-pulse" : "text-red-500"}`} />
                <span className="font-mono text-[9px] font-bold text-[#64748B] uppercase tracking-[0.3em]">
                  {socketConnected ? "UPLINK_STABLE" : "SIGNAL_LOST"} // {currentSession.subjectName}
                </span>
              </div>
              <h1 className="text-3xl font-black text-[#F1F5F9] uppercase tracking-tighter leading-none">
                Live_<span className="text-[#00D4FF]">Session</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-[#111318] border border-[#2A2D35] p-2 pr-4">
            <div className="bg-[#0A0C10] px-4 py-2 border border-[#2A2D35]">
              <SessionTimer startTime={currentSession.startTime} />
            </div>
            <button 
              onClick={() => setShowEndModal(true)} 
              className="px-6 py-2 bg-red-500/10 border border-red-500/50 text-red-500 text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
            >
              Terminate_Session
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* QR Broadcaster Node */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="lg:col-span-7 bg-[#111318] border border-[#2A2D35] flex flex-col"
          >
            <div className="p-4 border-b border-[#2A2D35] bg-[#0A0C10] flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-[#00D4FF]" />
                <span className="text-[10px] font-bold text-[#F1F5F9] uppercase tracking-widest">Encrypted_Broadcaster</span>
              </div>
              <button 
                onClick={() => setIsQRFullscreen(true)} 
                className="p-2 bg-[#111318] border border-[#2A2D35] text-[#64748B] hover:text-[#00D4FF] transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center p-12 min-h-[400px]">
              <div className="relative p-4 bg-white rounded-sm">
                <QRCodeDisplay sessionId={currentSession.sessionId} qrToken={qrToken} />
                <div className="absolute -top-2 -left-2 w-6 h-6 border-t-2 border-l-2 border-[#00D4FF]"></div>
                <div className="absolute -bottom-2 -right-2 w-6 h-6 border-b-2 border-r-2 border-[#00D4FF]"></div>
              </div>
              
              {!qrToken && (
                <div className="mt-8 flex items-center gap-3 px-4 py-2 bg-red-500/5 border border-red-500/20">
                  <Activity className="w-4 h-4 text-red-500 animate-spin" />
                  <p className="text-red-500 font-mono text-[9px] uppercase tracking-widest font-bold">Awaiting_Security_Token...</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Attendance Log Node */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="lg:col-span-5 bg-[#111318] border border-[#2A2D35] flex flex-col h-[600px] lg:h-auto"
          >
            <div className="p-4 border-b border-[#2A2D35] bg-[#0A0C10] flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Users className="w-3.5 h-3.5 text-[#00D4FF]" />
                <span className="text-[10px] font-bold text-[#F1F5F9] uppercase tracking-widest">Entry_Log</span>
              </div>
              <div className="px-3 py-1 bg-[#00D4FF]/10 border border-[#00D4FF]/30 text-[#00D4FF] font-mono text-xs font-black">
                {attendanceList.length.toString().padStart(3, '0')}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-0 custom-scrollbar bg-[#0D0F14]">
              <AnimatePresence initial={false}>
                {attendanceList.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-20 italic">
                    <p className="font-mono text-[10px] text-[#64748B] uppercase tracking-[0.4em]">Listening_for_scans...</p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <tbody className="divide-y divide-[#2A2D35]/30">
                      {[...attendanceList].reverse().map((student, i) => (
                        <motion.tr 
                          key={student.studentId || i} 
                          initial={{ opacity: 0, x: -10 }} 
                          animate={{ opacity: 1, x: 0 }}
                          className="group hover:bg-[#00D4FF]/5 transition-colors"
                        >
                          <td className="py-3 px-4">
                            <div className="text-[10px] font-black text-[#F1F5F9] uppercase tracking-tighter truncate max-w-[150px]">
                              {student.name}
                            </div>
                            <div className="text-[9px] font-mono text-[#64748B]">
                              {student.rollNumber}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right align-middle">
                            <div className="flex items-center justify-end gap-3">
                              <span className="font-mono text-[9px] text-[#334155]">{student.time}</span>
                              <button 
                                onClick={() => handleRemoveStudent(student.studentId)} 
                                className="p-1.5 text-[#334155] hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all border border-transparent hover:border-red-500/30"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Fullscreen QR Overlay */}
      <AnimatePresence>
        {isQRFullscreen && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[100] bg-[#0A0C10] flex flex-col items-center justify-center p-8"
          >
            <div className="absolute top-12 text-center">
              <span className="font-mono text-[10px] text-[#00D4FF] tracking-[0.5em] uppercase font-black block mb-4">Uplink_Active</span>
              <h2 className="text-6xl font-black text-[#F1F5F9] uppercase tracking-tighter">{currentSession.subjectName}</h2>
              <p className="text-[#64748B] font-mono text-xl mt-2">{currentSession.className}</p>
            </div>

            <div className="relative p-8 bg-white rounded-sm scale-150">
              <QRCodeDisplay sessionId={currentSession.sessionId} qrToken={qrToken} />
              <div className="absolute -top-4 -left-4 w-12 h-12 border-t-4 border-l-4 border-[#00D4FF]"></div>
              <div className="absolute -bottom-4 -right-4 w-12 h-12 border-b-4 border-r-4 border-[#00D4FF]"></div>
            </div>

            <button 
              onClick={() => setIsQRFullscreen(false)} 
              className="absolute bottom-12 flex items-center gap-3 px-8 py-4 bg-[#111318] border border-[#2A2D35] text-[#F1F5F9] font-black uppercase tracking-[0.2em] text-xs hover:border-[#00D4FF] transition-all"
            >
              <Minimize2 className="w-4 h-4" /> Minimize_Broadcast
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Termination Modal */}
      <Modal isOpen={showEndModal} onClose={() => setShowEndModal(false)} title="SESSION_TERMINATION_PROTOCOL">
        <div className="space-y-6">
          <div className="p-4 bg-red-500/5 border border-red-500/20">
            <p className="text-[#64748B] text-xs font-mono leading-relaxed">
              WARNING: TERMINATING THIS SESSION WILL ENCRYPT AND FINALIZE <span className="text-red-500 font-bold">{attendanceList.length} RECORDS</span>. 
              THIS ACTION CANNOT BE REVERSED.
            </p>
          </div>
          <button 
            onClick={handleEndSession} 
            disabled={ending} 
            className="w-full py-4 bg-red-500 text-[#0A0C10] font-black text-xs uppercase tracking-[0.2em] hover:brightness-110 transition-all disabled:opacity-30"
          >
            {ending ? "PROCESSING_FINAL_HASH..." : "EXECUTE_TERMINATION"}
          </button>
        </div>
      </Modal>
    </>
  );
};

export default SessionPage;