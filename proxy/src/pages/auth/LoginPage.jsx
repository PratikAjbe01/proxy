import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, Shield, Eye, EyeOff, LogIn, Activity } from "lucide-react";
import { loginUser } from "../../services/authService";
import useAuthStore from "../../store/authStore";
import { getRoleRedirect } from "../../utils/helpers";
import toast from "react-hot-toast";

const ROLES = [
  { value: "student", label: "STUDENT" },
  { value: "faculty", label: "FACULTY" },
  { value: "admin", label: "ADMIN" },
];

const LoginPage = () => {
  const location = useLocation();
  const setupMessage = location.state?.message;
  const [form, setForm] = useState({ email: "", password: "", role: "student" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error("AUTH_ERROR: MISSING_CREDENTIALS");
      return;
    }
    setLoading(true);
    try {
      const data = await loginUser(form.email, form.password, form.role);
      login(data.user, data.token);
      toast.success("ACCESS_GRANTED");
      navigate(getRoleRedirect(data.user.role), { replace: true });
    } catch (err) {
      toast.error(err.message || "AUTH_FAILURE: INVALID_KEY");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0C10] flex items-center justify-center p-4 relative overflow-hidden font-sans selection:bg-[#00D4FF] selection:text-[#0A0C10]">
      {/* Tactical UI Artifacts */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(0,212,255,0.02),rgba(0,255,0,0.01),rgba(0,212,255,0.02))] bg-[length:100%_4px,3px_100%]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 w-full max-w-[420px]"
      >
        {/* Brand Terminal Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-[#00D4FF]" strokeWidth={1.5} />
            <h1 className="text-2xl font-semibold tracking-tighter text-[#00D4FF] uppercase">ProxyShield</h1>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#64748B] font-bold">Secure Access Terminal</p>
        </div>

        {/* Monolithic Auth Card */}
        <div className="bg-[#111318] border border-[#2A2D35] rounded-sm p-8 shadow-2xl">
          {setupMessage && (
            <div className="mb-6 bg-[#10B981]/5 border border-[#10B981]/20 text-[#10B981] text-[10px] font-bold font-mono px-4 py-2 uppercase tracking-widest">
              SYSTEM_READY: {setupMessage}
            </div>
          )}

          {/* Role Segmented Controller */}
          <div className="flex items-center justify-between mb-8 border border-[#2A2D35] p-1">
            {ROLES.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setForm((f) => ({ ...f, role: value }))}
                className={`flex-1 py-2 text-[10px] font-black tracking-widest transition-all ${
                  form.role === value
                    ? "bg-[#00D4FF] text-[#0A0C10]"
                    : "text-[#64748B] hover:text-[#F1F5F9]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold px-1">Institutional_Identity</label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#334155] group-focus-within:text-[#00D4FF] transition-colors" />
                <input
                  type="email"
                  placeholder="USER@INSTITUTION.EDU"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full bg-[#0A0C10] border border-[#2A2D35] rounded-sm py-3 pl-10 pr-4 text-[#F1F5F9] font-mono text-xs placeholder:text-[#334155] focus:outline-none focus:border-[#00D4FF] transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="font-mono text-[9px] uppercase tracking-widest text-[#64748B] font-bold px-1">Credential_Key</label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#334155] group-focus-within:text-[#00D4FF] transition-colors" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  className="w-full bg-[#0A0C10] border border-[#2A2D35] rounded-sm py-3 pl-10 pr-12 text-[#F1F5F9] font-mono text-xs placeholder:text-[#334155] focus:outline-none focus:border-[#00D4FF] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#334155] hover:text-[#00D4FF] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#00D4FF] text-[#0A0C10] font-black text-xs uppercase tracking-[0.2em] rounded-sm hover:brightness-110 active:scale-[0.99] transition-all shadow-[0_0_20px_rgba(0,212,255,0.1)] flex items-center justify-center gap-2"
            >
              {loading ? "AUTHENTICATING..." : "Establish_Secure_Session"}
            </button>
          </form>

          {/* Footer Security Status */}
          <div className="mt-8 pt-6 border-t border-[#2A2D35]/30 flex flex-col items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#0A0C10] border border-[#2A2D35]">
              <div className="w-1.5 h-1.5 bg-[#10B981] rounded-none animate-pulse shadow-[0_0_8px_#10B981]" />
              <span className="text-[9px] font-mono text-[#64748B] font-bold uppercase tracking-widest">ENCRYPTION: AES_256_ACTIVE</span>
            </div>
            
            <p className="text-[10px] text-[#334155] font-bold uppercase tracking-tighter">
              New Operator? <Link to="/signup" className="text-[#00D4FF] ml-1 hover:underline">Provision Account</Link>
            </p>
          </div>
        </div>

        {/* System Metadata Deco */}
        
      </motion.div>
    </div>
  );
};

export default LoginPage;