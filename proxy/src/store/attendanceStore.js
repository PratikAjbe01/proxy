import { create } from "zustand";
import { persist } from "zustand/middleware";

const useAttendanceStore = create(
  persist(
    (set, get) => ({
      currentSession: null,
      qrToken: null,
      attendanceList: [],
      isSessionActive: false,

      startSession: (session) =>
        set({ 
          currentSession: session, 
          isSessionActive: true, 
          attendanceList: [] 
        }),

      endSession: () =>
        set({
          currentSession: null,
          qrToken: null,
          attendanceList: [],
          isSessionActive: false,
        }),

      setQrToken: (token) => set({ qrToken: token }),
      // Add this inside your useAttendanceStore (store/attendanceStore.js)
removeAttendanceRecord: (studentId) => 
  set((state) => ({
    attendanceList: state.attendanceList.filter(s => s.studentId !== studentId)
  })),

      addAttendanceRecord: (record) =>
        set((state) => {
         
          const exists = state.attendanceList.some(
            (r) => r.studentId === record.studentId
          );
          if (exists) return state;
          return { attendanceList: [record, ...state.attendanceList] };
        }),

      setAttendanceList: (list) => set({ attendanceList: list }),

      getSessionId: () => get().currentSession?.sessionId,
    }),
    {
      name: "attendance-storage", 
    }
  )
);

export default useAttendanceStore;