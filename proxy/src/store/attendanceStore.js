import { create } from "zustand";

const useAttendanceStore = create((set, get) => ({
  currentSession: null,
  qrToken: null,
  attendanceList: [],
  isSessionActive: false,

  startSession: (session) =>
    set({ currentSession: session, isSessionActive: true, attendanceList: [] }),

  endSession: () =>
    set({
      currentSession: null,
      qrToken: null,
      attendanceList: [],
      isSessionActive: false,
    }),

  setQrToken: (token) => set({ qrToken: token }),

  addAttendanceRecord: (record) =>
    set((state) => {
      // Prevent duplicates
      const exists = state.attendanceList.some(
        (r) => r.rollNumber === record.rollNumber
      );
      if (exists) return state;
      return { attendanceList: [record, ...state.attendanceList] };
    }),

  setAttendanceList: (list) => set({ attendanceList: list }),

  getSessionId: () => get().currentSession?.sessionId,
}));

export default useAttendanceStore;