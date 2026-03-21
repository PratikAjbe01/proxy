import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { User, Mail, Lock, QrCode, Eye, EyeOff, UserPlus, Hash, Briefcase } from "lucide-react";
import { registerUser } from "../../services/authService";
import useAuthStore from "../../store/authStore";
import { getRoleRedirect } from "../../utils/helpers";
import toast from "react-hot-toast";

const ROLES = [
  { value: "student", label: "Student", gradient: "from-cyan-500 to-blue-500" },
  { value: "faculty", label: "Faculty", gradient: "from-purple-500 to-pink-500" },
];

const SignupPage = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    rollNumber: "",
    department: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error("Please fill in all required fields");
      return;
    }
    
    setLoading(true);
    try {
      const data = await registerUser(form);
      login(data.user, data.token);
      toast.success(`Account created! Welcome, ${data.user.name.split(" ")[0]}! 🎉`);
      navigate(getRoleRedirect(data.user.role), { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-white bg-gradient-to-br from-gray-900 via-blue-900 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,black_40%,transparent)]" />

      {/* Glows */}
      <div className="absolute top-1/3 left-1/3 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/3 right-1/3 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl mb-4 shadow-lg shadow-blue-500/30">
              <UserPlus className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-black text-white mb-1">Create Account</h1>
            <p className="text-gray-400 text-sm">Join the SmartAttend System</p>
          </div>

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-2 mb-6">
            {ROLES.map(({ value, label, gradient }) => (
              <button
                key={value}
                type="button"
                onClick={() => setForm({ ...form, role: value, rollNumber: "", department: "" })}
                className={`py-2 rounded-xl text-sm font-semibold transition-all duration-200 border ${
                  form.role === value
                    ? `bg-gradient-to-r ${gradient} text-white border-transparent shadow-lg`
                    : "bg-white/5 text-gray-400 border-white/10 hover:border-white/20 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={form.name}
                onChange={handleChange}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-cyan-500/50 focus:bg-white/8 transition-all text-sm"
              />
            </div>

            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="email"
                name="email"
                placeholder="Email address"
                value={form.email}
                onChange={handleChange}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-cyan-500/50 focus:bg-white/8 transition-all text-sm"
              />
            </div>

            {/* Dynamic Fields based on Role */}
            <AnimatePresence mode="popLayout">
              {form.role === "student" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="relative"
                >
                  <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    name="rollNumber"
                    placeholder="Roll Number"
                    value={form.rollNumber}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-cyan-500/50 focus:bg-white/8 transition-all text-sm"
                  />
                </motion.div>
              )}

              {form.role === "faculty" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="relative"
                >
                  <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    name="department"
                    placeholder="Department (e.g., Computer Science)"
                    value={form.department}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-purple-500/50 focus:bg-white/8 transition-all text-sm"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-11 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-cyan-500/50 focus:bg-white/8 transition-all text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={!loading ? { scale: 1.02, y: -1 } : {}}
              whileTap={!loading ? { scale: 0.98 } : {}}
              className={`w-full py-3 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed bg-gradient-to-r ${
                form.role === "student" ? "from-cyan-500 to-blue-500 shadow-blue-500/20 hover:shadow-blue-500/30" : "from-purple-500 to-pink-500 shadow-purple-500/20 hover:shadow-purple-500/30"
              }`}
            >
              {loading ? (
                <motion.div
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
              ) : (
                "Create Account"
              )}
            </motion.button>
          </form>

          {/* Toggle between Login/Signup */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-400">
              Already have an account?{" "}
              <Link to="/login" className="text-white font-medium hover:underline">
                Sign In
              </Link>
            </p>
          </div>

        </div>
      </motion.div>
    </div>
  );
};

export default SignupPage;