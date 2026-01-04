const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Port configuration
const PORT = process.env.PORT || 4000;

/**
 * Generic Socket Logic
 * The server acts as a relay for any data object.
 * No specific schema is enforced.
 */
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    /**
     * Room joining logic for match-specific separation
     * @param {string} matchId - The unique ID for the match room
     */
    socket.on('join-match', (matchId) => {
        socket.join(matchId);
        console.log(`User ${socket.id} joined match room: ${matchId}`);
    });

    /**
     * Generic scoring update
     * @param {Object} payload - Object containing { matchId, data }
     * where 'data' can be any structure.
     */
    socket.on('update-score', (payload) => {
        const { matchId, data } = payload;
        if (matchId) {
            // Broadcast to everyone in the room including sender (or use socket.to(matchId).emit for others)
            io.to(matchId).emit('score-received', data);
            console.log(`Score updated for match ${matchId}:`, data);
        } else {
            // Global broadcast if no matchId provided
            io.emit('score-received', data);
            console.log('Global score updated:', data);
        }
    });

    /**
     * Ping/Pong tester for latency and connection health
     */
    socket.on('ping-server', (data) => {
        const timestamp = Date.now();
        socket.emit('pong-client', {
            sentAt: data?.timestamp,
            receivedAt: timestamp,
            message: 'pong'
        });
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

app.get('/health', (req, res) => {
    res.status(200).send({ status: 'Socket Server is Running', port: PORT });
});

server.listen(PORT, () => {
    console.log(`Generic Socket Server running on http://localhost:${PORT}`);
});
