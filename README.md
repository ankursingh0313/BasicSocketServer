# Generic Scoring Socket Server

A highly flexible, data-agnostic socket server built with Node.js and Socket.io. This server is designed to act as a real-time relay for scoring data without being dependent on any specific data structure.

## Features

- **Data Agnostic**: Send any JavaScript object, and it will be broadcasted as-is.
- **Room Support**: Separate scoring streams by `matchId` to avoid cross-contamination between different matches.
- **CORS Enabled**: Pre-configured to work with web and mobile clients.
- **Easy Integration**: Simple event-based API.

## Installation

1. Clone or copy the server files.
2. Install dependencies:
   ```bash
   npm install
   ```

## Running the Server

Start the server using:
```bash
node server.js
```
The server will start on port `4000` by default (or the port specified in the `PORT` environment variable).

## API Documentation (Socket Events)

### Client to Server (Emit)

#### 1. `join-match`
Join a specific match room to receive updates only for that match.
- **Payload**: `matchId` (String)
- **Example**:
  ```javascript
  socket.emit('join-match', 'match_123');
  ```

#### 2. `update-score`
Broadcast scoring data to a match room.
- **Payload**: `{ matchId: String, data: Object }`
- **Example**:
  ```javascript
  const scoringData = {
    runs: 120,
    wickets: 3,
    overs: 15.2,
    batsmen: [{ name: "Player A", score: 45 }]
  };
  socket.emit('update-score', { matchId: 'match_123', data: scoringData });
  ```

#### 3. `ping-server` (Connectivity Test)
Test the connection latency.
- **Payload**: `{ timestamp: Number }`
- **Example**:
  ```javascript
  socket.emit('ping-server', { timestamp: Date.now() });
  ```

### Server to Client (On)

#### 1. `score-received`
Listen for score updates in the room you have joined.
- **Payload**: `data` (Object)
- **Example**:
  ```javascript
  socket.on('score-received', (data) => {
    console.log('New Score Update:', data);
    // Update your UI with the generic data object
  });
  ```

#### 2. `pong-client`
Response to a ping request.
- **Payload**: `{ sentAt: Number, receivedAt: Number, message: "pong" }`

## Health Check
You can verify if the server is running by visiting:
`http://localhost:4000/health`

## Why Generic?
This implementation follows a "Relay Pattern". Instead of the server knowing about "runs", "wickets", or "overs", it simply receives a "data object" and pushes it to all connected clients in a specific room. This ensures that even if your scoring data structure changes, you never have to modify the socket server code.
