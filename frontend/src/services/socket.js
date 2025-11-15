import { io } from "socket.io-client";

class SocketService {
  constructor() {
    this.socket = null;
  }

  connect() {
    this.socket = io(
      import.meta.env.VITE_SERVER_URL || "http://localhost:5000",
      {
        transports: ["websocket"],
      }
    );

    this.socket.on("connect", () => {
      console.log("Connected to server");
    });

    this.socket.on("disconnect", () => {
      console.log("Disconnected from server");
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinBrand(brandId) {
    if (this.socket) {
      this.socket.emit("join-brand", brandId);
    }
  }

  leaveBrand(brandId) {
    if (this.socket) {
      this.socket.emit("leave-brand", brandId);
    }
  }

  onNewMention(callback) {
    if (this.socket) {
      this.socket.on("new-mention", callback);
    }
  }

  onNewAlert(callback) {
    if (this.socket) {
      this.socket.on("new-alert", callback);
    }
  }

  off(event) {
    if (this.socket) {
      this.socket.off(event);
    }
  }
}

export default new SocketService();
