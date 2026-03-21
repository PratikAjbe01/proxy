import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Users, BookOpen, Building2, Plus, Search,
  Shield, Trash2, Mail, Hash
} from "lucide-react";
import useAuthStore from "../../store/authStore";
import { getAllStudents, createSubject, createClass } from "../../services/userService";
import DashboardCard from "../../components/DashboardCard";
import Modal from "../../components/Modal";
import Loader from "../../components/Loader";
import toast from "react-hot-toast";

const TABS = [
  { id: "students", label: "Students", icon: Users },
  { id: "subjects", label: "Subjects", icon: BookOpen },
  { id: "classes", label: "Classes", icon: Building2 },
];

const AdminDashboard = () => {
  const { token, user } = useAuthStore();
  const [activeTab, setActiveTab] = useState("students");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [subjectModal, setSubjectModal] = useState(false);
  const [classModal, setClassModal] = useState(false);
  const [subjectForm, setSubjectForm] = useState({ name: "", code: "" });
  const [classForm, setClassForm] = useState({ name: "", section: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getAllStudents(token)
      .then((data) => setStudents(data.students || []))
      .catch(() => setStudents([]))
      .finally(() => setLoading(false));
  }, [token]);

  const filtered = students.filter(
    (s) =>
      !search ||
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.email?.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNumber?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    if (!subjectForm.name || !subjectForm.code) return toast.error("Fill all fields");
    setSubmitting(true);
    try {
      await createSubject(subjectForm, token);
      toast.success("Subject created successfully!");
      setSubjectModal(false);
      setSubjectForm({ name: "", code: "" });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateClass = async (e) => {
    e.preventDefault();
    if (!classForm.name || !classForm.section) return toast.error("Fill all fields");
    setSubmitting(true);
    try {
      await createClass(classForm, token);
      toast.success("Class created successfully!");
      setClassModal(false);
      setClassForm({ name: "", section: "" });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-black text-white">Admin Dashboard</h1>
          <p className="text-gray-400 mt-1">Manage the institution's academic structure</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 bg-orange-500/10 border border-orange-500/20 rounded-xl">
          <Shield className="w-4 h-4 text-orange-400" />
          <span className="text-orange-400 text-sm font-semibold">{user?.name}</span>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <DashboardCard title="Total Students" value={students.length} icon={Users} gradient="from-cyan-500 to-blue-500" delay={0} />
        <DashboardCard title="Subjects" value="—" subtitle="Manage in Subjects tab" icon={BookOpen} gradient="from-purple-500 to-pink-500" delay={0.05} />
        <DashboardCard title="Classes" value="—" subtitle="Manage in Classes tab" icon={Building2} gradient="from-orange-500 to-red-500" delay={0.1} />
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl p-1 w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 ${
              activeTab === id
                ? "bg-gradient-to-r from-green-500/20 to-emerald-500/10 text-green-400 border border-green-500/20"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {activeTab === "students" && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search students..."
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder:text-gray-600 focus:outline-none focus:border-green-500/40 text-sm"
              />
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
              {loading ? (
                <div className="py-12 flex justify-center"><Loader /></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/5">
                        {["#", "Name", "Email", "Roll Number", "Actions"].map((h) => (
                          <th key={h} className="text-left py-3.5 px-4 text-gray-400 font-medium text-xs uppercase tracking-wide">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((student, idx) => (
                        <motion.tr
                          key={student._id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: idx * 0.03 }}
                          className="border-b border-white/5 hover:bg-white/5 transition-colors"
                        >
                          <td className="py-3 px-4 text-gray-500">{idx + 1}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 bg-gradient-to-br from-cyan-500/30 to-blue-500/20 rounded-lg flex items-center justify-center text-cyan-400 text-xs font-bold">
                                {student.name?.[0]?.toUpperCase()}
                              </div>
                              <span className="text-white font-medium">{student.name}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-gray-400">
                            <div className="flex items-center gap-1.5">
                              <Mail className="w-3.5 h-3.5" />
                              {student.email}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-gray-400">
                            <div className="flex items-center gap-1.5">
                              <Hash className="w-3.5 h-3.5" />
                              {student.rollNumber || "—"}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <button className="p-1.5 text-red-400/50 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "subjects" && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setSubjectModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-xl text-sm shadow-lg shadow-green-500/20"
              >
                <Plus className="w-4 h-4" /> Add Subject
              </button>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
              <BookOpen className="w-10 h-10 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">Subject management coming soon.</p>
              <p className="text-gray-600 text-sm mt-1">Use the Add Subject button to create subjects via the API.</p>
            </div>
          </div>
        )}

        {activeTab === "classes" && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setClassModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-xl text-sm shadow-lg shadow-green-500/20"
              >
                <Plus className="w-4 h-4" /> Add Class
              </button>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
              <Building2 className="w-10 h-10 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">Class management coming soon.</p>
              <p className="text-gray-600 text-sm mt-1">Use the Add Class button to create classes via the API.</p>
            </div>
          </div>
        )}
      </motion.div>

      {/* Create Subject Modal */}
      <Modal isOpen={subjectModal} onClose={() => setSubjectModal(false)} title="Add New Subject">
        <form onSubmit={handleCreateSubject} className="space-y-4">
          {[
            { label: "Subject Name", key: "name", placeholder: "e.g. Full Stack Development" },
            { label: "Subject Code", key: "code", placeholder: "e.g. CS-MERN-01" },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="block text-gray-400 text-sm mb-1.5">{label}</label>
              <input
                type="text"
                value={subjectForm[key]}
                onChange={(e) => setSubjectForm((f) => ({ ...f, [key]: e.target.value }))}
                placeholder={placeholder}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-gray-600 focus:outline-none focus:border-green-500/40 text-sm"
              />
            </div>
          ))}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-xl disabled:opacity-60 text-sm"
          >
            {submitting ? "Creating..." : "Create Subject"}
          </motion.button>
        </form>
      </Modal>

      {/* Create Class Modal */}
      <Modal isOpen={classModal} onClose={() => setClassModal(false)} title="Add New Class">
        <form onSubmit={handleCreateClass} className="space-y-4">
          {[
            { label: "Class Name", key: "name", placeholder: "e.g. MCA Final Year" },
            { label: "Section", key: "section", placeholder: "e.g. A" },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="block text-gray-400 text-sm mb-1.5">{label}</label>
              <input
                type="text"
                value={classForm[key]}
                onChange={(e) => setClassForm((f) => ({ ...f, [key]: e.target.value }))}
                placeholder={placeholder}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-gray-600 focus:outline-none focus:border-green-500/40 text-sm"
              />
            </div>
          ))}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-xl disabled:opacity-60 text-sm"
          >
            {submitting ? "Creating..." : "Create Class"}
          </motion.button>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDashboard;