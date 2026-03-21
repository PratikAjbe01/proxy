import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Play, ArrowLeft, BookOpen, Users, Loader2 } from "lucide-react";
import useAuthStore from "../../store/authStore";
import useAttendanceStore from "../../store/attendanceStore";
import { getFacultyClasses, startAttendanceSession } from "../../services/attendanceService";
import toast from "react-hot-toast";

const StartAttendancePage = () => {
  const { token } = useAuthStore();
  const { startSession } = useAttendanceStore();
  const navigate = useNavigate();
  const location = useLocation();
  const preselect = location.state?.preselect;

  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    getFacultyClasses(token)
      .then((data) => {
        const list = data.assignedClasses || [];
        setClasses(list);
        if (preselect) {
          const found = list.find((c) => c.classId === preselect.classId);
          if (found) setSelectedClass(found);
        }
      })
      .catch(() => toast.error("Failed to load classes"))
      .finally(() => setLoading(false));
  }, [token]);

  // Auto-select subject when class changes to a single subject
  useEffect(() => {
    if (selectedClass?.subjects?.length === 1) {
      setSelectedSubject(selectedClass.subjects[0]);
    } else {
      setSelectedSubject(null);
    }
  }, [selectedClass]);

  const handleStart = async () => {
    if (!selectedClass || !selectedSubject) {
      toast.error("Please select a class and subject.");
      return;
    }
    setStarting(true);
    try {
      const data = await startAttendanceSession(
        selectedClass.classId,
        selectedSubject._id,
        token
      );
      startSession({
        sessionId: data.sessionId,
        classId: selectedClass.classId,
        className: selectedClass.className,
        subjectId: selectedSubject._id,
        subjectName: selectedSubject.name,
        startTime: new Date().toISOString(),
      });
      toast.success("Session started! Opening QR display...");
      navigate("/faculty/session");
    } catch (err) {
      toast.error(err.message || "Failed to start session.");
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-black text-white">Start Attendance</h1>
          <p className="text-gray-400 text-sm">Select a class and subject to begin</p>
        </div>
      </div>

      {/* Step 1: Select Class */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-7 h-7 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">1</div>
          <h2 className="text-white font-semibold flex items-center gap-2">
            <Users className="w-4 h-4 text-green-400" />
            Select Class
          </h2>
        </div>

        {loading ? (
          <div className="flex items-center gap-3 py-4">
            <Loader2 className="w-5 h-5 text-green-400 animate-spin" />
            <span className="text-gray-400 text-sm">Loading classes...</span>
          </div>
        ) : classes.length === 0 ? (
          <p className="text-gray-500 text-sm py-4 text-center">
            No classes assigned. Contact admin.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2">
            {classes.map((cls) => (
              <button
                key={cls.classId}
                onClick={() => setSelectedClass(cls)}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-150 ${
                  selectedClass?.classId === cls.classId
                    ? "bg-green-500/15 border-green-500/40 text-white"
                    : "bg-white/5 border-white/10 text-gray-300 hover:border-white/25 hover:text-white"
                }`}
              >
                <p className="font-semibold">{cls.className}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {cls.subjects?.length} subject{cls.subjects?.length !== 1 ? "s" : ""}
                </p>
              </button>
            ))}
          </div>
        )}
      </motion.div>

      {/* Step 2: Select Subject */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className={`bg-white/5 backdrop-blur-sm border rounded-2xl p-6 space-y-4 transition-all ${
          selectedClass ? "border-white/10 opacity-100" : "border-white/5 opacity-50 pointer-events-none"
        }`}
      >
        <div className="flex items-center gap-3 mb-2">
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold ${selectedClass ? "bg-gradient-to-br from-green-500 to-emerald-600" : "bg-gray-700"}`}>2</div>
          <h2 className="text-white font-semibold flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-green-400" />
            Select Subject
          </h2>
        </div>

        {selectedClass ? (
          <div className="grid grid-cols-1 gap-2">
            {selectedClass.subjects?.map((sub) => (
              <button
                key={sub._id}
                onClick={() => setSelectedSubject(sub)}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-150 ${
                  selectedSubject?._id === sub._id
                    ? "bg-purple-500/15 border-purple-500/40 text-white"
                    : "bg-white/5 border-white/10 text-gray-300 hover:border-white/25 hover:text-white"
                }`}
              >
                <p className="font-semibold">{sub.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">{sub.code}</p>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-gray-600 text-sm py-2">Select a class first</p>
        )}
      </motion.div>

      {/* Summary + Start */}
      {selectedClass && selectedSubject && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-green-500/10 to-emerald-500/5 border border-green-500/25 rounded-2xl p-6"
        >
          <h3 className="text-white font-semibold mb-3">Session Summary</h3>
          <div className="space-y-2 mb-5">
            {[
              { label: "Class", value: selectedClass.className },
              { label: "Subject", value: `${selectedSubject.name} (${selectedSubject.code})` },
              { label: "QR Refresh", value: "Every 20 seconds" },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-gray-400">{label}</span>
                <span className="text-white font-medium">{value}</span>
              </div>
            ))}
          </div>
          <motion.button
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleStart}
            disabled={starting}
            className="w-full py-3.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-green-500/20 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {starting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Starting Session...
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                Start Session & Show QR
              </>
            )}
          </motion.button>
        </motion.div>
      )}
    </div>
  );
};

export default StartAttendancePage;