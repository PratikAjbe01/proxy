import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  StopCircle, Users, Wifi, Maximize2, Minimize2,
  ArrowLeft, AlertCircle
} from "lucide-react";
import useAuthStore from "../../store/authStore";
import useAttendanceStore from "../../store/attendanceStore";
import { useSocket } from "../../hooks/useSocket";
import { endAttendanceSession } from "../../services/attendanceService";
import QRCodeDisplay from "../../components/QRCodeDisplay";
import AttendanceTable from "../../components/AttendanceTable";
import SessionTimer from "../../components/SessionTimer";
import Modal from "../../components/Modal";
import toast from "react-hot-toast";

const SessionPage = () => {
  const { token } = useAuthStore();
  const {
    currentSession,
    qrToken,
    attendanceList,
    setQrToken,
    addAttendanceRecord,
    endSession,
    isSessionActive,
  } = useAttendanceStore();
  const navigate = useNavigate();

  const { connect, disconnect, joinSession, startQRGeneration, onQRUpdate, onAttendanceMarked, off } = useSocket();

  const [ending, setEnding] = useState(false);
  const [showEndModal, setShowEndModal] = useState(false);
  const [isQRFullscreen, setIsQRFullscreen] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const initialized = useRef(false);

  // Guard: redirect if no active session
  useEffect(() => {
    if (!currentSession || !isSessionActive) {
      navigate("/faculty/start-attendance");
    }
  }, [currentSession, isSessionActive]);

  // Socket lifecycle
  useEffect(() => {
    if (!currentSession?.sessionId || initialized.current) return;
    initialized.current = true;

    const socket = connect();

    socket.on("connect", () => {
      setSocketConnected(true);
      const sid = currentSession.sessionId;
      joinSession(sid);
      startQRGeneration(sid);
    });

    socket.on("disconnect", () => setSocketConnected(false));

    onQRUpdate(({ token: newToken }) => {
      setQrToken(newToken);
    });

    onAttendanceMarked((record) => {
      addAttendanceRecord(record);
      toast.success(`${record.name} marked present`, {
        icon: "✅",
        duration: 3000,
      });
    });

    return () => {
      off("update-qr");
      off("attendance-marked");
      disconnect();
      initialized.current = false;
    };
  }, [currentSession]);

  const handleEndSession = async () => {
    if (!currentSession?.sessionId) return;
    setEnding(true);
    try {
      await endAttendanceSession(currentSession.sessionId, token);
      endSession();
      toast.success("Session ended. Attendance saved to records.");
      navigate("/faculty/dashboard");
    } catch (err) {
      toast.error(err.message || "Failed to end session.");
    } finally {
      setEnding(false);
      setShowEndModal(false);
    }
  };

  if (!currentSession) return null;

  return (
    <>
      <div className="space-y-6">
        {/* Header bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/faculty/dashboard")}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-xl font-black text-white">Live Session</h1>
              <p className="text-gray-400 text-sm">
                {currentSession.className} — {currentSession.subjectName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Connection badge */}
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${
              socketConnected
                ? "bg-green-500/10 border-green-500/20 text-green-400"
                : "bg-red-500/10 border-red-500/20 text-red-400"
            }`}>
              <Wifi className="w-3.5 h-3.5" />
              {socketConnected ? "Live" : "Reconnecting..."}
            </div>

            {/* Timer */}
            <SessionTimer startTime={currentSession.startTime} />

            {/* End session */}
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowEndModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/25 text-red-400 font-semibold rounded-xl hover:bg-red-500/20 transition-colors text-sm"
            >
              <StopCircle className="w-4 h-4" />
              End Session
            </motion.button>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* QR Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white font-bold flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                QR Code — Display on Projector
              </h2>
              <button
                onClick={() => setIsQRFullscreen(true)}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex justify-center">
              <QRCodeDisplay
                sessionId={currentSession.sessionId}
                qrToken={qrToken}
              />
            </div>

            {!qrToken && (
              <div className="mt-4 flex items-center gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                <p className="text-yellow-400 text-xs">
                  Waiting for first QR code generation via socket...
                </p>
              </div>
            )}

            {/* Session info pills */}
            <div className="grid grid-cols-2 gap-2 mt-6">
              {[
                { label: "Class", value: currentSession.className },
                { label: "Subject", value: currentSession.subjectName },
                { label: "Present", value: attendanceList.length },
                { label: "Refresh", value: "20 sec" },
              ].map(({ label, value }) => (
                <div key={label} className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <p className="text-gray-500 text-xs">{label}</p>
                  <p className="text-white font-semibold text-sm truncate">{value}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Attendance List */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 flex flex-col"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-bold flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400" />
                Live Attendance
              </h2>
              <span className="px-3 py-1 bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-sm font-bold rounded-full">
                {attendanceList.length} present
              </span>
            </div>

            <div className="flex-1 overflow-y-auto max-h-96 space-y-1.5">
              <AnimatePresence>
                {attendanceList.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-12 text-center"
                  >
                    <Users className="w-10 h-10 text-gray-600 mb-3" />
                    <p className="text-gray-500">Waiting for students to scan...</p>
                    <p className="text-gray-600 text-xs mt-1">
                      Attendance will appear here in real-time
                    </p>
                  </motion.div>
                ) : (
                  attendanceList.map((rec, idx) => (
                    <motion.div
                      key={`${rec.rollNumber}-${idx}`}
                      initial={{ opacity: 0, x: 30, scale: 0.95 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      transition={{ type: "spring", damping: 20 }}
                      className="flex items-center gap-3 p-3 bg-emerald-500/5 border border-emerald-500/15 rounded-xl"
                    >
                      <div className="w-8 h-8 bg-gradient-to-br from-green-500/30 to-emerald-500/20 rounded-lg flex items-center justify-center text-green-400 font-bold text-sm flex-shrink-0">
                        {idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold text-sm truncate">{rec.name}</p>
                        <p className="text-gray-500 text-xs">{rec.rollNumber || "—"}</p>
                      </div>
                      <span className="text-gray-500 text-xs flex-shrink-0">{rec.time}</span>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Fullscreen QR Modal */}
      <AnimatePresence>
        {isQRFullscreen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 p-8"
            >
              <div className="text-center">
                <h2 className="text-4xl font-black text-white mb-2">
                  {currentSession.subjectName}
                </h2>
                <p className="text-gray-400 text-xl">{currentSession.className}</p>
              </div>

              <QRCodeDisplay
                sessionId={currentSession.sessionId}
                qrToken={qrToken}
              />

              <p className="text-gray-400 text-lg">
                Scan with your student portal app to mark attendance
              </p>

              <button
                onClick={() => setIsQRFullscreen(false)}
                className="flex items-center gap-2 px-5 py-2.5 bg-white/10 border border-white/20 text-white rounded-xl hover:bg-white/15 transition-colors"
              >
                <Minimize2 className="w-4 h-4" />
                Exit Fullscreen
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* End Session Confirmation */}
      <Modal
        isOpen={showEndModal}
        onClose={() => setShowEndModal(false)}
        title="End Attendance Session?"
      >
        <div className="space-y-4">
          <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
            <p className="text-yellow-400 text-sm font-medium mb-1">This action is permanent</p>
            <p className="text-gray-400 text-sm">
              The QR code will stop working and the attendance ledger will be updated with{" "}
              <strong className="text-white">{attendanceList.length} present student(s)</strong>.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setShowEndModal(false)}
              className="py-2.5 bg-white/5 border border-white/10 text-gray-300 rounded-xl hover:bg-white/10 transition-colors font-medium"
            >
              Cancel
            </button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleEndSession}
              disabled={ending}
              className="py-2.5 bg-gradient-to-r from-red-500 to-rose-500 text-white font-bold rounded-xl disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {ending ? (
                <motion.div
                  className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
              ) : (
                <>
                  <StopCircle className="w-4 h-4" />
                  End Session
                </>
              )}
            </motion.button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default SessionPage;