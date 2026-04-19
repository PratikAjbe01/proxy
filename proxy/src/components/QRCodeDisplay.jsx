import { motion, AnimatePresence } from "framer-motion";
import QRCode from "react-qr-code";
import { RefreshCw } from "lucide-react";
import { useState, useEffect } from "react";

const QR_REFRESH_MS = 15000;

const QRCodeDisplay = ({ sessionId, qrToken }) => {
  const [refreshProgress, setRefreshProgress] = useState(100);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [prevToken, setPrevToken] = useState(qrToken);

  // Countdown progress bar
  useEffect(() => {
    if (!qrToken) return;

    // Reset progress when token changes
    setRefreshProgress(100);
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 600);
    setPrevToken(qrToken);

    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / QR_REFRESH_MS) * 100);
      setRefreshProgress(remaining);
      if (remaining === 0) clearInterval(interval);
    }, 100);

    return () => clearInterval(interval);
  }, [qrToken]);

  const qrValue = qrToken
    ? JSON.stringify({ sessionId, token: qrToken })
    : null;

  const progressColor =
    refreshProgress > 60
      ? "#10b981"
      : refreshProgress > 30
      ? "#f59e0b"
      : "#ef4444";

  return (
    <div className="flex flex-col items-center gap-6">
      {/* QR Code Container */}
      <div className="relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={qrToken}
            initial={{ opacity: 0, scale: 0.9, rotate: -3 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.9, rotate: 3 }}
            transition={{ type: "spring", damping: 20, stiffness: 250 }}
            className="relative p-4 bg-white rounded-2xl shadow-2xl shadow-green-500/20"
          >
            {qrValue ? (
              <QRCode
                value={qrValue}
                size={220}
                level="H"
                style={{ display: "block" }}
              />
            ) : (
              <div className="w-[220px] h-[220px] flex items-center justify-center bg-gray-100 rounded-xl">
                <p className="text-gray-500 text-sm text-center px-4">
                  Waiting for QR generation...
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Refresh indicator */}
        {isRefreshing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute -top-3 -right-3 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-lg"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 0.5, ease: "linear" }}
            >
              <RefreshCw className="w-4 h-4 text-white" />
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-xs">
        <div className="flex justify-between text-xs text-gray-500 mb-1.5">
          <span>QR refreshes automatically</span>
          <span>{Math.ceil((refreshProgress / 100) * (QR_REFRESH_MS / 1000))}s</span>
        </div>
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: progressColor }}
            animate={{ width: `${refreshProgress}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>
      </div>

      {qrToken && (
        <p className="text-xs text-gray-600 font-mono bg-white/5 px-3 py-1.5 rounded-lg border border-white/10">
          Token: {qrToken.slice(0, 12)}...
        </p>
      )}
    </div>
  );
};

export default QRCodeDisplay;