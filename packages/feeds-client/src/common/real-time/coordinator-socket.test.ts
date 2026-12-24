import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { InternalAxiosRequestConfig } from 'axios';
import { FeedsClient } from '../../feeds-client';
import { sleep } from '../utils';
import type { FeedsEvent } from '../../types';
import { FakeWebSocket, generateFeedResponse } from '../../test-utils';

const base64Url = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString('base64url');

const tokenFor = (userId: string, claims: object = {}) =>
  [
    base64Url({ alg: 'HS256', typ: 'JWT' }),
    base64Url({ user_id: userId, ...claims }),
    'signature',
  ].join('.');

/** Lets the promises and timers that are due run. */
const flush = () => vi.advanceTimersByTimeAsync(0);

/** Advances time until the client opens another WebSocket. */
const nextSocket = async () => {
  const count = FakeWebSocket.instances.length;
  await flush();
  for (let i = 0; i < 100 && FakeWebSocket.instances.length === count; i++) {
    await vi.advanceTimersByTimeAsync(100);
  }
  expect(FakeWebSocket.instances.length).toBe(count + 1);
  return FakeWebSocket.latest;
};

const goOffline = (client: FeedsClient) => client.network.setStatus(false);
const goOnline = (client: FeedsClient) => client.network.setStatus(true);

