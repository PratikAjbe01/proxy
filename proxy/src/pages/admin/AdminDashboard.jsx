import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, BookOpen, Building2, Plus, Search,
  Shield, Trash2, UserPlus, Database
} from "lucide-react";
import useAuthStore from "../../store/authStore";
import { 
  getAllStudents, getAllSubjects, getAllClasses, getAllFaculty,
  createSubject, createClass, updateClassAssignments 
} from "../../services/userService";
import Modal from "../../components/Modal";
import Loader from "../../components/Loader";
import toast from "react-hot-toast";

const TABS = [
  { id: "students", label: "STUDENT_REGISTRY", icon: Users },
  { id: "subjects", label: "SUBJECT_CATALOG", icon: BookOpen },
  { id: "classes", label: "CLASS_NODES", icon: Building2 },
];

const AdminDashboard = () => {
  const { token, user } = useAuthStore();
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [activeTab, setActiveTab] = useState("students");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Modals & Forms State
  const [subjectModal, setSubjectModal] = useState(false);
  const [classModal, setClassModal] = useState(false);
  const [assignModal, setAssignModal] = useState(false);
  
  const [subjectForm, setSubjectForm] = useState({ name: "", code: "" });
  const [classForm, setClassForm] = useState({ name: "", semester: "", section: "" });
  const [selectedClass, setSelectedClass] = useState(null);
  const [assignForm, setAssignForm] = useState({ facultyId: "", subjectId: "" });

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [sData, subData, cData, fData] = await Promise.all([
        getAllStudents(token), getAllSubjects(token), getAllClasses(token), getAllFaculty(token)
      ]);
      setStudents(sData.students || []);
      setSubjects(subData.subjects || []);
      setClasses(cData.classes || []);
      setFaculty(fData.faculty || []);
    } catch (err) {
      toast.error("DATA_SYNC_FAILURE: SERVER_UNREACHABLE");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAllData(); }, [token]);

  const filteredData = (() => {
    const query = search.toLowerCase();
    const map = { students, subjects, classes };
    return map[activeTab].filter(item => 
      (item.name || "").toLowerCase().includes(query) || 
      (item.rollNumber || item.code || "").toLowerCase().includes(query)
    );
  })();

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await createSubject(subjectForm, token);
      setSubjects(prev => [res.subject, ...prev]);
      toast.success("ENTRY_REGISTERED");
      setSubjectModal(false);
      setSubjectForm({ name: "", code: "" });
    } catch (err) { toast.error(err.message); } finally { setSubmitting(false); }
  };

  const handleCreateClass = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await createClass(classForm, token);
      setClasses(prev => [res.class, ...prev]);
      toast.success("NODE_INITIALIZED");
      setClassModal(false);
      setClassForm({ name: "", semester: "", section: "" });
    } catch (err) { toast.error(err.message); } finally { setSubmitting(false); }
  };

  const handleAssignFaculty = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const updatedList = [...(selectedClass.assignments || []), { faculty: assignForm.facultyId, subject: assignForm.subjectId }];
      await updateClassAssignments(selectedClass._id, updatedList, token);
      toast.success("LINK_ESTABLISHED");
      setAssignModal(false);
      loadAllData();
    } catch (err) { toast.error(err.message); } finally { setSubmitting(false); }
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-8">
      {/* Monolithic Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase leading-none text-[#F1F5F9]">Command_Center</h1>
          <p className="font-mono text-[#00D4FF] text-[10px] mt-2 tracking-widest uppercase font-bold">
            RECORDS: {students.length + subjects.length + classes.length} // NODES_ACTIVE: {classes.length}
          </p>
        </div>
        <button 
          onClick={() => activeTab === "classes" ? setClassModal(true) : setSubjectModal(true)}
          className={`bg-[#00D4FF] text-[#0A0C10] px-6 py-3 font-black text-xs flex items-center gap-2 hover:brightness-110 transition-all rounded-sm ${activeTab === 'students' ? 'hidden' : 'flex'}`}
        >
          <Plus className="w-4 h-4" strokeWidth={3} /> INITIALIZE_NEW
        </button>
      </div>

      {/* Tactical Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-[1px] bg-[#2A2D35] border border-[#2A2D35]">
        {[
          { label: "REGISTERED_STUDENTS", val: students.length, icon: Users },
          { label: "CATALOG_ENTRIES", val: subjects.length, icon: BookOpen },
          { label: "OPERATIONAL_CLASSES", val: classes.length, icon: Building2 },
        ].map((stat, i) => (
          <div key={i} className="bg-[#111318] p-6 hover:bg-[#161920] transition-colors group">
            <div className="flex justify-between items-start mb-4">
              <span className="font-mono text-[10px] font-bold text-[#64748B] tracking-widest uppercase">{stat.label}</span>
              <stat.icon className="w-4 h-4 text-[#2A2D35] group-hover:text-[#00D4FF] transition-colors" />
            </div>
            <div className="text-4xl font-mono font-black text-[#00D4FF]">{stat.val.toString().padStart(3, '0')}</div>
          </div>
        ))}
      </div>

      {/* Table Controls */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="flex bg-[#111318] p-1 border border-[#2A2D35] w-full lg:w-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 lg:flex-none px-6 py-2 text-[10px] font-black tracking-widest uppercase transition-all ${
                activeTab === tab.id ? "bg-[#00D4FF] text-[#0A0C10]" : "text-[#64748B] hover:text-[#F1F5F9]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#334155]" strokeWidth={1.5} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="FILTER_SYSTEM_RECORDS..."
            className="w-full bg-[#0A0C10] border border-[#2A2D35] py-3 pl-10 pr-4 text-[11px] font-mono text-[#F1F5F9] placeholder:text-[#334155] focus:border-[#00D4FF] outline-none transition-all"
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-[#111318] border border-[#2A2D35] overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-[#0A0C10] border-b border-[#2A2D35]">
            <tr>
              <th className="py-4 px-6 font-mono text-[10px] font-bold text-[#64748B] uppercase tracking-[0.2em]">HEX_ID</th>
              {activeTab === "students" && <>
                <th className="py-4 px-6 font-mono text-[10px] font-bold text-[#64748B] uppercase tracking-[0.2em]">Identity</th>
                <th className="py-4 px-6 font-mono text-[10px] font-bold text-[#64748B] uppercase tracking-[0.2em]">Email_Address</th>
                <th className="py-4 px-6 font-mono text-[10px] font-bold text-[#64748B] uppercase tracking-[0.2em]">Roll_Num</th>
              </>}
              {activeTab === "subjects" && <>
                <th className="py-4 px-6 font-mono text-[10px] font-bold text-[#64748B] uppercase tracking-[0.2em]">Subject_Name</th>
                <th className="py-4 px-6 font-mono text-[10px] font-bold text-[#64748B] uppercase tracking-[0.2em]">System_Code</th>
              </>}
              {activeTab === "classes" && <>
                <th className="py-4 px-6 font-mono text-[10px] font-bold text-[#64748B] uppercase tracking-[0.2em]">Label</th>
                <th className="py-4 px-6 font-mono text-[10px] font-bold text-[#64748B] uppercase tracking-[0.2em]">Sem_Node</th>
                <th className="py-4 px-6 font-mono text-[10px] font-bold text-[#64748B] uppercase tracking-[0.2em]">Assignments</th>
              </>}
              <th className="py-4 px-6 text-right font-mono text-[10px] font-bold text-[#64748B] uppercase tracking-[0.2em]">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((item, idx) => (
              <tr key={item._id} className="border-b border-[#2A2D35]/30 hover:bg-[#00D4FF]/5 group transition-colors">
                <td className="py-4 px-6 font-mono text-[10px] text-[#334155]">{idx.toString(16).padStart(2, '0')}</td>
                {activeTab === "students" && <>
                  <td className="py-4 px-6 text-xs font-bold uppercase text-[#F1F5F9]">{item.name}</td>
                  <td className="py-4 px-6 text-[10px] font-mono text-[#64748B]">{item.email}</td>
                  <td className="py-4 px-6 font-mono text-xs text-[#00D4FF]">{item.rollNumber}</td>
                </>}
                {activeTab === "subjects" && <>
                  <td className="py-4 px-6 text-xs font-bold uppercase text-[#F1F5F9]">{item.name}</td>
                  <td className="py-4 px-6 font-mono text-xs text-[#00D4FF]">{item.code}</td>
                </>}
                {activeTab === "classes" && <>
                  <td className="py-4 px-6 text-xs font-bold uppercase text-[#F1F5F9]">{item.name}</td>
                  <td className="py-4 px-6 font-mono text-xs text-[#64748B]">{item.semester}</td>
                  <td className="py-4 px-6">
                    <div className="flex flex-wrap gap-1">
                      {item.assignments?.map((a, i) => (
                        <span key={i} className="font-mono text-[8px] bg-[#0A0C10] text-[#00D4FF] px-2 py-0.5 border border-[#00D4FF]/20 uppercase">
                          {a.faculty?.name?.split(' ')[0]} / {a.subject?.code}
                        </span>
                      ))}
                    </div>
                  </td>
                </>}
                <td className="py-4 px-6 text-right">
                  <div className="flex justify-end gap-1">
                    {activeTab === 'classes' && (
                      <button onClick={() => { setSelectedClass(item); setAssignModal(true); }} className="p-2 text-[#00D4FF] hover:border-[#00D4FF] border border-transparent transition-all">
                        <UserPlus className="w-4 h-4" />
                      </button>
                    )}
                    <button className="p-2 text-[#334155] hover:text-red-500 border border-transparent transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- MODALS --- */}

      {/* Subject Modal */}
      <Modal isOpen={subjectModal} onClose={() => setSubjectModal(false)} title="INITIALIZE_SUBJECT">
        <form onSubmit={handleCreateSubject} className="space-y-5">
          <div className="space-y-2">
            <label className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold">Subject_Name</label>
            <input 
              required
              className="w-full bg-[#0A0C10] border border-[#2A2D35] p-3 text-xs font-mono text-[#F1F5F9] focus:border-[#00D4FF] outline-none"
              placeholder="ENTER NAME"
              value={subjectForm.name}
              onChange={e => setSubjectForm({...subjectForm, name: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold">Subject_Code</label>
            <input 
              required
              className="w-full bg-[#0A0C10] border border-[#2A2D35] p-3 text-xs font-mono text-[#F1F5F9] focus:border-[#00D4FF] outline-none"
              placeholder="ENTER CODE"
              value={subjectForm.code}
              onChange={e => setSubjectForm({...subjectForm, code: e.target.value})}
            />
          </div>
          <button disabled={submitting} type="submit" className="w-full bg-[#00D4FF] text-[#0A0C10] font-black text-xs py-3 uppercase tracking-[0.2em] hover:brightness-110 transition-all">
            {submitting ? "PROCESSING..." : "COMMIT_SUBJECT"}
          </button>
        </form>
      </Modal>

      {/* Class Modal */}
      <Modal isOpen={classModal} onClose={() => setClassModal(false)} title="INITIALIZE_CLASS">
        <form onSubmit={handleCreateClass} className="space-y-5">
          <div className="space-y-2">
            <label className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold">Class_Label</label>
            <input 
              required
              className="w-full bg-[#0A0C10] border border-[#2A2D35] p-3 text-xs font-mono text-[#F1F5F9] focus:border-[#00D4FF] outline-none"
              placeholder="E.G. CS-A"
              value={classForm.name}
              onChange={e => setClassForm({...classForm, name: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold">Semester</label>
              <input 
                required
                className="w-full bg-[#0A0C10] border border-[#2A2D35] p-3 text-xs font-mono text-[#F1F5F9] focus:border-[#00D4FF] outline-none"
                placeholder="NUM"
                value={classForm.semester}
                onChange={e => setClassForm({...classForm, semester: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold">Section</label>
              <input 
                required
                className="w-full bg-[#0A0C10] border border-[#2A2D35] p-3 text-xs font-mono text-[#F1F5F9] focus:border-[#00D4FF] outline-none"
                placeholder="SEC"
                value={classForm.section}
                onChange={e => setClassForm({...classForm, section: e.target.value})}
              />
            </div>
          </div>
          <button disabled={submitting} type="submit" className="w-full bg-[#00D4FF] text-[#0A0C10] font-black text-xs py-3 uppercase tracking-[0.2em] hover:brightness-110 transition-all">
            {submitting ? "PROCESSING..." : "COMMIT_CLASS"}
          </button>
        </form>
      </Modal>

      {/* Assign Faculty Modal */}
      <Modal isOpen={assignModal} onClose={() => setAssignModal(false)} title="LINK_FACULTY_NODE">
        <form onSubmit={handleAssignFaculty} className="space-y-5">
          <div className="space-y-2">
            <label className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold">Target_Operator</label>
            <select 
              required
              className="w-full bg-[#0A0C10] border border-[#2A2D35] p-3 text-xs font-mono text-[#F1F5F9] focus:border-[#00D4FF] outline-none"
              value={assignForm.facultyId}
              onChange={e => setAssignForm({...assignForm, facultyId: e.target.value})}
            >
              <option value="">SELECT_FACULTY</option>
              {faculty.map(f => <option key={f._id} value={f._id} className="bg-[#111318]">{f.name}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold">Target_Subject</label>
            <select 
              required
              className="w-full bg-[#0A0C10] border border-[#2A2D35] p-3 text-xs font-mono text-[#F1F5F9] focus:border-[#00D4FF] outline-none"
              value={assignForm.subjectId}
              onChange={e => setAssignForm({...assignForm, subjectId: e.target.value})}
            >
              <option value="">SELECT_SUBJECT</option>
              {subjects.map(s => <option key={s._id} value={s._id} className="bg-[#111318]">{s.name} ({s.code})</option>)}
            </select>
          </div>
          <button disabled={submitting} type="submit" className="w-full bg-[#00D4FF] text-[#0A0C10] font-black text-xs py-3 uppercase tracking-[0.2em] hover:brightness-110 transition-all">
            {submitting ? "LINKING..." : "ESTABLISH_CONNECTION"}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDashboard;