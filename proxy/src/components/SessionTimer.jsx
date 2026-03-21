import { useState, useEffect } from "react";
import { Clock } from "lucide-react";

const SessionTimer = ({ startTime }) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - new Date(startTime).getTime()) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  const hrs = Math.floor(elapsed / 3600);
  const mins = Math.floor((elapsed % 3600) / 60);
  const secs = elapsed % 60;

  const pad = (n) => String(n).padStart(2, "0");

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
      <Clock className="w-4 h-4 text-green-400" />
      <span className="text-white font-mono text-sm font-semibold">
        {hrs > 0 && `${pad(hrs)}:`}
        {pad(mins)}:{pad(secs)}
      </span>
    </div>
  );
};

export default SessionTimer;