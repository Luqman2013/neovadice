const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const ADMIN_CODE = "neova2026";
const PORT = process.env.PORT || 3000;

// sessionId -> { id, socketId, connectedAt, lastSeen }
const online = new Map();

app.use(express.static(path.join(__dirname, "public")));

io.on("connection", (socket) => {
  let sessionId = null;

  socket.on("register", (data) => {
    sessionId = (data && data.sessionId) ? String(data.sessionId).slice(0, 32) : null;
    if (!sessionId) return;

    online.set(sessionId, {
      id: sessionId,
      socketId: socket.id,
      connectedAt: Date.now(),
      lastSeen: Date.now()
    });

    socket.join("public");
    broadcastOnline();
  });

  socket.on("heartbeat", () => {
    if (sessionId && online.has(sessionId)) {
      online.get(sessionId).lastSeen = Date.now();
    }
  });

  // admin only: request force join for a target session
  socket.on("admin:forceJoin", (payload) => {
    const { code, targetId, placeId, jobId } = payload || {};
    if (code !== ADMIN_CODE) {
      socket.emit("admin:error", "Invalid admin code");
      return;
    }
    if (!targetId || !placeId || !jobId) {
      socket.emit("admin:error", "Missing target / placeId / jobId");
      return;
    }

    const target = online.get(String(targetId));
    if (!target) {
      socket.emit("admin:error", "User not online");
      return;
    }

    io.to(target.socketId).emit("forceJoin", {
      placeId: String(placeId),
      jobId: String(jobId)
    });

    socket.emit("admin:ok", `Force join sent to ${targetId}`);
  });

  socket.on("admin:list", (payload) => {
    if (!payload || payload.code !== ADMIN_CODE) {
      socket.emit("admin:error", "Invalid admin code");
      return;
    }
    socket.emit("admin:online", getOnlineList());
  });

  socket.on("disconnect", () => {
    if (sessionId && online.has(sessionId)) {
      // only remove if this socket still owns the entry
      if (online.get(sessionId).socketId === socket.id) {
        online.delete(sessionId);
        broadcastOnline();
      }
    }
  });
});

function getOnlineList() {
  const now = Date.now();
  const list = [];
  for (const [id, info] of online) {
    // drop stale > 60s without heartbeat
    if (now - info.lastSeen > 60000) {
      online.delete(id);
      continue;
    }
    list.push({
      id: info.id,
      connectedAt: info.connectedAt,
      lastSeen: info.lastSeen
    });
  }
  return list.sort((a, b) => b.connectedAt - a.connectedAt);
}

function broadcastOnline() {
  io.emit("online", getOnlineList());
}

// cleanup stale every 20s
setInterval(() => {
  const before = online.size;
  getOnlineList();
  if (online.size !== before) broadcastOnline();
}, 20000);

server.listen(PORT, () => {
  console.log(`NeovaDice running → http://localhost:${PORT}`);
  console.log(`Admin code: ${ADMIN_CODE}`);
});
