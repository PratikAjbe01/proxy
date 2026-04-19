import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  QrCode,
  Shield,
  Wifi,
  Lock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import { markAttendance } from "../../services/attendanceService";
import ScannerComponent from "../../components/ScannerComponent";

const RESPONSE_STATES = {
  idle: null,
  success: {
    icon: CheckCircle,
    color: "text-[#10B981]",
    bg: "bg-[#10B981]/10 border-[#10B981]/30",
    title: "ATTENDANCE_RECORDED",
    statusCode: "200_OK",
  },
  duplicate: {
    icon: Clock,
    color: "text-[#F59E0B]",
    bg: "bg-[#F59E0B]/10 border-[#F59E0B]/30",
    title: "DUPLICATE_ENTRY",
    statusCode: "409_CONFLICT",
  },
  invalid: {
    icon: XCircle,
    color: "text-[#EF4444]",
    bg: "bg-[#EF4444]/10 border-[#EF4444]/30",
    title: "INVALID_SCAN",
    statusCode: "400_BAD_REQUEST",
  },
  expired: {
    icon: Clock,
    color: "text-[#F97316]",
    bg: "bg-[#F97316]/10 border-[#F97316]/30",
    title: "QR_EXPIRED",
    statusCode: "403_FORBIDDEN",
  },
  error: {
    icon: AlertCircle,
    color: "text-[#EF4444]",
    bg: "bg-[#EF4444]/10 border-[#EF4444]/30",
    title: "SYSTEM_ERROR",
    statusCode: "500_ERROR",
  },
};

