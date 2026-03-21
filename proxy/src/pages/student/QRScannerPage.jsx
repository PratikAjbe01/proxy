import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, CheckCircle, XCircle, AlertCircle, Clock, QrCode } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import { markAttendance } from "../../services/attendanceService";
import ScannerComponent from "../../components/ScannerComponent";

const RESPONSE_STATES = {
  idle: null,
  success: {
    icon: CheckCircle,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/30",
    title: "Attendance Marked!",
  },
  duplicate: {
    icon: Clock,
    color: "text-yellow-400",
    bg: "bg-yellow-500/10 border-yellow-500/30",
    title: "Already Marked",
  },
  invalid: {
    icon: XCircle,
    color: "text-red-400",
    bg: "bg-red-500/10 border-red-500/30",
    title: "Invalid QR Code",
  },
  expired: {
    icon: Clock,
    color: "text-orange-400",
    bg: "bg-orange-500/10 border-orange-500/30",
    title: "QR Code Expired",
  },
  error: {
    icon: AlertCircle,
    color: "text-red-400",
    bg: "bg-red-500/10 border-red-500/30",
    title: "Error",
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
      setMessage("QR code format is not recognized. Please try again.");
      setIsProcessing(false);
      setTimeout(() => resetState(), 4000);
      return;
    }

    const { sessionId, token: qrToken } = parsed;
    if (!sessionId || !qrToken) {
      setScanState("invalid");
      setMessage("Incomplete QR data. Please scan again.");
      setIsProcessing(false);
      setTimeout(() => resetState(), 4000);
      return;
    }

    try {
      const { ok, status, data } = await markAttendance(sessionId, qrToken, token);

      if (ok && data.success) {
        setScanState("success");
        setMessage(data.message || "Your attendance has been recorded successfully!");
      } else if (status === 409) {
        setScanState("duplicate");
        setMessage("You've already marked attendance for this session.");
      } else if (status === 403 && data.message?.toLowerCase().includes("wifi")) {
        setScanState("error");
        setMessage("You must be connected to College WiFi to mark attendance.");
      } else if (status === 400 && data.message?.toLowerCase().includes("expired")) {
        setScanState("expired");
        setMessage("This QR code has expired. Please scan the new code on the projector.");
      } else {
        setScanState("error");
        setMessage(data.message || "Could not mark attendance. Please try again.");
      }
    } catch (err) {
      setScanState("error");
      setMessage("Network error. Please check your connection and try again.");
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
    <div className="max-w-lg mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-black text-white">Scan Attendance</h1>
          <p className="text-gray-400 text-sm">Point your camera at the QR code</p>
        </div>
      </div>

      {/* Scanner card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 flex flex-col items-center gap-6"
      >
        {!isDone ? (
          <>
            <ScannerComponent onScan={handleScan} disabled={isProcessing} />
            {isProcessing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-3 px-4 py-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl"
              >
                <motion.div
                  className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                />
                <span className="text-blue-400 text-sm font-medium">Verifying attendance...</span>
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
              transition={{ type: "spring", damping: 20 }}
              className="flex flex-col items-center gap-4 py-8 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 15, delay: 0.1 }}
                className={`w-20 h-20 flex items-center justify-center rounded-full border-2 ${stateConfig.bg}`}
              >
                <stateConfig.icon className={`w-10 h-10 ${stateConfig.color}`} />
              </motion.div>
              <div>
                <h3 className={`text-xl font-bold ${stateConfig.color}`}>{stateConfig.title}</h3>
                <p className="text-gray-400 text-sm mt-1 max-w-xs">{message}</p>
              </div>
              <button
                onClick={resetState}
                className="px-5 py-2 bg-white/10 border border-white/20 rounded-xl text-white text-sm hover:bg-white/15 transition-colors"
              >
                Scan Again
              </button>
            </motion.div>
          </AnimatePresence>
        )}
      </motion.div>

      {/* Info cards */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 gap-3"
      >
        {[
          { icon: QrCode, text: "Ensure the QR code is clearly visible on the projector screen." },
          { icon: AlertCircle, text: "You must be connected to College WiFi to mark attendance." },
        ].map(({ icon: Icon, text }, i) => (
          <div key={i} className="flex items-start gap-3 px-4 py-3 bg-white/5 border border-white/10 rounded-xl">
            <Icon className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
            <p className="text-gray-400 text-xs">{text}</p>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default QRScannerPage;