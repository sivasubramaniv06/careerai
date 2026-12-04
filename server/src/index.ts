import http from 'http';
import { Server } from 'socket.io';
import { createApp } from './app';
import { connectDB } from './config/db';
import { env } from './config/env';
import { GroupDiscussionRoom } from './models/GroupDiscussionRoom';

async function bootstrap() {
  await connectDB();
  console.log(`[CAREERAI] Connected to MongoDB: ${env.MONGODB_URI}`);

  const app = createApp();
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('gd:join', (roomId: string) => {
      socket.join(`gd:${roomId}`);
      socket.to(`gd:${roomId}`).emit('gd:peer_joined', { socketId: socket.id });
    });

    socket.on('gd:leave', (roomId: string) => {
      socket.leave(`gd:${roomId}`);
      socket.to(`gd:${roomId}`).emit('gd:peer_left', { socketId: socket.id });
    });

    socket.on('gd:hand_raise', (data: { roomId: string; userName: string; raised: boolean }) => {
      io.to(`gd:${data.roomId}`).emit('gd:hand_updated', data);
    });

    socket.on('gd:message', async (data: { roomId: string; speakerName: string; message: string }) => {
      try {
        await GroupDiscussionRoom.findByIdAndUpdate(data.roomId, {
          $push: {
            transcript: {
              speakerName: data.speakerName,
              isAI: false,
              message: data.message,
              timestamp: new Date(),
            },
          },
        });
        io.to(`gd:${data.roomId}`).emit('gd:new_message', {
          speakerName: data.speakerName,
          isAI: false,
          message: data.message,
          timestamp: new Date().toISOString(),
        });
      } catch {
        // Ignore socket persistence errors
      }
    });

    // WebRTC signaling for human GD audio/video rooms
    socket.on('webrtc:signal', (data: { roomId: string; targetSocketId?: string; signal: unknown }) => {
      if (data.targetSocketId) {
        io.to(data.targetSocketId).emit('webrtc:signal', { from: socket.id, signal: data.signal });
      } else {
        socket.to(`gd:${data.roomId}`).emit('webrtc:signal', { from: socket.id, signal: data.signal });
      }
    });
  });

  server.listen(env.PORT, () => {
    console.log(`[CAREERAI] Server listening on http://localhost:${env.PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('[CAREERAI] Fatal startup error:', err);
  process.exit(1);
});