const QRScannerPage = () => {
  const { token } = useAuthStore();
  const navigate = useNavigate();
  const [scanState, setScanState] = useState("idle");
  const [message, setMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const lastScannedRef = useRef("");

  const handleScan = async (rawText) => {
    if (isProcessing || rawText === lastScannedRef.current) return;
    lastScannedRef.current = rawText;
    setIsProcessing(true);

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      setScanState("invalid");
      setMessage("QR code format is not recognized. Please scan a valid code.");
      setIsProcessing(false);
      setTimeout(() => resetState(), 4000);
      return;
    }

    const { sessionId, token: qrToken } = parsed;
    if (!sessionId || !qrToken) {
      setScanState("invalid");
      setMessage("Incomplete QR data. Missing sessionId or token.");
      setIsProcessing(false);
      setTimeout(() => resetState(), 4000);
      return;
    }

    try {
      const { ok, status, data } = await markAttendance(
        sessionId,
        qrToken,
        token
      );

      if (ok && data.success) {
        setScanState("success");
        setMessage(
          data.message ||
            "Your attendance has been recorded successfully!"
        );
      } else if (status === 409) {
        setScanState("duplicate");
        setMessage(
          "You have already marked attendance for this session."
        );
      } else if (
        status === 403 &&
        data.message?.toLowerCase().includes("wifi")
      ) {
        setScanState("error");
        setMessage(
          "College WiFi connection required. Please connect and try again."
        );
      } else if (
        status === 400 &&
        data.message?.toLowerCase().includes("expired")
      ) {
        setScanState("expired");
        setMessage("This QR code has expired. Scan the new code on screen.");
      } else {
        setScanState("error");
        setMessage(
          data.message ||
            "Could not process attendance. Please try again."
        );
      }
    } catch (err) {
      setScanState("error");
      setMessage("Network error. Check your connection and retry.");
    }

    setIsProcessing(false);
    setTimeout(() => resetState(), 5000);
  };

  const resetState = () => {
    setScanState("idle");
    setMessage("");
    lastScannedRef.current = "";
  };

  const stateConfig = RESPONSE_STATES[scanState];
  const isDone = scanState !== "idle";

  return (
    <div className="min-h-screen bg-[#0A0C10] text-[#F1F5F9] font-sans selection:bg-[#00D4FF] selection:text-[#0A0C10] relative overflow-hidden">
      
      {/* Tactical UI Artifacts - Background Grid */}
      <div className="absolute inset-0 pointer-events-none opacity-5">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(0,212,255,0.02),rgba(0,255,0,0.01),rgba(0,212,255,0.02))] bg-[length:100%_4px,3px_100%]" />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 lg:px-10 py-8"
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex items-center gap-3"
        >
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 flex items-center justify-center rounded-sm border border-[#2A2D35] text-[#64748B] hover:text-[#00D4FF] hover:border-[#00D4FF] transition-all"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2">
              <QrCode className="w-6 h-6 text-[#00D4FF]" strokeWidth={1.5} />
              QR Scan Terminal
            </h1>
            <p className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold mt-1">
              Point camera at projector display
            </p>
          </div>
        </motion.div>

        {/* Scanner Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative mb-6"
        >
          <div className="absolute inset-0 bg-[#111318] border border-[#2A2D35] rounded-sm pointer-events-none" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-[#00D4FF]/0 via-[#00D4FF]/50 to-[#00D4FF]/0 opacity-50" />

          <div className="relative p-8 flex flex-col items-center gap-6">
            {!isDone ? (
              <>
                <ScannerComponent
                  onScan={handleScan}
                  disabled={isProcessing}
                />

                {isProcessing && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-3 px-4 py-3 bg-[#0A0C10] border border-[#00D4FF]/30 rounded-sm"
                  >
                    <motion.div
                      className="w-4 h-4 border-2 border-[#00D4FF]/50 border-t-[#00D4FF] rounded-none"
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                    <span className="text-[#00D4FF] text-[10px] font-mono font-bold uppercase tracking-widest">
                      VERIFYING...
                    </span>
                  </motion.div>
                )}
              </>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={scanState}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{
                    type: "spring",
                    damping: 20,
                    stiffness: 100,
                  }}
                  className="flex flex-col items-center gap-6 py-8 text-center w-full"
                >
                  {/* Icon */}
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{
                      type: "spring",
                      damping: 15,
                      delay: 0.1,
                    }}
                    className={`w-24 h-24 flex items-center justify-center rounded-sm border-2 ${stateConfig.bg}`}
                  >
                    <stateConfig.icon
                      className={`w-12 h-12 ${stateConfig.color}`}
                      strokeWidth={1.5}
                    />
                  </motion.div>

                  {/* Status Message */}
                  <div className="space-y-2">
                    <motion.h3
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className={`text-lg font-black uppercase tracking-tight ${stateConfig.color}`}
                    >
                      {stateConfig.title}
                    </motion.h3>
                    <motion.p
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.25 }}
                      className="text-[#CBD5E1] text-sm max-w-xs leading-relaxed"
                    >
                      {message}
                    </motion.p>
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="text-[9px] font-mono text-[#64748B] uppercase tracking-widest font-bold"
                    >
                      {stateConfig.statusCode}
                    </motion.p>
                  </div>

                  {/* Scan Again Button */}
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    onClick={resetState}
                    className="px-6 py-2.5 bg-[#00D4FF] text-[#0A0C10] rounded-sm text-xs font-black uppercase tracking-widest hover:brightness-110 active:scale-[0.99] transition-all shadow-[0_0_20px_rgba(0,212,255,0.1)]"
                  >
                    Scan Again
                  </motion.button>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </motion.div>

        {/* Info Cards */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 gap-3"
        >
          {[
            {
              icon: QrCode,
              title: "Camera Alignment",
              text: "Ensure the QR code is clearly visible on the projector screen.",
            },
            {
              icon: Wifi,
              title: "Network Required",
              text: "You must be connected to College WiFi to mark attendance.",
            },
            {
              icon: Lock,
              title: "Security Status",
              text: "All attendance data is encrypted with AES-256 encryption.",
            },
          ].map(({ icon: Icon, title, text }, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              className="group relative"
            >
              <div className="absolute inset-0 bg-[#0A0C10] border border-[#2A2D35] rounded-sm pointer-events-none" />
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-[#00D4FF]/0 via-[#00D4FF]/20 to-[#00D4FF]/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div className="relative flex items-start gap-3 p-4">
                <Icon
                  className="w-5 h-5 text-[#00D4FF] mt-0.5 flex-shrink-0 group-hover:scale-110 transition-transform"
                  strokeWidth={1.5}
                />
                <div className="text-left">
                  <p className="text-[#F1F5F9] font-bold text-xs uppercase tracking-widest">
                    {title}
                  </p>
                  <p className="text-[#64748B] text-[11px] mt-1 leading-relaxed">
                    {text}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* System Footer */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8 flex items-center justify-center gap-2 px-4 py-3 bg-[#0A0C10] border border-[#2A2D35] rounded-sm"
        >
          <div className="w-1.5 h-1.5 bg-[#10B981] rounded-none animate-pulse shadow-[0_0_8px_#10B981]" />
          <span className="text-[9px] font-mono text-[#64748B] font-bold uppercase tracking-widest">
            SYSTEM_READY • ENCRYPTION_ACTIVE
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default QRScannerPage;