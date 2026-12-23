const CONNECTING = 0;
const OPEN = 1;
const CLOSED = 3;

/** A WebSocket the test plays the coordinator for. */
export class FakeWebSocket {
  static instances: FakeWebSocket[] = [];

  onopen: ((event: unknown) => void) | null = null;
  onclose: ((event: unknown) => void) | null = null;
  onerror: ((event: unknown) => void) | null = null;
  onmessage: ((event: unknown) => void) | null = null;

  readyState = CONNECTING;
  /** The frames the client sent. The first one is the auth frame. */
  sent: any[] = [];
  /** Whether health checks are answered, as a reachable coordinator does. */
  answersHealthChecks = true;

  constructor(readonly url: string) {
    FakeWebSocket.instances.push(this);
  }

  static get latest() {
    return FakeWebSocket.instances[FakeWebSocket.instances.length - 1];
  }

  send = (data: string) => {
    const frame = JSON.parse(data);
    this.sent.push(frame);
    if (Array.isArray(frame) && this.answersHealthChecks) {
      queueMicrotask(() => this.receive({ type: 'health.check' }));
    }
  };

  close = (code = 1005, reason = '') => {
    if (this.readyState === CLOSED) return;
    this.readyState = CLOSED;
    this.onclose?.({ code, reason });
  };

  /** Opens the socket, which makes the client send the auth frame. */
  open = () => {
    if (this.readyState !== CONNECTING) return;
    this.readyState = OPEN;
    this.onopen?.({});
  };

  /** Accepts the client. */
  accept = (connectionId: string, me: object = { id: 'jane' }) => {
    this.open();
    this.receive({ type: 'connection.ok', connection_id: connectionId, me });
  };

  /** Refuses the client, or ends a live connection, with an error frame. */
  refuse = (code: number, statusCode = 401) => {
    this.open();
    this.receive({
      type: 'connection.error',
      error: { code, StatusCode: statusCode, message: `refused ${code}` },
    });
    this.close(1000);
  };

  receive = (event: object) => {
    this.onmessage?.({ data: JSON.stringify(event) });
  };

  /** The connection drops with no close frame. */
  drop = () => {
    this.close(1006);
  };
}
