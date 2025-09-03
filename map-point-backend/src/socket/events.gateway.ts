import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import * as jwt from 'jsonwebtoken';
import { UsersService } from 'src/users/users.service';

@WebSocketGateway({ cors: true })
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private readonly usersService: UsersService) { }

  handleConnection(client: Socket) {
    // JWT authentication (optional)
    const token =
      client.handshake.auth?.token ||
      client.handshake.headers['authorization']?.split(' ')[1];
    try {
      console.log(`New client connected: ${client.id}`, token);
      const payload = jwt.verify(token, process.env.JWT_SECRET_KEY!);

      client.data.user = payload;
      if (typeof payload === 'object' && payload !== null && 'email' in payload) {
        console.log(`Client connected: ${client.id}, user: ${(payload as any).email}`);
      } else {
        console.log(`Client connected: ${client.id}, user: unknown`);
      }
    } catch (e) {
      client.disconnect();
      console.log(`Client disconnected (invalid token): ${client.id}`, e);
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('msgToServer')
  handleMessage(@MessageBody() data: any, @ConnectedSocket() client: Socket): void {
    // Broadcast to all clients
    this.server.emit('msgToClient', data);
  }

  @SubscribeMessage('map:update')
  async handleMapUpdate(@MessageBody() data: any) {
    const { northEast, southWest } = data.bounds;

    console.log('Map bounds updated:', { ...data });
    const users = await this.usersService.findUsersInBounds(
      {
        southLat: southWest.lat,
        northLat: northEast.lat,
        westLng: southWest.lng,
        eastLng: northEast.lng
      }
    );

    console.log('Users in bounds:', users, users.length);

    this.server.emit('map:users', { users });
  }


  @SubscribeMessage('user:locationUpdate')
  async handleUserLocationUpdate(@MessageBody() data: any) {
    console.log('User location updated1111111:', data);
    const { id, lat, lng, role } = data;
    const { northEast, southWest } = data.bounds;

    await this.usersService.update(
      id,
      {
        lat, lng
      }
    );

    if (role === 'provider') {
      const user = await this.usersService.findById(id);
      console.log('Users in bounds:', user);
      this.server.emit('map:users', { users: [user] });
      return;
    }

    const users = await this.usersService.findUsersInBounds(
      {
        southLat: southWest.lat,
        northLat: northEast.lat,
        westLng: southWest.lng,
        eastLng: northEast.lng,
        clientId: id
      }
    );
    console.log('Users in bounds:', users);

    this.server.emit('map:users', { users });
  }
}
