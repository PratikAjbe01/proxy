import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  QrCode, BookOpen, Users, Play,
  Sparkles, Calendar, UserPlus, Search, Trash2, Database, Shield
} from "lucide-react";
import useAuthStore from "../../store/authStore";
import Loader from "../../components/Loader";
import { getFacultyClasses } from "../../services/attendanceService";
import { facultyAPI } from "../../services/authService";
import { formatDate } from "../../utils/helpers";
import Modal from "../../components/Modal";
import toast from "react-hot-toast";

const FacultyDashboard = () => {
  const { user, token } = useAuthStore();
  const navigate = useNavigate();
  
  const [classes, setClasses] = useState([]);
  const [allStudents, setAllStudents] = useState([]); 
  const [loading, setLoading] = useState(true);
  
  const [selectedClass, setSelectedClass] = useState(null); 
  const [roster, setRoster] = useState([]);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { loadInitialData(); }, [token]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [classesData, studentsData] = await Promise.all([
        getFacultyClasses(token),
        facultyAPI.getAllStudents(token)
      ]);
      setClasses(classesData.assignedClasses || []);
      setAllStudents(studentsData.students || []);
    } catch (err) {
      toast.error("DATA_SYNC_FAILURE: CLOUD_UNREACHABLE");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectClass = async (cls) => {
    setSelectedClass(cls);
    setRosterLoading(true);
    try {
      const data = await facultyAPI.getClassById(token, cls.classId);
      setRoster(data.class?.students || []);
    } catch (err) {
      toast.error("ROSTER_FETCH_ERROR");
    } finally {
      setRosterLoading(false);
    }
  };

  const handleEnrollStudent = async (studentId) => {
    setIsSubmitting(true);
    try {
      await facultyAPI.addStudent(token, selectedClass.classId, studentId);
      toast.success("ENTRY_INITIALIZED");
      const data = await facultyAPI.getClassById(token, selectedClass.classId);
      setRoster(data.class?.students || []);
      const classesData = await getFacultyClasses(token);
      setClasses(classesData.assignedClasses || []);
    } catch (err) {
      toast.error(err.message || "ENROLLMENT_DENIED");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredSearch = allStudents.filter(s => 
    (s.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
     s.rollNumber?.toLowerCase().includes(searchQuery.toLowerCase())) &&
    !roster.some(existing => existing._id === s._id)
  ).slice(0, 6);

  if (loading) return <Loader size="lg" text="DECRYPTING_ACADEMIC_DATA..." />;

  const totalSubjects = classes.reduce((acc, c) => acc + (c.subjects?.length || 0), 0);

  return (
    <div className="space-y-8">
      {/* Header Block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase leading-none text-[#F1F5F9]">
            Faculty_<span className="text-[#00D4FF]">Hub</span>
          </h1>
          <p className="font-mono text-[#64748B] text-[10px] mt-2 tracking-[0.2em] uppercase font-bold">
            {formatDate(new Date())} // AUTH_ID: PROF_{user?.name?.split(' ')[0].toUpperCase()}
          </p>
        </div>
        <button
          onClick={() => navigate("/faculty/start-attendance")}
          className="bg-[#00D4FF] text-[#0A0C10] px-8 py-3 font-black text-xs flex items-center gap-2 hover:brightness-110 transition-all rounded-sm tracking-widest"
        >
          <Play className="w-4 h-4 fill-current" /> EXECUTE_SESSION
        </button>
      </div>

      {/* Tactical Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-[1px] bg-[#2A2D35] border border-[#2A2D35]">
        {[
          { label: "ACTIVE_CLASSES", val: classes.length, icon: BookOpen },
          { label: "SUBJECT_NODES", val: totalSubjects, icon: QrCode },
          { label: "DAILY_LOAD", val: 0, icon: Calendar },
          { label: "TOTAL_ENROLLED", val: classes.reduce((acc, c) => acc + (c.studentCount || 0), 0), icon: Users },
        ].map((stat, i) => (
          <div key={i} className="bg-[#111318] p-6 group hover:bg-[#161920] transition-colors">
            <div className="flex justify-between items-start mb-4">
              <span className="font-mono text-[9px] font-bold text-[#64748B] tracking-widest uppercase">{stat.label}</span>
              <stat.icon className="w-4 h-4 text-[#2A2D35] group-hover:text-[#00D4FF] transition-colors" />
            </div>
            <div className="text-3xl font-mono font-black text-[#F1F5F9]">{stat.val.toString().padStart(2, '0')}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* SIDEBAR: CLASS NODES */}
        <div className="xl:col-span-4 space-y-4">
          <div className="flex items-center gap-2 px-2">
            <Database className="w-3 h-3 text-[#00D4FF]" />
            <h2 className="text-[10px] font-black text-[#64748B] uppercase tracking-[0.2em]">Assigned_Nodes</h2>
          </div>
          <div className="space-y-[1px] bg-[#2A2D35] border border-[#2A2D35]">
            {classes.map((cls) => (
              <button
                key={cls.classId}
                onClick={() => handleSelectClass(cls)}
                className={`w-full p-5 transition-all text-left flex items-center justify-between group ${
                  selectedClass?.classId === cls.classId 
                  ? "bg-[#00D4FF]/10 border-l-2 border-l-[#00D4FF]" 
                  : "bg-[#111318] hover:bg-[#161920]"
                }`}
              >
                <div>
                  <p className={`font-black uppercase text-xs tracking-tighter ${selectedClass?.classId === cls.classId ? "text-[#00D4FF]" : "text-[#F1F5F9]"}`}>{cls.className}</p>
                  <div className="flex gap-1 mt-2">
                    {cls.subjects?.map(s => (
                      <span key={s._id} className="text-[8px] font-mono font-bold text-[#64748B] bg-[#0A0C10] px-2 py-0.5 border border-[#2A2D35]">{s.code}</span>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                   <p className="text-xl font-mono font-black text-[#F1F5F9] leading-none">{cls.studentCount}</p>
                   <p className="text-[8px] text-[#334155] font-bold uppercase tracking-widest">Enrolled</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* MAIN: ROSTER MONITOR */}
        <div className="xl:col-span-8">
          <AnimatePresence mode="wait">
            {selectedClass ? (
              <motion.div 
                key={selectedClass.classId} 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: -10 }} 
                className="bg-[#111318] border border-[#2A2D35] flex flex-col min-h-[520px]"
              >
                {/* Roster Header */}
                <div className="p-6 border-b border-[#2A2D35] bg-[#0A0C10] flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-black text-[#F1F5F9] uppercase tracking-tighter">{selectedClass.className}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="w-1.5 h-1.5 bg-[#00D4FF] animate-pulse"></div>
                      <p className="text-[#00D4FF] text-[9px] font-black uppercase tracking-widest">Live_Roster_Management</p>
                    </div>
                  </div>
                  <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-5 py-2.5 bg-[#111318] border border-[#2A2D35] hover:border-[#00D4FF] text-[#F1F5F9] text-[10px] font-black uppercase tracking-widest transition-all">
                    <UserPlus className="w-3.5 h-3.5 text-[#00D4FF]" /> Enroll_Student
                  </button>
                </div>

                {/* Table Layout for Roster */}
                <div className="flex-1 p-0">
                  {rosterLoading ? (
                    <div className="h-64 flex items-center justify-center"><Loader size="md" /></div>
                  ) : roster.length === 0 ? (
                    <div className="py-24 text-center">
                      <Users className="w-12 h-12 text-[#2A2D35] mx-auto mb-4" />
                      <p className="text-[#334155] font-black uppercase text-[10px] tracking-[0.3em]">No_Students_Linked_to_Node</p>
                    </div>
                  ) : (
                    <table className="w-full text-left">
                      <thead className="bg-[#161920] border-b border-[#2A2D35]">
                        <tr>
                          <th className="py-3 px-6 font-mono text-[9px] text-[#64748B] uppercase tracking-widest">Roll_ID</th>
                          <th className="py-3 px-6 font-mono text-[9px] text-[#64748B] uppercase tracking-widest">Identity_Name</th>
                          <th className="py-3 px-6 text-right font-mono text-[9px] text-[#64748B] uppercase tracking-widest">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {roster.map(student => (
                          <tr key={student._id} className="border-b border-[#2A2D35]/30 hover:bg-[#00D4FF]/5 group transition-colors">
                            <td className="py-4 px-6 font-mono text-xs text-[#00D4FF]">{student.rollNumber}</td>
                            <td className="py-4 px-6 text-xs font-bold text-[#F1F5F9] uppercase">{student.name}</td>
                            <td className="py-4 px-6 text-right">
                              <button className="p-2 text-[#334155] hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="h-full min-h-[520px] flex flex-col items-center justify-center bg-[#111318] border border-[#2A2D35] border-dashed">
                <Shield className="w-12 h-12 text-[#2A2D35] mb-6 opacity-20" />
                <p className="text-[#334155] font-black uppercase text-[10px] tracking-[0.4em]">Awaiting_Node_Selection</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* SEARCH & ENROLL MODAL */}
      <Modal isOpen={showAddModal} onClose={() => { setShowAddModal(false); setSearchQuery(""); }} title="Global_Identity_Search">
        <div className="space-y-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#334155]" />
            <input 
              type="text" 
              placeholder="SEARCH_BY_NAME_OR_ROLL..." 
              className="w-full bg-[#0A0C10] border border-[#2A2D35] pl-12 pr-4 py-4 text-xs font-mono text-[#F1F5F9] focus:border-[#00D4FF] outline-none transition-all" 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)} 
              autoFocus 
            />
          </div>

          <div className="space-y-1 min-h-[300px]">
            <p className="text-[9px] font-black text-[#64748B] uppercase tracking-[0.3em] mb-4 px-1">Search_Results</p>
            {searchQuery.length < 2 ? (
              <div className="py-20 text-center text-[#334155] font-bold uppercase text-[9px] tracking-widest italic opacity-50">Enter system query...</div>
            ) : filteredSearch.length === 0 ? (
              <div className="py-20 text-center text-[#334155] font-bold uppercase text-[9px] tracking-widest italic opacity-50">Zero records found</div>
            ) : (
              filteredSearch.map(student => (
                <div key={student._id} className="flex items-center justify-between p-4 bg-[#0A0C10] border border-[#2A2D35] hover:border-[#00D4FF]/40 transition-all group">
                  <div>
                    <p className="text-[#F1F5F9] text-xs font-bold uppercase">{student.name}</p>
                    <p className="text-[9px] text-[#64748B] font-mono uppercase mt-1">{student.rollNumber} // {student.department}</p>
                  </div>
                  <button 
                    disabled={isSubmitting} 
                    onClick={() => handleEnrollStudent(student._id)} 
                    className="px-4 py-2 bg-[#00D4FF] text-[#0A0C10] text-[9px] font-black uppercase tracking-widest hover:brightness-110 transition-all"
                  >
                    LINK_ID
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default FacultyDashboard;