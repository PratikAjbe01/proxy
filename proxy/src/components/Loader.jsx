import { motion } from "framer-motion";

const Loader = ({ fullScreen = false, size = "md", text = "" }) => {
  const sizes = { sm: "w-6 h-6", md: "w-10 h-10", lg: "w-16 h-16" };

  const spinner = (
    <div className="flex flex-col items-center gap-4">
      <div className={`${sizes[size]} relative`}>
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-green-400 border-r-emerald-400"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
        <div className="absolute inset-1 rounded-full bg-gradient-to-br from-green-500/10 to-emerald-500/10" />
      </div>
      {text && <p className="text-gray-400 text-sm">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-slate-900 flex items-center justify-center">
        {spinner}
      </div>
    );
  }
  return spinner;
};

export default Loader;