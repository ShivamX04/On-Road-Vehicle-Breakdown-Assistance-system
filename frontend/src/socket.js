import { io } from "socket.io-client";

const socket = io(process.env.REACT_APP_API_URL, {
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
});

socket.on("connect", () => {
    console.log("Socket Connected:", socket.id);
});

socket.on("connect_error", (error) => {
    console.error("Socket Connection Error:", error.message);
});

socket.on("disconnect", (reason) => {
    console.log("Socket Disconnected:", reason);
});

export default socket;