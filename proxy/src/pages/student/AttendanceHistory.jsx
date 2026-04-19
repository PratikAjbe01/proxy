import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  Calendar as CalendarIcon,
  ChevronRight,
  Shield,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import { studentAPI } from "../../services/authService";
import { formatDate, getAttendanceColor } from "../../utils/helpers";
import Loader from "../../components/Loader";

const AttendanceHistory = () => {
  const { token } = useAuthStore();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState(null);

  useEffect(() => {
    studentAPI
      .getAttendanceHistory(token)
      .then((data) => setHistory(data.history || []))
      .finally(() => setLoading(false));
  }, [token]);

  // Group history by subject
  const subjects = history.reduce((acc, curr) => {
    const key = curr.subject;
    if (!acc[key]) {
      acc[key] = {
        name: key,
        code: curr.subjectCode,
        count: 0,
        dates: [],
      };
    }
    acc[key].count += 1;
    acc[key].dates.push(
      new Date(curr.date).toISOString().split("T")[0]
    );
    return acc;
  }, {});

  const subjectList = Object.values(subjects);

  if (loading)
    return (
      <div className="py-20 flex justify-center">
        <Loader />
      </div>
    );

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
        className="relative z-10"
      >
        {/* Header Navigation */}
        <div className="border-b border-[#2A2D35]/50 px-4 sm:px-6 lg:px-10 py-6 space-y-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() =>
                selectedSubject ? setSelectedSubject(null) : navigate(-1)
              }
              className="w-10 h-10 flex items-center justify-center rounded-sm border border-[#2A2D35] text-[#64748B] hover:text-[#00D4FF] hover:border-[#00D4FF] transition-all"
            >
              <ArrowLeft className="w-5 h-5" strokeWidth={1.5} />
            </button>

            <div>
              <motion.h1
                key={selectedSubject ? "detail" : "list"}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2"
              >
                {selectedSubject ? (
                  <>
                    <Shield className="w-6 h-6 text-[#00D4FF]" strokeWidth={1.5} />
                    {selectedSubject.name}
                  </>
                ) : (
                  <>
                    <BookOpen className="w-6 h-6 text-[#00D4FF]" strokeWidth={1.5} />
                    Subject Registry
                  </>
                )}
              </motion.h1>
              <p className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold mt-1">
                {selectedSubject
                  ? `Attendance Heatmap • ${selectedSubject.code}`
                  : "Click subject to view attendance details"}
              </p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="px-4 sm:px-6 lg:px-10 py-8">
          <AnimatePresence mode="wait">
            {!selectedSubject ? (
              /* SUBJECT LIST VIEW */
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {subjectList.map((sub, idx) => (
                  <motion.button
                    key={sub.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => setSelectedSubject(sub)}
                    className="group relative text-left"
                  >
                    {/* Card Background */}
                    <div className="absolute inset-0 bg-[#111318] border border-[#2A2D35] rounded-sm pointer-events-none" />

                    {/* Gradient accent on hover */}
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-[#00D4FF]/0 via-[#00D4FF]/50 to-[#00D4FF]/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Content */}
                    <div className="relative p-6 flex justify-between items-center">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#00D4FF]/10 rounded-sm flex items-center justify-center text-[#00D4FF] border border-[#00D4FF]/30 group-hover:border-[#00D4FF] transition-colors">
                          <BookOpen
                            className="w-6 h-6"
                            strokeWidth={1.5}
                          />
                        </div>
                        <div>
                          <h3 className="text-[#F1F5F9] font-bold text-sm tracking-tight">
                            {sub.name}
                          </h3>
                          <p className="text-[#64748B] font-mono text-[9px] uppercase tracking-widest mt-1">
                            {sub.code}
                          </p>
                        </div>
                      </div>

                      <div className="text-right flex items-center gap-4">
                        <div>
                          <p className="text-2xl font-black leading-none">
                            {sub.count}
                          </p>
                          <p className="text-[9px] text-[#64748B] font-bold uppercase tracking-widest mt-1">
                            Sessions
                          </p>
                        </div>
                        <ChevronRight
                          className="w-5 h-5 text-[#64748B] group-hover:text-[#00D4FF] transition-colors"
                          strokeWidth={1.5}
                        />
                      </div>
                    </div>
                  </motion.button>
                ))}
              </motion.div>
            ) : (
              /* HEATMAP VIEW */
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative"
              >
                <div className="absolute inset-0 bg-[#111318] border border-[#2A2D35] rounded-sm pointer-events-none" />
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-[#00D4FF]/0 via-[#00D4FF]/50 to-[#00D4FF]/0 opacity-50" />

                <div className="relative p-8 space-y-8">
                  <AttendanceHeatmap markedDates={selectedSubject.dates} />

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <div className="absolute inset-0 bg-[#0A0C10] border border-[#2A2D35] rounded-sm pointer-events-none" />
                      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-[#10B981]/0 via-[#10B981]/50 to-[#10B981]/0 opacity-50" />
                      <div className="relative p-4 space-y-1">
                        <p className="text-[#64748B] text-[9px] font-black uppercase tracking-widest">
                          Total Attended
                        </p>
                        <p className="text-3xl font-black text-[#10B981]">
                          {selectedSubject.count}
                        </p>
                      </div>
                    </div>

                    <div className="relative">
                      <div className="absolute inset-0 bg-[#0A0C10] border border-[#2A2D35] rounded-sm pointer-events-none" />
                      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-[#00D4FF]/0 via-[#00D4FF]/50 to-[#00D4FF]/0 opacity-50" />
                      <div className="relative p-4 space-y-1">
                        <p className="text-[#64748B] text-[9px] font-black uppercase tracking-widest">
                          Last Attended
                        </p>
                        <p className="text-sm font-black text-[#00D4FF] uppercase tracking-tight">
                          {selectedSubject.dates[0]
                            ? formatDate(
                                selectedSubject.dates[0]
                              )
                            : "—"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

// TACTICAL GRID HEATMAP COMPONENT
const AttendanceHeatmap = ({ markedDates }) => {
  const today = new Date();
  const daysInMonth = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    0
  ).getDate();
  const monthName = today.toLocaleString("default", { month: "long" });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h3 className="text-[#F1F5F9] font-black uppercase flex items-center gap-2 tracking-tight">
          <CalendarIcon
            className="w-5 h-5 text-[#00D4FF]"
            strokeWidth={1.5}
          />
          {monthName} {today.getFullYear()}
        </h3>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-[#2A2D35] rounded-none border border-[#2A2D35]" />
            <span className="text-[9px] text-[#64748B] font-bold uppercase tracking-widest">
              Absent
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-[#00D4FF] rounded-none border border-[#00D4FF]" />
            <span className="text-[9px] text-[#64748B] font-bold uppercase tracking-widest">
              Present
            </span>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="space-y-2">
        {/* Day headers */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {["S", "M", "T", "W", "T", "F", "S"].map((d) => (
            <div
              key={d}
              className="text-center text-[9px] font-black text-[#64748B] uppercase tracking-widest"
            >
              {d}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-2">
          {[...Array(daysInMonth)].map((_, i) => {
            const dateStr = new Date(
              today.getFullYear(),
              today.getMonth(),
              i + 1
            )
              .toISOString()
              .split("T")[0];
            const isMarked = markedDates.includes(dateStr);

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.01 }}
                className={`aspect-square rounded-sm flex items-center justify-center text-[10px] font-black border transition-all cursor-pointer ${
                  isMarked
                    ? "bg-[#00D4FF] border-[#00D4FF] text-[#0A0C10] shadow-[0_0_12px_rgba(0,212,255,0.4)] scale-105"
                    : "bg-[#0A0C10] border-[#2A2D35] text-[#64748B] hover:border-[#00D4FF]/50"
                }`}
              >
                {i + 1}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AttendanceHistory;