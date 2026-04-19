import { useState } from "react";
import { Outlet } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

// Aesthetic Background consistent with LoginPage
const Background = () => (
  <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#0A0C10]">
    {/* Tactical UI Scan-lines/Grid */}
    <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(0,212,255,0.02),rgba(0,255,0,0.01),rgba(0,212,255,0.02))] bg-[length:100%_4px,3px_100%]" />
    
    {/* Subtle Glows to break the darkness */}
    <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#00D4FF]/5 rounded-full blur-[120px]" />
    <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px]" />
    
    {/* Monospace System Tags (Deco) */}
    <div className="absolute bottom-10 left-10 opacity-20 font-mono text-[10px] text-[#64748B] rotate-90 origin-left tracking-[0.5em] uppercase">
      ProxyShield_v3.0_Secure_Session
    </div>
  </div>
);

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen font-sans selection:bg-[#00D4FF] selection:text-[#0A0C10] text-[#F1F5F9]">
      <Background />
      
      {/* Ensure Navbar and Sidebar styles match the terminal look */}
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 overflow-x-hidden min-h-[calc(100vh-4rem)] relative">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="page-font-boost p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto"
          >
            {/* Breadcrumb / System Status Header for Dashboard */}
            <div className="mb-8 flex items-center gap-4">
              <div className="h-[1px] flex-1 bg-[#2A2D35]" />
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#00D4FF] font-bold">
                Operator_Dashboard // Active_Sync
              </span>
              <div className="h-[1px] w-12 bg-[#2A2D35]" />
            </div>

            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;