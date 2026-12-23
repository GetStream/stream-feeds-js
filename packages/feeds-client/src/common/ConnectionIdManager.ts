import type { CoordinatorSocket } from '@stream-io/ws';

/** How long a request waits for a connection id. */
const CONNECTION_ID_TIMEOUT_MS = 15000;

/**
 * Gives requests the id of the live WebSocket connection.
 */
export class ConnectionIdManager {
  private socket?: Pick<CoordinatorSocket, 'connectionId'>;
  private connecting?: Promise<unknown>;
  private _lastConnectionId?: string;

  /** The last id given to a request. Its connection may be gone. */
  get lastConnectionId() {
    return this._lastConnectionId;
  }

  /**
   * Sets the socket to read the id from.
   *
   * @param connecting - settles with the first attempt to connect, which may start later
   */
  setSocket = (
    socket: Pick<CoordinatorSocket, 'connectionId'>,
    connecting: Promise<unknown>,
  ) => {
    this.reset();
    this.socket = socket;
    this.connecting = connecting;
  };

  /** Forgets the socket, when there is no connected user. */
  reset = () => {
    this.socket = undefined;
    this.connecting = undefined;
    this._lastConnectionId = undefined;
  };

  /**
   * Returns the connection id, waiting for one while the socket is connecting or reconnecting.
   */
  getConnectionId = async (): Promise<string> => {
    const { socket, connecting } = this;
    if (!socket) {
      throw new Error(
        `No connection id was provided when trying to query with presence/watch. You should call "connectUser" to get a WebSocket connection id`,
      );
    }

    try {
      await connecting;
      const connectionId = await socket.connectionId(CONNECTION_ID_TIMEOUT_MS);
      if (this.socket === socket) this._lastConnectionId = connectionId;
      return connectionId;
    } catch (error) {
      throw new Error(
        `Stream error: Failed to get WebSocket connection id because WebSocket connection failed`,
        { cause: error },
      );
    }
  };
}
