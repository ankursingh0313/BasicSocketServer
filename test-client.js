const { io } = require("socket.io-client");

const socket = io("http://localhost:4000");

socket.on("connect", () => {
    console.log("Connected to server with ID:", socket.id);

    // 1. Join a match
    const matchId = "test-match-999";
    socket.emit("join-match", matchId);

    // 2. Listen for updates
    socket.on("score-received", (data) => {
        console.log("RECEIVED GENERIC DATA:", JSON.stringify(data, null, 2));
    });

    // 3. Simulate sending generic data after 2 seconds
    setTimeout(() => {
        console.log("Sending generic scoring data...");
        const genericData = {
            matchInfo: { teamA: "Lions", teamB: "Tigers" },
            liveScore: { total: 150, wickets: 2, ballByBall: [1, 4, 0, "W"] },
            metadata: { timestamp: new Date(), version: "2.0" }
        };
        socket.emit("update-score", { matchId, data: genericData });
    }, 2000);

    // 4. Ping test
    setTimeout(() => {
        console.log("Sending ping to server...");
        socket.emit("ping-server", { timestamp: Date.now() });
    }, 4000);

    socket.on("pong-client", (data) => {
        const rtt = Date.now() - data.sentAt;
        console.log(`PONG RECEIVED! Round-trip time: ${rtt}ms`, data);
    });
});

socket.on("disconnect", () => {
    console.log("Disconnected from server");
});
