import { Inject, Logger } from '@nestjs/common';
import { OnGatewayConnection, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, WebSocket } from 'ws';
import { IncomingMessage } from 'node:http';
import { Hocuspocus } from '@hocuspocus/server';

const documentWsPath = 'document/collaborate';

@WebSocketGateway({ path: documentWsPath })
export class HocuspocusGateway implements OnGatewayConnection {
  private readonly logger = new Logger(HocuspocusGateway.name);

  @WebSocketServer()
  server: Server;

  constructor(
    @Inject('HOCUSPOCUS_SERVER')
    private readonly hocuspocus: Hocuspocus,
  ) {}

  handleConnection(connection: WebSocket, request: IncomingMessage) {
    this.logger.log(`New WebSocket connection from ${request.url}`);
    this.hocuspocus.handleConnection(connection, request);
  }
}
