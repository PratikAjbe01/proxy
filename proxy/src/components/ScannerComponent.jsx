import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, CameraOff } from "lucide-react";

const ScannerComponent = ({ onScan, disabled = false }) => {
  const [hasPermission, setHasPermission] = useState(null);
  const [error, setError] = useState("");
  const scannerRef = useRef(null);
  const html5QrRef = useRef(null);
  const isInitialized = useRef(false);

  useEffect(() => {
    if (disabled) return;

    const initScanner = async () => {
      try {
        // Dynamically import to avoid SSR issues
        const { Html5Qrcode } = await import("html5-qrcode");

        if (!document.getElementById("qr-reader")) return;
        if (isInitialized.current) return;

        html5QrRef.current = new Html5Qrcode("qr-reader");
        isInitialized.current = true;

        await html5QrRef.current.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
          },
          (decodedText) => {
            onScan(decodedText);
          },
          () => {} // Suppress decode errors
        );

        setHasPermission(true);
      } catch (err) {
        console.error("Scanner error:", err);
        setHasPermission(false);
        setError(
          err.message?.includes("permission")
            ? "Camera permission denied. Please allow camera access."
            : "Could not start camera. Please try again."
        );
      }
    };

    const timer = setTimeout(initScanner, 300);

    return () => {
      clearTimeout(timer);
      if (html5QrRef.current && isInitialized.current) {
        html5QrRef.current
          .stop()
          .then(() => html5QrRef.current?.clear())
          .catch(() => {});
        isInitialized.current = false;
      }
    };
  }, [disabled]);

  if (hasPermission === false) {
    return (
      <div className="flex flex-col items-center gap-4 py-8">
        <CameraOff className="w-12 h-12 text-red-400" />
        <p className="text-red-400 text-center">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm hover:bg-white/15 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (disabled) {
    return (
      <div className="flex flex-col items-center gap-4 py-8">
        <Camera className="w-12 h-12 text-gray-500" />
        <p className="text-gray-500 text-sm">Scanner disabled</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Scanner viewport */}
      <div className="relative rounded-2xl overflow-hidden bg-black">
        <div id="qr-reader" ref={scannerRef} className="w-72 h-72" />

        {/* Targeting overlay */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-52 h-52 border-2 border-green-400 rounded-xl"
          >
            {/* Corner accents */}
            {[
              "top-0 left-0 border-t-4 border-l-4 rounded-tl-lg",
              "top-0 right-0 border-t-4 border-r-4 rounded-tr-lg",
              "bottom-0 left-0 border-b-4 border-l-4 rounded-bl-lg",
              "bottom-0 right-0 border-b-4 border-r-4 rounded-br-lg",
            ].map((cls, i) => (
              <div
                key={i}
                className={`absolute w-6 h-6 border-green-400 ${cls}`}
              />
            ))}

            {/* Scan line */}
            <motion.div
              className="absolute left-0 right-0 h-0.5 bg-green-400/60"
              animate={{ top: ["10%", "90%", "10%"] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
        </div>
      </div>

      <p className="text-gray-400 text-sm text-center">
        Point camera at the QR code on the projector
      </p>
    </div>
  );
};

export default ScannerComponent;