describe('FeedsClient WebSocket connection', () => {
  const user = { id: 'jane', name: 'Jane', custom: { color: 'red' } };
  let client: FeedsClient;
  let events: Array<FeedsEvent & { received_at?: Date }>;
  let requests: InternalAxiosRequestConfig[];
  let respond: (config: InternalAxiosRequestConfig) => {
    status: number;
    data: unknown;
  };
  let provider: ReturnType<typeof vi.fn<() => Promise<string>>>;

  const connectionChanges = () =>
    events.flatMap((e) => (e.type === 'connection.changed' ? [e.online] : []));

  const createClient = (
    options?: ConstructorParameters<typeof FeedsClient>[1],
  ) => {
    const newClient = new FeedsClient('api-key', options);
    newClient['apiClient']['axiosInstance'].defaults.adapter = async (
      config,
    ) => {
      requests.push(config);
      const { status, data } = respond(config);
      const response = { status, data, statusText: '', headers: {}, config };
      if (status >= 400) {
        throw Object.assign(new Error('failed'), {
          request: {},
          response,
        });
      }
      return response;
    };
    newClient.on('all', (event) => {
      events.push(event as FeedsEvent);
    });
    return newClient;
  };

  const connect = async (connectionId = 'conn-1') => {
    const connected = client.connectUser(user, provider);
    const socket = await nextSocket();
    socket.accept(connectionId);
    await connected;
    return socket;
  };

  const watchRequest = () =>
    client.queryUsers({ payload: { filter_conditions: {}, presence: true } });

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('WebSocket', FakeWebSocket);
    FakeWebSocket.instances = [];
    events = [];
    requests = [];
    respond = () => ({ status: 200, data: { users: [] } });
    let variant = 0;
    provider = vi.fn(async () => tokenFor('jane', { variant: variant++ }));
    client = createClient();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('connectUser', () => {
    it('authenticates with the first frame and sets the connected user', async () => {
      const socket = await connect();

      const url = new URL(socket.url);
      expect(url.origin + url.pathname).toBe(
        'wss://feeds.stream-io-api.com/api/v2/connect',
      );
      expect(Object.fromEntries(url.searchParams)).toEqual({
        api_key: 'api-key',
        'stream-auth-type': 'jwt',
        'X-Stream-Client': client['apiClient'].generateStreamClientHeader(),
      });
      expect(socket.sent[0]).toEqual({
        token: tokenFor('jane', { variant: 0 }),
        user_details: user,
        products: ['feeds'],
      });
      expect(client.state.getLatestValue()).toEqual({
        connected_user: { id: 'jane' },
        is_anonymous: false,
        is_ws_connection_healthy: true,
      });
    });

    it('does not leak custom headers into the WebSocket URL', async () => {
      client = createClient({ custom_headers: { 'x-stream-ext': 'my-value' } });
      const socket = await connect();

      expect(socket.url).not.toContain('x-stream-ext');
    });

    it('leaves it to the coordinator to check who the token is for', async () => {
      const connected = client.connectUser(user, 'not-a-jwt');
      (await nextSocket()).accept('conn-1');

      await expect(connected).resolves.toBeUndefined();
    });

    it('rejects when the coordinator refuses the client, and can be retried', async () => {
      const connected = client.connectUser(user, provider);
      const rejection = connected.catch((e) => e);
      (await nextSocket()).refuse(5, 401);

      const error = await rejection;
      expect(JSON.parse(error.message)).toEqual({
        code: 5,
        StatusCode: 401,
        message: expect.stringContaining('refused 5'),
        isWSFailure: false,
      });
      expect(client.state.getLatestValue().connected_user).toBeUndefined();

      await connect('conn-2');
      expect(client.state.getLatestValue().is_ws_connection_healthy).toBe(true);
    });

    it('retries a failed connection, and rejects after 15 seconds without one', async () => {
      const rejection = client.connectUser(user, provider).catch((e) => e);
      (await nextSocket()).drop();
      (await nextSocket()).drop();
      await vi.advanceTimersByTimeAsync(15000);

      const error = await rejection;
      expect(JSON.parse(error.message)).toMatchObject({ isWSFailure: true });

      const count = FakeWebSocket.instances.length;
      await vi.advanceTimersByTimeAsync(20000);
      expect(FakeWebSocket.instances.length).toBe(count);
    });

    it('rejects after three failures of the token provider, as requests do', async () => {
      provider.mockRejectedValue(new Error('no token'));
      const message =
        'Stream error: tried to get token 3 times, but it failed with Error: no token. Check your token provider';

      const connected = expect(
        client.connectUser(user, provider),
      ).rejects.toThrow(message);
      const requested = expect(client.getApp()).rejects.toThrow(message);
      await vi.advanceTimersByTimeAsync(3000);

      await connected;
      await requested;
      expect(provider).toHaveBeenCalledTimes(3);
      expect(FakeWebSocket.instances).toHaveLength(0);
    });

    it('opens no WebSocket for anonymous users', async () => {
      await client.connectAnonymous();
      await vi.advanceTimersByTimeAsync(1000);

      expect(FakeWebSocket.instances).toHaveLength(0);
      await expect(watchRequest()).rejects.toThrow(
        'No connection id was provided',
      );
    });

    it('connects guests with the token they are given', async () => {
      const token = tokenFor('guest-jane');
      respond = () => ({
        status: 200,
        data: { user: { id: 'guest-jane' }, access_token: token },
      });

      const connected = client.connectGuest({ user: { id: 'jane' } });
      const socket = await nextSocket();
      socket.accept('conn-1', { id: 'guest-jane' });
      await connected;

      expect(socket.sent[0]).toMatchObject({
        token,
        user_details: { id: 'guest-jane' },
      });
      expect(client.state.getLatestValue().connected_user?.id).toBe(
        'guest-jane',
      );
    });
  });

  describe('disconnectUser', () => {
    it('closes the connection for good and reports nothing', async () => {
      const socket = await connect();
      events = [];
      await client.disconnectUser();
      await vi.advanceTimersByTimeAsync(60000);

      expect(socket.readyState).toBe(3);
      expect(FakeWebSocket.instances).toHaveLength(1);
      expect(events).toEqual([]);
      expect(client.state.getLatestValue()).toEqual({
        connected_user: undefined,
        is_anonymous: false,
        is_ws_connection_healthy: false,
      });
    });

    it('ends a connectUser in progress without touching the next user', async () => {
      const first = client.connectUser(user, provider);
      const firstSocket = await nextSocket();
      const disconnected = client.disconnectUser();
      const second = client.connectUser({ id: 'john' }, tokenFor('john'));
      const secondSocket = await nextSocket();
      secondSocket.accept('conn-2', { id: 'john' });

      await disconnected;
      await second;
      await expect(first).resolves.toBeUndefined();
      expect(firstSocket.readyState).toBe(3);
      expect(client.state.getLatestValue().connected_user?.id).toBe('john');

      await watchRequest();
      expect(requests.at(-1)?.params.connection_id).toBe('conn-2');
    });

    it('ends a connectUser that is still loading the token', async () => {
      provider.mockImplementation(async () => {
        await sleep(3000);
        return tokenFor('jane');
      });
      const connected = client.connectUser(user, provider);
      const requested = expect(watchRequest()).rejects.toThrow(
        'Failed to get WebSocket connection id',
      );
      await vi.advanceTimersByTimeAsync(1000);
      await client.disconnectUser();
      await vi.advanceTimersByTimeAsync(20000);

      await expect(connected).resolves.toBeUndefined();
      await requested;
      expect(FakeWebSocket.instances).toHaveLength(0);
      expect(client.state.getLatestValue().connected_user).toBeUndefined();
    });

    it('stops dialing after a refusal', async () => {
      const socket = await connect();
      provider.mockResolvedValue(tokenFor('jane'));
      socket.refuse(40);
      for (let i = 0; i < 3; i++) {
        if (client['socket']?.state.getLatestValue().kind === 'closed') break;
        (await nextSocket()).refuse(40);
      }
      await client.disconnectUser();
      const count = FakeWebSocket.instances.length;
      client.network.notifyForeground();
      await vi.advanceTimersByTimeAsync(60000);

      expect(FakeWebSocket.instances).toHaveLength(count);
    });
  });

  describe('events', () => {
    it('dispatches decoded events with the time they arrived', async () => {
      const socket = await connect();
      socket.receive({
        type: 'health.check',
        connection_id: 'conn-1',
        created_at: 1700000000000000000,
      });

      const event = events.at(-1) as { created_at?: Date; received_at?: Date };
      expect(event).toMatchObject({ type: 'health.check' });
      expect(event.created_at).toBeInstanceOf(Date);
      expect(event.received_at).toEqual(new Date());
    });

    it('dispatches connection.changed before connection.ok', async () => {
      await connect();

      expect(events.map((e) => e.type)).toEqual([
        'connection.changed',
        'connection.ok',
      ]);
    });
  });

  describe('connection.changed', () => {
    it('reports a drop only when the connection is not back in 5 seconds', async () => {
      (await connect()).drop();
      await vi.advanceTimersByTimeAsync(4900);
      expect(connectionChanges()).toEqual([true]);

      await vi.advanceTimersByTimeAsync(200);
      expect(connectionChanges()).toEqual([true, false]);
      expect(client.state.getLatestValue().is_ws_connection_healthy).toBe(
        false,
      );
    });

    it('reports every new connection', async () => {
      (await connect()).drop();
      (await nextSocket()).accept('conn-2');
      await vi.advanceTimersByTimeAsync(6000);

      expect(connectionChanges()).toEqual([true, true]);
      expect(client.state.getLatestValue().is_ws_connection_healthy).toBe(true);
    });

    it('reconnects when nothing is heard for 35 seconds', async () => {
      const socket = await connect();
      socket.answersHealthChecks = false;
      await vi.advanceTimersByTimeAsync(34900);
      expect(socket.sent[1]).toEqual([
        { type: 'health.check', client_id: expect.stringContaining('jane') },
      ]);
      expect(socket.readyState).toBe(1);

      await vi.advanceTimersByTimeAsync(200);
      expect(socket.readyState).toBe(3);
      (await nextSocket()).accept('conn-2');
      expect(connectionChanges()).toEqual([true, true]);
    });

    it('reports offline as soon as the network is gone, and reconnects once it is back', async () => {
      const socket = await connect();
      socket.answersHealthChecks = false;
      goOffline(client);
      await vi.advanceTimersByTimeAsync(2100);
      expect(connectionChanges()).toEqual([true, false]);

      await vi.advanceTimersByTimeAsync(20000);
      expect(FakeWebSocket.instances).toHaveLength(1);

      goOnline(client);
      await vi.advanceTimersByTimeAsync(20);
      expect(FakeWebSocket.instances).toHaveLength(2);
      FakeWebSocket.latest.accept('conn-2');
      expect(connectionChanges()).toEqual([true, false, true]);
    });

    const goOfflineForReal = async () => {
      const socket = await connect();
      socket.answersHealthChecks = false;
      goOffline(client);
      await vi.advanceTimersByTimeAsync(2100);
      expect(connectionChanges()).toEqual([true, false]);
    };

    it('reconnects without a report that the network is back', async () => {
      await goOfflineForReal();
      await vi.advanceTimersByTimeAsync(30000);
      expect(FakeWebSocket.instances).toHaveLength(2);
      FakeWebSocket.latest.drop();
      (await nextSocket()).accept('conn-2');

      expect(connectionChanges()).toEqual([true, false, true]);
      // only the socket was told otherwise
      expect(client.network.isOnline).toBe(false);
    });

    it('notices the network coming back while dialing without a report', async () => {
      await goOfflineForReal();
      await vi.advanceTimersByTimeAsync(30000);
      for (let i = 0; i < 6; i++) {
        FakeWebSocket.latest.drop();
        await nextSocket();
      }
      FakeWebSocket.latest.drop();
      const count = FakeWebSocket.instances.length;

      goOnline(client);
      await vi.advanceTimersByTimeAsync(20);
      expect(FakeWebSocket.instances).toHaveLength(count + 1);
    });

    it('reconnects when the app comes back to the foreground, whatever the network says', async () => {
      await goOfflineForReal();
      client.network.notifyForeground();
      await vi.advanceTimersByTimeAsync(20);

      expect(FakeWebSocket.instances).toHaveLength(2);
    });

    it('keeps a connection that still answers when the network is reported gone', async () => {
      await connect();
      goOffline(client);
      await vi.advanceTimersByTimeAsync(60000);

      expect(FakeWebSocket.instances).toHaveLength(1);
      expect(connectionChanges()).toEqual([true]);
    });

    it('connects even if the network is wrongly reported offline', async () => {
      goOffline(client);
      await connect();

      expect(connectionChanges()).toEqual([true]);
    });
  });

  describe('refused after having been connected', () => {
    const refuseUser = async () => {
      (await connect()).drop();
      (await nextSocket()).refuse(5, 403);
    };

    it('stops dialing', async () => {
      await refuseUser();
      await vi.advanceTimersByTimeAsync(600000);

      expect(FakeWebSocket.instances).toHaveLength(2);
      expect(client.state.getLatestValue().is_ws_connection_healthy).toBe(
        false,
      );
    });

    it('dials once when the app comes back to the foreground', async () => {
      await refuseUser();
      client.network.notifyForeground();
      (await nextSocket()).refuse(5, 403);
      await vi.advanceTimersByTimeAsync(60000);
      expect(FakeWebSocket.instances).toHaveLength(3);
    });

    it('dials when the network comes back', async () => {
      await refuseUser();
      goOffline(client);
      goOnline(client);
      (await nextSocket()).accept('conn-2');

      expect(client.state.getLatestValue().is_ws_connection_healthy).toBe(true);
      await watchRequest();
      expect(requests.at(-1)?.params.connection_id).toBe('conn-2');
    });
  });

  describe('token', () => {
    it('may take longer to load than a dial', async () => {
      provider.mockImplementation(async () => {
        await sleep(20000);
        return tokenFor('jane');
      });
      const connected = client.connectUser(user, provider);
      const requested = client.getApp();
      const watched = watchRequest();
      await vi.advanceTimersByTimeAsync(19900);
      expect(FakeWebSocket.instances).toHaveLength(0);
      (await nextSocket()).accept('conn-1');

      await Promise.all([connected, requested, watched]);
      expect(provider).toHaveBeenCalledTimes(1);
    });

    it('may take longer to refresh than a dial', async () => {
      const socket = await connect();
      const refreshed = tokenFor('jane', { refreshed: true });
      provider.mockImplementation(async () => {
        await sleep(12000);
        return refreshed;
      });
      socket.refuse(40);
      await vi.advanceTimersByTimeAsync(11000);
      expect(FakeWebSocket.instances).toHaveLength(1);
      const next = await nextSocket();
      next.accept('conn-2');

      expect(next.sent[0].token).toBe(refreshed);
      expect(provider).toHaveBeenCalledTimes(2);
    });

    it('is asked for again after it was refused several times', async () => {
      const socket = await connect();
      provider.mockResolvedValue(tokenFor('jane', { expired: true }));
      socket.refuse(40);
      let refusals = 1;
      while (client['socket']?.state.getLatestValue().kind !== 'closed') {
        (await nextSocket()).refuse(40);
        refusals++;
      }
      expect(refusals).toBe(3);
      await vi.advanceTimersByTimeAsync(29000);
      expect(FakeWebSocket.instances).toHaveLength(3);

      const valid = tokenFor('jane', { valid: true });
      provider.mockResolvedValue(valid);
      // starts with the token that was refused last
      (await nextSocket()).refuse(40);
      const next = await nextSocket();
      next.accept('conn-2');
      expect(next.sent[0].token).toBe(valid);
      expect(client.state.getLatestValue().is_ws_connection_healthy).toBe(true);
    });

    it('is refreshed when the coordinator refuses it', async () => {
      const connected = client.connectUser(user, provider);
      (await nextSocket()).refuse(40);
      const socket = await nextSocket();
      socket.accept('conn-1');
      await connected;

      expect(provider).toHaveBeenCalledTimes(2);
      expect(socket.sent[0].token).toBe(tokenFor('jane', { variant: 1 }));
    });

    it('is refreshed when it expires on a live connection', async () => {
      (await connect()).refuse(40);
      const refused = await nextSocket();
      refused.refuse(40);
      const socket = await nextSocket();
      socket.accept('conn-2');

      expect(socket.sent[0].token).not.toBe(refused.sent[0].token);
      expect(connectionChanges()).toEqual([true, true]);
    });

    it('is not retried when it is static', async () => {
      const rejection = client
        .connectUser(user, tokenFor('jane'))
        .catch((e) => e);
      (await nextSocket()).refuse(40);

      expect(JSON.parse((await rejection).message)).toMatchObject({ code: 40 });
      await vi.advanceTimersByTimeAsync(20000);
      expect(FakeWebSocket.instances).toHaveLength(1);
    });

    it('is loaded once for the WebSocket and the requests', async () => {
      const connected = client.connectUser(user, provider);
      const requested = client.getApp();
      (await nextSocket()).accept('conn-1');
      await Promise.all([connected, requested]);

      expect(provider).toHaveBeenCalledTimes(1);
    });

    it('is refreshed once for concurrent requests, and used for the next connection', async () => {
      const socket = await connect();
      const expired = tokenFor('jane', { variant: 0 });
      respond = (config) =>
        config.headers.Authorization === expired
          ? { status: 401, data: { code: 40, message: 'expired' } }
          : { status: 200, data: {} };

      await Promise.all([client.getApp(), client.getApp()]);
      expect(provider).toHaveBeenCalledTimes(2);

      socket.drop();
      const next = await nextSocket();
      next.accept('conn-2');
      expect(next.sent[0].token).toBe(tokenFor('jane', { variant: 1 }));
      expect(provider).toHaveBeenCalledTimes(2);
    });
  });

  describe('connection id', () => {
    it('is waited for while connecting', async () => {
      const connected = client.connectUser(user, provider);
      const requested = watchRequest();
      const socket = await nextSocket();
      expect(requests).toHaveLength(0);
      socket.accept('conn-1');
      await Promise.all([connected, requested]);

      expect(requests[0].params.connection_id).toBe('conn-1');
    });

    it('is waited for while reconnecting', async () => {
      (await connect()).drop();
      const requested = watchRequest();
      (await nextSocket()).accept('conn-2');
      await requested;

      expect(requests[0].params.connection_id).toBe('conn-2');
    });

    it('is given up on after 15 seconds', async () => {
      (await connect()).drop();
      const requested = expect(watchRequest()).rejects.toThrow(
        'Failed to get WebSocket connection id',
      );
      await vi.advanceTimersByTimeAsync(15000);

      await requested;
      expect(requests).toHaveLength(0);
    });

    it('is given up on when connecting fails', async () => {
      const connected = client.connectUser(user, provider).catch(() => {});
      const requested = expect(watchRequest()).rejects.toThrow(
        'Failed to get WebSocket connection id',
      );
      (await nextSocket()).refuse(5);

      await connected;
      await requested;
    });
  });

  describe('watched feeds', () => {
    const watchedFeed = async () => {
      respond = () => ({
        status: 200,
        data: {
          activities: [],
          aggregated_activities: [],
          members: [],
          feed: generateFeedResponse({ group_id: 'user', id: 'jane' }),
        },
      });
      const feed = client.feed('user', 'jane');
      await feed.getOrCreate({ watch: true });
      requests = [];
      return feed;
    };

    it('are watched again on a new connection', async () => {
      const socket = await connect();
      const feed = await watchedFeed();
      socket.drop();
      await vi.advanceTimersByTimeAsync(5000);
      expect(feed.currentState.watch).toBe(false);

      // the attempts made meanwhile failed
      FakeWebSocket.latest.drop();
      (await nextSocket()).accept('conn-2');
      await flush();

      expect(requests).toHaveLength(1);
      expect(requests[0].params.connection_id).toBe('conn-2');
      expect(feed.currentState.watch).toBe(true);
    });

    it('are not watched again when stopped while reconnecting', async () => {
      const socket = await connect();
      const feed = await watchedFeed();
      socket.drop();
      await feed.stopWatching();
      // where the watch was
      expect(requests).toHaveLength(1);
      expect(requests[0].method).toBe('delete');
      expect(requests[0].params.connection_id).toBe('conn-1');

      (await nextSocket()).accept('conn-2');
      await flush();
      expect(requests).toHaveLength(1);
      expect(feed.currentState.watch).toBe(false);
    });

    it('stay watched when stopped and watched again while reconnecting', async () => {
      const socket = await connect();
      const feed = await watchedFeed();
      socket.drop();
      await Promise.all([
        feed.stopWatching(),
        (async () => {
          const watched = feed.getOrCreate({ watch: true });
          (await nextSocket()).accept('conn-2');
          await watched;
        })(),
      ]);
      await flush();

      expect(
        requests
          .filter((r) => r.params.connection_id === 'conn-2')
          .map((r) => r.method),
      ).not.toContain('delete');
      expect(feed.currentState.watch).toBe(true);
      expect(feed.currentState.last_get_or_create_request_config?.watch).toBe(
        true,
      );
    });

    it('are stopped on the next connection when the watch waits for it', async () => {
      const socket = await connect();
      const feed = await watchedFeed();
      await feed.stopWatching();
      requests = [];
      socket.drop();
      const watched = feed.getOrCreate({ watch: true });
      const stopped = feed.stopWatching();
      (await nextSocket()).accept('conn-2');
      await Promise.all([watched, stopped]);

      expect(requests.map((r) => [r.method, r.params.connection_id])).toEqual([
        ['post', 'conn-2'],
        ['delete', 'conn-2'],
      ]);
    });
  });
});
