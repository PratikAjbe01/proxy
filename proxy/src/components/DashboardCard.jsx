import { motion } from "framer-motion";

const DashboardCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  gradient = "from-green-500 to-emerald-500",
  delay = 0,
  onClick,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    whileHover={{ y: -6, transition: { duration: 0.2 } }}
    onClick={onClick}
    className={`relative bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10
      p-6 overflow-hidden hover:border-white/20 transition-colors duration-200
      ${onClick ? "cursor-pointer" : ""}`}
  >
    {/* Background glow */}
    <div className={`absolute -top-8 -right-8 w-32 h-32 bg-gradient-to-br ${gradient} opacity-10 rounded-full blur-2xl`} />

    <div className="relative z-10 flex items-start justify-between">
      <div>
        <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
        <p className="text-3xl font-bold text-white">{value}</p>
        {subtitle && <p className="text-gray-500 text-xs mt-1">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`w-12 h-12 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center flex-shrink-0`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      )}
    </div>
  </motion.div>
);

export default DashboardCard;