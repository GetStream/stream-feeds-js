import {
  type CoordinatorSocket,
  CoordinatorSocketError,
  type CoordinatorSocketState,
  NetworkMonitor,
} from '@stream-io/ws';
import type { ConnectionChangedEvent } from './event-models';

/** How long a dropped connection may take to come back before it is reported offline. */
const OFFLINE_REPORT_DELAY_MS = 5000;

/** How long a socket that stopped dialing is left alone before it is told to dial again. */
const REDIAL_DELAY_MS = 30000;

/**
 * Reports the socket's connection as `connection.changed` events:
 * - `online: true` on every connection: each one has a new id, and the feeds watched on the
 *   previous one have to be watched again
 * - `online: false` when the device went offline, or when a dropped connection did not come back
 *   within 5 seconds
 *
 * @returns a function that stops reporting
 */
export const reportConnectionChanges = (
  socket: CoordinatorSocket,
  dispatch: (event: ConnectionChangedEvent) => void,
): (() => void) => {
  let reportedOnline = false;
  let offlineTimer: ReturnType<typeof setTimeout> | undefined;

  const clearOfflineTimer = () => {
    clearTimeout(offlineTimer);
    offlineTimer = undefined;
  };

  const reportOffline = () => {
    clearOfflineTimer();
    if (!reportedOnline) return;
    reportedOnline = false;
    dispatch({ type: 'connection.changed', online: false });
  };

  const unsubscribe = socket.state.subscribe(
    (state: CoordinatorSocketState, previous?: CoordinatorSocketState) => {
      if (state.kind === previous?.kind) return;

      if (state.kind === 'connected') {
        clearOfflineTimer();
        reportedOnline = true;
        dispatch({ type: 'connection.changed', online: true });
      } else if (state.kind === 'offline') {
        reportOffline();
      } else if (reportedOnline) {
        offlineTimer ??= setTimeout(reportOffline, OFFLINE_REPORT_DELAY_MS);
      }
    },
  );

  return () => {
    unsubscribe();
    clearOfflineTimer();
  };
};

/**
 * The network as the socket is told of it: what `deviceNetwork` says, in a monitor of its own that
 * `redialWhenStopped` can write to.
 */
export const createSocketNetwork = (deviceNetwork: NetworkMonitor) =>
  new NetworkMonitor({
    statusReporter: (report) => {
      const unsubscribe = deviceNetwork.subscribe((isOnline) =>
        report(isOnline ?? true),
      );
      if (deviceNetwork.isOnline !== undefined) report(deviceNetwork.isOnline);
      return unsubscribe;
    },
    foregroundReporter: deviceNetwork.onForeground,
  });

/**
 * Makes a socket that was connected dial again in the two states it doesn't leave by itself:
 * - `offline`: the network may be back without a report of it. Dials after 30 seconds, and when
 *   the app comes back to the foreground.
 * - refused: dials when the network or the app comes back. After refused tokens also every
 *   30 seconds, as the token provider may return a valid one by then.
 *
 * @returns a function that stops it
 */
export const redialWhenStopped = ({
  socket,
  deviceNetwork,
  socketNetwork,
  canRefreshToken,
}: {
  socket: CoordinatorSocket;
  deviceNetwork: NetworkMonitor;
  socketNetwork: NetworkMonitor;
  canRefreshToken: boolean;
}): (() => void) => {
  let wasConnected = false;
  let redialTimer: ReturnType<typeof setTimeout> | undefined;

  const redial = () => {
    const state = socket.state.getLatestValue();
    if (!wasConnected) return;

    if (state.kind === 'offline') {
      // Coming online is what ends this state. The dial that follows doesn't depend on the status,
      // so it can be set back at once, for a real report to be noticed.
      socketNetwork.setStatus(true);
      if (deviceNetwork.isOffline) socketNetwork.setStatus(false);
    } else if (state.kind === 'closed' && state.reason === 'refused') {
      // the socket logs why it fails, and its state says the rest
      socket.connect().catch(() => {});
    }
  };

  const unsubscribeFromState = socket.state.subscribe(
    (state: CoordinatorSocketState) => {
      clearTimeout(redialTimer);
      if (state.kind === 'connected') wasConnected = true;

      const isTokenRefused =
        state.kind === 'closed' && !!state.cause?.isTokenError;
      if (state.kind === 'offline' || (isTokenRefused && canRefreshToken)) {
        redialTimer = setTimeout(redial, REDIAL_DELAY_MS);
      }
    },
  );
  const unsubscribeFromStatus = deviceNetwork.subscribe((isOnline) => {
    if (isOnline) redial();
  });
  const unsubscribeFromForeground = deviceNetwork.onForeground(redial);

  return () => {
    unsubscribeFromState();
    unsubscribeFromStatus();
    unsubscribeFromForeground();
    clearTimeout(redialTimer);
  };
};

/**
 * The error `connectUser` rejects with when the socket can't connect. Connection failures keep
 * the JSON message integrators may parse, with the socket's error as the `cause`.
 */
export const toConnectionError = (error: unknown): unknown => {
  if (!(error instanceof CoordinatorSocketError)) return error;

  if (error.kind === 'token-provider') {
    return error.cause instanceof Error ? error.cause : error;
  }

  // a timeout says nothing by itself, what the last attempt failed with does
  const reason =
    error.kind === 'handshake-timeout' &&
    error.cause instanceof CoordinatorSocketError
      ? error.cause
      : error;
  const isRefused = reason.kind === 'refused';

  return new Error(
    JSON.stringify({
      code: (isRefused ? reason.code : reason.closeCode) ?? '',
      StatusCode: reason.statusCode ?? '',
      message: reason.message,
      isWSFailure: !isRefused,
    }),
    { cause: error },
  );
};
