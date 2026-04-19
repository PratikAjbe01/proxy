import { useRef, useCallback } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

export const useSocket = () => {
  const socketRef = useRef(null);

  const connect = useCallback(() => {
    if (socketRef.current?.connected) return socketRef.current;

    socketRef.current = io(SOCKET_URL, {
      withCredentials: true,
      transports: ["websocket"],
    });

    socketRef.current.on("connect", () => {
      console.log("✅ Socket connected:", socketRef.current.id);
    });

    socketRef.current.on("disconnect", () => {
      console.log("🔌 Socket disconnected");
    });

    return socketRef.current;
  }, []);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
  }, []);

  const joinSession = useCallback((sessionId) => {
    socketRef.current?.emit("join-session", sessionId);
  }, []);

  const startQRGeneration = useCallback((sessionId) => {
    socketRef.current?.emit("start-attendance", { sessionId });
  }, []);

const onQRUpdate = useCallback((cb) => {
    socketRef.current?.on("qr-refresh", cb); 
  }, []);

  const onAttendanceMarked = useCallback((cb) => {
    socketRef.current?.on("attendance-marked", cb);
  }, []);



  const off = useCallback((event) => {
    socketRef.current?.off(event);
  }, []);

  return {
    socketRef,
    connect,
    disconnect,
    joinSession,
    startQRGeneration,
    onQRUpdate,
    onAttendanceMarked,
    off,
  };
};