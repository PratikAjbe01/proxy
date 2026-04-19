import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { User, Mail, Lock, UserPlus, Hash, Briefcase, Eye, EyeOff } from "lucide-react";
import { registerUser } from "../../services/authService";
import useAuthStore from "../../store/authStore";
import { getRoleRedirect } from "../../utils/helpers";
import toast from "react-hot-toast";

const ROLES = [
  { value: "student", label: "STUDENT_NODE" },
  { value: "faculty", label: "FACULTY_NODE" },
];

const SignupPage = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student", rollNumber: "", department: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error("PROVISION_ERROR: FIELD_REQUIRED");
      return;
    }
    setLoading(true);
    try {
      const data = await registerUser(form);
      login(data.user, data.token);
      toast.success("NODE_INITIALIZED");
      navigate(getRoleRedirect(data.user.role), { replace: true });
    } catch (err) {
      toast.error(err.message || "PROVISION_FAILED");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0C10] flex items-center justify-center p-4 relative font-sans selection:bg-[#00D4FF] selection:text-[#0A0C10]">
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(0,212,255,0.02),rgba(0,255,0,0.01),rgba(0,212,255,0.02))] bg-[length:100%_4px,3px_100%]" />
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-[420px]">
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-3 mb-2">
            <UserPlus className="w-8 h-8 text-[#00D4FF]" strokeWidth={1.5} />
            <h1 className="text-2xl font-semibold tracking-tighter text-[#00D4FF] uppercase">Register Node</h1>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#64748B] font-bold">New Institutional Entry</p>
        </div>

        <div className="bg-[#111318] border border-[#2A2D35] rounded-sm p-8 shadow-2xl">
          {/* Role Toggle */}
          <div className="grid grid-cols-2 mb-8 border border-[#2A2D35] rounded-sm overflow-hidden">
            {ROLES.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setForm({ ...form, role: value, rollNumber: "", department: "" })}
                className={`py-2.5 text-[10px] font-black tracking-widest transition-all ${
                  form.role === value ? "bg-[#00D4FF] text-[#0A0C10]" : "text-[#64748B] hover:text-[#F1F5F9]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Identity Group */}
            <div className="space-y-1">
              <label className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold px-1">Operator_Legal_Name</label>
              <div className="relative group">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#334155] group-focus-within:text-[#00D4FF]" />
                <input name="name" type="text" placeholder="FIRST_LAST" value={form.name} onChange={handleChange} className="w-full bg-[#0A0C10] border border-[#2A2D35] rounded-sm py-3 pl-10 pr-4 text-[#F1F5F9] font-mono text-xs focus:outline-none focus:border-[#00D4FF]" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold px-1">System_Identity (Email)</label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#334155] group-focus-within:text-[#00D4FF]" />
                <input name="email" type="email" placeholder="IDENTITY@INSTITUTION.EDU" value={form.email} onChange={handleChange} className="w-full bg-[#0A0C10] border border-[#2A2D35] rounded-sm py-3 pl-10 pr-4 text-[#F1F5F9] font-mono text-xs focus:outline-none focus:border-[#00D4FF]" />
              </div>
            </div>

            {/* Role Conditional Fields */}
            <AnimatePresence mode="popLayout">
              {form.role === "student" ? (
                <motion.div key="stu" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-1">
                  <label className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold px-1">Institutional_Roll_ID</label>
                  <div className="relative group">
                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#334155] group-focus-within:text-[#00D4FF]" />
                    <input name="rollNumber" type="text" placeholder="ROLL_000000" value={form.rollNumber} onChange={handleChange} className="w-full bg-[#0A0C10] border border-[#2A2D35] rounded-sm py-3 pl-10 pr-4 text-[#F1F5F9] font-mono text-xs focus:outline-none focus:border-[#00D4FF]" />
                  </div>
                </motion.div>
              ) : (
                <motion.div key="fac" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-1">
                  <label className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold px-1">Dept_Assigned_Node</label>
                  <div className="relative group">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#334155] group-focus-within:text-[#00D4FF]" />
                    <input name="department" type="text" placeholder="DEPT_CODE" value={form.department} onChange={handleChange} className="w-full bg-[#0A0C10] border border-[#2A2D35] rounded-sm py-3 pl-10 pr-4 text-[#F1F5F9] font-mono text-xs focus:outline-none focus:border-[#00D4FF]" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-1">
              <label className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold px-1">Security_Credential</label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#334155] group-focus-within:text-[#00D4FF]" />
                <input name="password" type={showPassword ? "text" : "password"} placeholder="••••••••••••" value={form.password} onChange={handleChange} className="w-full bg-[#0A0C10] border border-[#2A2D35] rounded-sm py-3 pl-10 pr-12 text-[#F1F5F9] font-mono text-xs focus:outline-none focus:border-[#00D4FF]" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#334155]">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full py-4 bg-[#00D4FF] text-[#0A0C10] font-black text-xs uppercase tracking-widest rounded-sm transition-all shadow-[0_0_20px_rgba(0,212,255,0.1)] mt-4">
              {loading ? "PROVISIONING..." : "Initialize_Institutional_Account"}
            </button>
          </form>

          <div className="mt-8 text-center pt-4 border-t border-[#2A2D35]/30">
            <p className="text-[10px] text-[#334155] font-bold uppercase tracking-widest">
              Existing Node? <Link to="/login" className="text-[#00D4FF] ml-1 hover:underline">Access Terminal</Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SignupPage;