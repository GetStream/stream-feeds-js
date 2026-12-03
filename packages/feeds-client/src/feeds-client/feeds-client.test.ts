import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FeedsClient } from './feeds-client';
import {
  generateActivityResponse,
  generateFeedMemberResponse,
  generateFeedResponse,
  generateFollowResponse,
  generateOwnUser,
  generateUserResponse,
} from '../test-utils';
import { FeedOwnCapability } from '..';
import { StreamApiError } from '../common/types';
import { handleFollowCreated } from '../feed';

describe('Feeds client tests', () => {
  let client: FeedsClient;

  beforeEach(() => {
    client = new FeedsClient('mock-api-key');
  });

  it(`should find feeds to update for user events`, async () => {
    const feedA = client.feed('user', 'feedA');
    const feedB = client.feed('user', 'feedB');
    const feedC = client.feed('user', 'feedC');
    const activity1 = generateActivityResponse({ id: 'activity1' });

    feedA.state.partialNext({ activities: [activity1] });
    feedB.state.partialNext({ activities: [] });
    feedC.state.partialNext({
      // @ts-expect-error - we're not passing all the required fields
      pinned_activities: [{ activity: activity1 }],
    });

    const feeds = client['findAllActiveFeedsByActivityId'](activity1.id);
    expect(feeds).toHaveLength(2);
    expect(feeds).toContain(feedA);
    expect(feeds).toContain(feedC);
    expect(feeds).not.toContain(feedB);
  });

  describe('client.feed', () => {
    it('should initialize feed state with the given data if feed does not exist', async () => {
      const data = generateFeedResponse({ feed: 'timeline:feed' });
      client['getOrCreateActiveFeed']({
        group: 'timeline',
        id: 'feed',
        data,
        fieldsToUpdate: [],
      });

      expect(
        client['activeFeeds']['timeline:feed']?.currentState,
      ).toMatchObject(data);
    });

    it('should update feed state if data is newer than the current state', async () => {
      const data = generateFeedResponse({
        feed: 'timeline:feed',
        follower_count: 5,
      });
      client['getOrCreateActiveFeed']({
        group: 'timeline',
        id: 'feed',
        data,
        fieldsToUpdate: [],
      });

      expect(
        client['activeFeeds']['timeline:feed']?.currentState,
      ).toMatchObject(data);

      const newData = { ...data };
      newData.updated_at = new Date(data.updated_at.getTime() + 1000);
      newData.follower_count = 10;
      client['getOrCreateActiveFeed']({
        group: 'timeline',
        id: 'feed',
        data: newData,
        fieldsToUpdate: [],
      });

      expect(
        client['activeFeeds']['timeline:feed']?.currentState,
      ).toMatchObject(newData);
      expect(
        client['activeFeeds']['timeline:feed']?.currentState.follower_count,
      ).toBe(10);
    });

    it(`should not update feed state if data is older than the current state`, async () => {
      const data = generateFeedResponse({
        feed: 'timeline:feed',
        follower_count: 5,
      });
      client['getOrCreateActiveFeed']({
        group: 'timeline',
        id: 'feed',
        data,
        fieldsToUpdate: [],
      });

      expect(
        client['activeFeeds']['timeline:feed']?.currentState,
      ).toMatchObject(data);

      const oldData = { ...data };
      oldData.updated_at = new Date(data.updated_at.getTime() - 1000);
      oldData.follower_count = 3;
      client['getOrCreateActiveFeed']({
        group: 'timeline',
        id: 'feed',
        data: oldData,
        fieldsToUpdate: [],
      });

      expect(
        client['activeFeeds']['timeline:feed']?.currentState,
      ).toMatchObject(data);
      expect(
        client['activeFeeds']['timeline:feed']?.currentState.follower_count,
      ).toBe(5);
    });

    it(`should not update own_ fields if fieldsToUpdate is empty array`, async () => {
      const ownFollows = [
        generateFollowResponse({
          source_feed: generateFeedResponse({ feed: 'timeline:feed' }),
          target_feed: generateFeedResponse({ feed: 'user:123' }),
        }),
      ];
      const ownFollowings = [
        generateFollowResponse({
          source_feed: generateFeedResponse({ feed: 'user:123' }),
          target_feed: generateFeedResponse({ feed: 'user:456' }),
        }),
      ];
      const ownMembership = generateFeedMemberResponse();
      const ownCapabilities = [FeedOwnCapability.ADD_ACTIVITY];
      const data = generateFeedResponse({
        feed: 'user:123',
        follower_count: 5,
        own_follows: ownFollows,
        own_followings: ownFollowings,
        own_membership: ownMembership,
        own_capabilities: ownCapabilities,
      });
      client['getOrCreateActiveFeed']({
        group: 'user',
        id: '123',
        data,
        fieldsToUpdate: [
          'own_capabilities',
          'own_follows',
          'own_membership',
          'own_followings',
        ],
      });

      const dataFromWebSocket = { ...data };
      delete dataFromWebSocket.own_follows;
      delete dataFromWebSocket.own_followings;
      delete dataFromWebSocket.own_membership;
      delete dataFromWebSocket.own_capabilities;
      client['getOrCreateActiveFeed']({
        group: 'user',
        id: '123',
        data: dataFromWebSocket,
        fieldsToUpdate: [],
      });

      expect(client['activeFeeds']['user:123']?.currentState).toMatchObject(
        data,
      );
      expect(
        client['activeFeeds']['user:123']?.currentState.own_follows,
      ).toEqual(ownFollows);
      expect(
        client['activeFeeds']['user:123']?.currentState.own_followings,
      ).toEqual(ownFollowings);
      expect(
        client['activeFeeds']['user:123']?.currentState.own_membership,
      ).toEqual(ownMembership);
      expect(
        client['activeFeeds']['user:123']?.currentState.own_capabilities,
      ).toEqual(ownCapabilities);
    });
  });

  it(`should only update _own fields which are changed`, async () => {
    const ownFollows = [
      generateFollowResponse({
        source_feed: generateFeedResponse({ feed: 'timeline:feed' }),
        target_feed: generateFeedResponse({ feed: 'user:123' }),
      }),
    ];
    const ownFollowings = [
      generateFollowResponse({
        source_feed: generateFeedResponse({ feed: 'user:123' }),
        target_feed: generateFeedResponse({ feed: 'user:456' }),
      }),
    ];
    const ownMembership = generateFeedMemberResponse();
    const ownCapabilities = [FeedOwnCapability.ADD_ACTIVITY];
    const data = generateFeedResponse({
      feed: 'user:123',
      follower_count: 5,
      own_follows: ownFollows,
      own_followings: ownFollowings,
      own_membership: ownMembership,
      own_capabilities: ownCapabilities,
    });
    client['getOrCreateActiveFeed']({
      group: 'user',
      id: '123',
      data,
      fieldsToUpdate: [
        'own_capabilities',
        'own_follows',
        'own_membership',
        'own_followings',
      ],
    });

    const spy = vi.fn();
    const feed = client['activeFeeds']['user:123'];
    feed.state.subscribe(spy);
    spy.mockClear();

    const newData = { ...data };
    data.own_follows = [...ownFollows];
    client['getOrCreateActiveFeed']({
      group: 'user',
      id: '123',
      data: newData,
      fieldsToUpdate: [
        'own_capabilities',
        'own_follows',
        'own_membership',
        'own_followings',
      ],
    });

    expect(spy).toHaveBeenCalledTimes(0);

    const newOwnFollows = [
      ...ownFollows,
      generateFollowResponse({
        source_feed: generateFeedResponse({ feed: 'timeline:feed' }),
        target_feed: generateFeedResponse({ feed: 'user:456' }),
      }),
    ];
    newData.own_follows = newOwnFollows;

    client['getOrCreateActiveFeed']({
      group: 'user',
      id: '123',
      data: newData,
      fieldsToUpdate: [
        'own_capabilities',
        'own_follows',
        'own_membership',
        'own_followings',
      ],
    });

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.lastCall?.[0]).toMatchObject({
      own_follows: newOwnFollows,
    });

    spy.mockClear();
    newData.own_membership = { ...newData.own_membership! };
    client['getOrCreateActiveFeed']({
      group: 'user',
      id: '123',
      data: newData,
      fieldsToUpdate: [
        'own_capabilities',
        'own_follows',
        'own_membership',
        'own_followings',
      ],
    });

    expect(spy).toHaveBeenCalledTimes(0);

    newData.own_membership!.updated_at = new Date(
      newData.own_membership!.updated_at.getTime() + 1000,
    );
    client['getOrCreateActiveFeed']({
      group: 'user',
      id: '123',
      data: newData,
      fieldsToUpdate: [
        'own_capabilities',
        'own_follows',
        'own_membership',
        'own_followings',
      ],
    });

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.lastCall?.[0]).toMatchObject({
      own_membership: newData.own_membership,
    });

    spy.mockClear();
    newData.own_capabilities = [...ownCapabilities];
    client['getOrCreateActiveFeed']({
      group: 'user',
      id: '123',
      data: newData,
      fieldsToUpdate: [
        'own_capabilities',
        'own_follows',
        'own_membership',
        'own_followings',
      ],
    });

    expect(spy).toHaveBeenCalledTimes(0);

    newData.own_capabilities = [
      FeedOwnCapability.ADD_ACTIVITY,
      FeedOwnCapability.DELETE_OWN_ACTIVITY,
    ];
    client['getOrCreateActiveFeed']({
      group: 'user',
      id: '123',
      data: newData,
      fieldsToUpdate: [
        'own_capabilities',
        'own_follows',
        'own_membership',
        'own_followings',
      ],
    });

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.lastCall?.[0]).toMatchObject({
      own_capabilities: newData.own_capabilities,
    });

    spy.mockClear();
    newData.own_followings = [...ownFollowings];
    client['getOrCreateActiveFeed']({
      group: 'user',
      id: '123',
      data: newData,
      fieldsToUpdate: [
        'own_capabilities',
        'own_follows',
        'own_membership',
        'own_followings',
      ],
    });

    expect(spy).toHaveBeenCalledTimes(0);

    const newOwnFollowings = [
      ...ownFollowings,
      generateFollowResponse({
        source_feed: generateFeedResponse({ feed: 'user:123' }),
        target_feed: generateFeedResponse({ feed: 'user:789' }),
      }),
    ];
    newData.own_followings = newOwnFollowings;
    client['getOrCreateActiveFeed']({
      group: 'user',
      id: '123',
      data: newData,
      fieldsToUpdate: [
        'own_capabilities',
        'own_follows',
        'own_membership',
        'own_followings',
      ],
    });

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.lastCall?.[0]).toMatchObject({
      own_followings: newOwnFollowings,
    });
  });

  it(`should throttle calls to ownBatch endpoint`, async () => {
    vi.useFakeTimers();
    vi.spyOn(client, 'ownBatch').mockResolvedValue({ data: {} } as any);
    const throttleTime = 100;
    client['setGetBatchOwnFieldsThrottlingInterval'](throttleTime);

    client['throttledGetBatchOwnFields'](
      [`feed:1`, `feed:2`, `feed:3`],
      () => {},
    );
    expect(client['ownBatch']).toHaveBeenCalledTimes(1);

    client['throttledGetBatchOwnFields'](
      [`feed:4`, `feed:5`, `feed:6`],
      () => {},
    );
    expect(client['ownBatch']).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(throttleTime / 2);
    expect(client['ownBatch']).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(throttleTime / 2);
    expect(client['ownBatch']).toHaveBeenCalledTimes(2);

    vi.useRealTimers();
  });

  describe('fieldsToUpdate logic', () => {
    it('should only update fields in fieldsToUpdate array', async () => {
      const ownFollows = [
        generateFollowResponse({
          source_feed: generateFeedResponse({ feed: 'timeline:feed' }),
          target_feed: generateFeedResponse({ feed: 'user:123' }),
        }),
      ];
      const ownCapabilities = [FeedOwnCapability.ADD_ACTIVITY];
      const data = generateFeedResponse({
        feed: 'user:123',
        own_follows: ownFollows,
        own_capabilities: ownCapabilities,
      });
      client['getOrCreateActiveFeed']({
        group: 'user',
        id: '123',
        data,
        fieldsToUpdate: ['own_capabilities', 'own_follows'],
      });

      const spy = vi.fn();
      const feed = client['activeFeeds']['user:123'];
      feed.state.subscribe(spy);
      spy.mockClear();

      const newData = { ...data };
      newData.own_capabilities = [
        FeedOwnCapability.ADD_ACTIVITY,
        FeedOwnCapability.DELETE_OWN_ACTIVITY,
      ];
      newData.own_follows = [
        ...ownFollows,
        generateFollowResponse({
          source_feed: generateFeedResponse({ feed: 'timeline:feed' }),
          target_feed: generateFeedResponse({ feed: 'user:456' }),
        }),
      ];

      client['getOrCreateActiveFeed']({
        group: 'user',
        id: '123',
        data: newData,
        fieldsToUpdate: ['own_capabilities', 'own_follows'],
      });

      expect(spy).toHaveBeenCalledTimes(1);
      const updatedState = spy.mock.lastCall?.[0];
      expect(updatedState).toHaveProperty('own_capabilities');
      expect(updatedState).toHaveProperty('own_follows');
      expect(updatedState).not.toHaveProperty('own_membership');
      expect(updatedState).not.toHaveProperty('own_followings');
    });

    it('should not update own_followings when not in fieldsToUpdate array even if changed', async () => {
      const ownFollowings = [
        generateFollowResponse({
          source_feed: generateFeedResponse({ feed: 'user:123' }),
          target_feed: generateFeedResponse({ feed: 'user:456' }),
        }),
      ];
      const data = generateFeedResponse({
        feed: 'user:123',
        own_followings: ownFollowings,
      });
      client['getOrCreateActiveFeed']({
        group: 'user',
        id: '123',
        data,
        fieldsToUpdate: ['own_capabilities', 'own_follows', 'own_membership'],
      });

      const spy = vi.fn();
      const feed = client['activeFeeds']['user:123'];
      feed.state.subscribe(spy);
      spy.mockClear();

      const newData = { ...data };
      newData.own_followings = [
        ...ownFollowings,
        generateFollowResponse({
          source_feed: generateFeedResponse({ feed: 'user:123' }),
          target_feed: generateFeedResponse({ feed: 'user:789' }),
        }),
      ];

      client['getOrCreateActiveFeed']({
        group: 'user',
        id: '123',
        data: newData,
        fieldsToUpdate: ['own_capabilities', 'own_follows', 'own_membership'],
      });

      expect(spy).toHaveBeenCalledTimes(0);
      expect(feed.currentState.own_followings).toEqual(ownFollowings);
    });

    it('should update own_followings when in fieldsToUpdate array and changed', async () => {
      const ownFollowings = [
        generateFollowResponse({
          source_feed: generateFeedResponse({ feed: 'user:123' }),
          target_feed: generateFeedResponse({ feed: 'user:456' }),
        }),
      ];
      const data = generateFeedResponse({
        feed: 'user:123',
        own_followings: ownFollowings,
      });
      client['getOrCreateActiveFeed']({
        group: 'user',
        id: '123',
        data,
        fieldsToUpdate: ['own_followings'],
      });

      const spy = vi.fn();
      const feed = client['activeFeeds']['user:123'];
      feed.state.subscribe(spy);
      spy.mockClear();

      const newOwnFollowings = [
        ...ownFollowings,
        generateFollowResponse({
          source_feed: generateFeedResponse({ feed: 'user:123' }),
          target_feed: generateFeedResponse({ feed: 'user:789' }),
        }),
      ];
      const newData = { ...data };
      newData.own_followings = newOwnFollowings;

      client['getOrCreateActiveFeed']({
        group: 'user',
        id: '123',
        data: newData,
        fieldsToUpdate: ['own_followings'],
      });

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy.mock.lastCall?.[0]).toMatchObject({
        own_followings: newOwnFollowings,
      });
    });

    it('should not update any fields when fieldsToUpdate is empty array', async () => {
      const ownFollows = [
        generateFollowResponse({
          source_feed: generateFeedResponse({ feed: 'timeline:feed' }),
          target_feed: generateFeedResponse({ feed: 'user:123' }),
        }),
      ];
      const ownCapabilities = [FeedOwnCapability.ADD_ACTIVITY];
      const data = generateFeedResponse({
        feed: 'user:123',
        own_follows: ownFollows,
        own_capabilities: ownCapabilities,
      });
      client['getOrCreateActiveFeed']({
        group: 'user',
        id: '123',
        data,
        fieldsToUpdate: ['own_capabilities', 'own_follows'],
      });

      const spy = vi.fn();
      const feed = client['activeFeeds']['user:123'];
      feed.state.subscribe(spy);
      spy.mockClear();

      const newData = { ...data };
      newData.own_capabilities = [
        FeedOwnCapability.ADD_ACTIVITY,
        FeedOwnCapability.DELETE_OWN_ACTIVITY,
      ];
      newData.own_follows = [
        ...ownFollows,
        generateFollowResponse({
          source_feed: generateFeedResponse({ feed: 'timeline:feed' }),
          target_feed: generateFeedResponse({ feed: 'user:456' }),
        }),
      ];

      client['getOrCreateActiveFeed']({
        group: 'user',
        id: '123',
        data: newData,
        fieldsToUpdate: [],
      });

      expect(spy).toHaveBeenCalledTimes(0);
    });

    it('should only update fields if they actually changed (equality checks still apply)', async () => {
      const ownFollows = [
        generateFollowResponse({
          source_feed: generateFeedResponse({ feed: 'timeline:feed' }),
          target_feed: generateFeedResponse({ feed: 'user:123' }),
        }),
      ];
      const data = generateFeedResponse({
        feed: 'user:123',
        own_follows: ownFollows,
      });
      client['getOrCreateActiveFeed']({
        group: 'user',
        id: '123',
        data,
        fieldsToUpdate: ['own_follows'],
      });

      const spy = vi.fn();
      const feed = client['activeFeeds']['user:123'];
      feed.state.subscribe(spy);
      spy.mockClear();

      const newData = { ...data };
      newData.own_follows = [...ownFollows]; // Same content, different array reference

      client['getOrCreateActiveFeed']({
        group: 'user',
        id: '123',
        data: newData,
        fieldsToUpdate: ['own_follows'],
      });

      expect(spy).toHaveBeenCalledTimes(0);
    });

    it('should update own fields when feed is already watching and fieldsToUpdate is non-empty', async () => {
      const ownFollows = [
        generateFollowResponse({
          source_feed: generateFeedResponse({ feed: 'timeline:feed' }),
          target_feed: generateFeedResponse({ feed: 'user:123' }),
        }),
      ];
      const data = generateFeedResponse({
        feed: 'user:123',
        own_follows: ownFollows,
        own_capabilities: [FeedOwnCapability.ADD_ACTIVITY],
      });
      client['getOrCreateActiveFeed']({
        group: 'user',
        id: '123',
        data,
        watch: true,
        fieldsToUpdate: [],
      });

      const newFollow = generateFollowResponse({
        source_feed: generateFeedResponse({ feed: 'timeline:feed' }),
        target_feed: generateFeedResponse({ feed: 'user:456' }),
      });
      const newData = { ...data };
      newData.own_follows = [...ownFollows, newFollow];

      client['getOrCreateActiveFeed']({
        group: 'user',
        id: '123',
        data: newData,
        watch: true,
        fieldsToUpdate: ['own_follows'],
      });

      expect(
        client['activeFeeds']['user:123']?.currentState.own_follows,
      ).toEqual(newData.own_follows);
    });
  });

  describe('ownBatch retry', () => {
    let retryClient: FeedsClient;
    let superOwnBatchSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      vi.useFakeTimers();
      retryClient = new FeedsClient('mock-api-key');
      // Access the parent class method through prototype chain
      superOwnBatchSpy = vi.spyOn(
        Object.getPrototypeOf(Object.getPrototypeOf(retryClient)),
        'ownBatch',
      );
    });

    afterEach(() => {
      vi.useRealTimers();
      superOwnBatchSpy.mockRestore();
    });

    it('should retry ownBatch on failure and succeed', async () => {
      const mockResponse = {
        data: { 'user:123': { own_capabilities: ['add_activity'] } },
      };
      superOwnBatchSpy
        .mockRejectedValueOnce(new Error('Network error'))
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValue(mockResponse);

      retryClient.feed('user', '123');
      const resultPromise = retryClient.ownBatch({ feeds: ['user:123'] });

      await vi.runAllTimersAsync();
      const result = await resultPromise;

      expect(superOwnBatchSpy).toHaveBeenCalledTimes(3);
      expect(result).toEqual(mockResponse);
    });

    it('should update feed state after successful retry', async () => {
      const mockResponse = {
        data: {
          'user:123': {
            own_capabilities: ['add_activity'],
            own_follows: [],
          },
        },
      };
      superOwnBatchSpy
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValue(mockResponse);

      const feed = retryClient.feed('user', '123');
      const resultPromise = retryClient.ownBatch({ feeds: ['user:123'] });

      await vi.runAllTimersAsync();
      await resultPromise;

      expect(feed.currentState.own_capabilities).toEqual(['add_activity']);
    });

    it('should throw after max retries exceeded', async () => {
      superOwnBatchSpy.mockRejectedValue(new Error('Persistent error'));

      retryClient.feed('user', '123');
      const resultPromise = retryClient.ownBatch({ feeds: ['user:123'] });

      // Set up expectation before running timers to avoid unhandled rejection
      const expectPromise =
        expect(resultPromise).rejects.toThrow('Persistent error');
      await vi.runAllTimersAsync();
      await expectPromise;

      expect(superOwnBatchSpy).toHaveBeenCalledTimes(4); // initial + 3 retries
    });

    it('should not retry on 4xx client errors', async () => {
      const clientError = new StreamApiError(
        'Bad Request',
        { response_code: 400 },
        4,
      );
      superOwnBatchSpy.mockRejectedValue(clientError);

      retryClient.feed('user', '123');
      const resultPromise = retryClient.ownBatch({ feeds: ['user:123'] });

      // Set up expectation before running timers to avoid unhandled rejection
      const expectPromise =
        expect(resultPromise).rejects.toThrow('Bad Request');
      await vi.runAllTimersAsync();
      await expectPromise;

      expect(superOwnBatchSpy).toHaveBeenCalledTimes(1); // No retries for client errors
    });

    it('should retry on 5xx server errors', async () => {
      const serverError = new StreamApiError(
        'Internal Server Error',
        { response_code: 500 },
        16,
      );
      const mockResponse = {
        data: { 'user:123': { own_capabilities: ['add_activity'] } },
      };
      superOwnBatchSpy
        .mockRejectedValueOnce(serverError)
        .mockRejectedValueOnce(serverError)
        .mockResolvedValue(mockResponse);

      retryClient.feed('user', '123');
      const resultPromise = retryClient.ownBatch({ feeds: ['user:123'] });

      await vi.runAllTimersAsync();
      const result = await resultPromise;

      expect(superOwnBatchSpy).toHaveBeenCalledTimes(3);
      expect(result).toEqual(mockResponse);
    });
  });

  describe('follow with enrich_own_fields and checkIfOwnFieldsChanged', () => {
    it('updates own_capabilities when HTTP resolves after WS event (WS has no own_* fields)', async () => {
      const connectedUserId = 'me-user-id';
      client.state.partialNext({
        connected_user: generateOwnUser({ id: connectedUserId }),
      });

      const initialData = generateFeedResponse({
        feed: 'timeline:me',
        id: 'me',
        group_id: 'timeline',
        own_capabilities: [],
      });
      client['getOrCreateActiveFeed']({
        group: 'timeline',
        id: 'me',
        data: initialData,
        fieldsToUpdate: [],
      });
      const feed = client['activeFeeds']['timeline:me'];
      feed.state.partialNext({ following: [], watch: true });
      expect(feed.currentState.own_capabilities).toEqual([]);

      let resolveFollow: (value: any) => void;
      const followPromise = new Promise<any>((resolve) => {
        resolveFollow = resolve;
      });
      const superFollowSpy = vi.spyOn(
        Object.getPrototypeOf(Object.getPrototypeOf(client)),
        'follow',
      );
      superFollowSpy.mockImplementation(() => followPromise);

      const followRequestPromise = client.follow({
        source: 'timeline:me',
        target: 'user:other',
        enrich_own_fields: true,
      });

      const wsFollow = generateFollowResponse({
        source_feed: generateFeedResponse({
          feed: 'timeline:me',
          id: 'me',
          group_id: 'timeline',
          own_capabilities: [],
          created_by: generateUserResponse({ id: connectedUserId }),
        }),
        target_feed: generateFeedResponse({
          feed: 'user:other',
          id: 'other',
          group_id: 'user',
        }),
        status: 'accepted',
      });
      handleFollowCreated.call(feed, { follow: wsFollow }, true, false);

      expect(feed.currentState.following).toHaveLength(1);
      expect(feed.currentState.own_capabilities).toEqual([]);

      const httpFollowResponse = generateFollowResponse({
        source_feed: generateFeedResponse({
          feed: 'timeline:me',
          id: 'me',
          group_id: 'timeline',
          own_capabilities: [FeedOwnCapability.ADD_ACTIVITY],
          created_by: generateUserResponse({ id: connectedUserId }),
        }),
        target_feed: generateFeedResponse({
          feed: 'user:other',
          id: 'other',
          group_id: 'user',
          own_capabilities: [FeedOwnCapability.ADD_ACTIVITY],
        }),
        status: 'accepted',
      });
      resolveFollow!({
        follow: httpFollowResponse,
        metadata: {},
      });

      await followRequestPromise;

      expect(feed.currentState.own_capabilities).toEqual([
        FeedOwnCapability.ADD_ACTIVITY,
      ]);
      superFollowSpy.mockRestore();
    });
  });

  it('unfollow forwards delete_notification_activity to the API', async () => {
    const superUnfollowSpy = vi
      .spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'unfollow')
      .mockResolvedValue({ follow: generateFollowResponse(), duration: '1ms' });

    await client.unfollow({
      source: 'timeline:me',
      target: 'user:other',
      delete_notification_activity: true,
    });

    expect(superUnfollowSpy).toHaveBeenCalledWith(
      expect.objectContaining({ delete_notification_activity: true }),
    );
    superUnfollowSpy.mockRestore();
  });
});

describe('reconnect reconciliation', () => {
  let client: FeedsClient;

  // FeedsClient extends the generated FeedsApi; stubbing the grandparent
  // prototype intercepts the actual network calls.
  const feedsApiPrototype = () =>
    Object.getPrototypeOf(Object.getPrototypeOf(client));

  const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

  const reconnect = async () => {
    client['eventDispatcher'].dispatch({
      type: 'connection.changed',
      online: false,
    });
    client['eventDispatcher'].dispatch({
      type: 'connection.changed',
      online: true,
    });
    await flush();
  };

  beforeEach(() => {
    client = new FeedsClient('mock-api-key');

    vi.spyOn(
      client['connectionIdManager'],
      'getConnectionId',
    ).mockResolvedValue('connection-id');
    vi.spyOn(feedsApiPrototype(), 'getOrCreateFeed').mockResolvedValue({
      activities: [],
      aggregated_activities: [],
      members: [],
      next: undefined,
      prev: undefined,
      duration: '10ms',
      feed: generateFeedResponse({ id: 'main', group_id: 'user' }),
    });
    vi.spyOn(feedsApiPrototype(), 'stopWatchingFeed').mockResolvedValue({
      duration: '10ms',
    });
    vi.spyOn(feedsApiPrototype(), '_queryFeeds').mockResolvedValue({
      feeds: [generateFeedResponse({ id: 'main', group_id: 'user' })],
      next: undefined,
      prev: undefined,
      duration: '10ms',
    });

    // recoverOnReconnect deliberately skips the very first healthy event
    client['healthyConnectionChangedEventCount'] = 1;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('refetches a feed that is still being watched', async () => {
    const feed = client.feed('user', 'main');
    await feed.getOrCreate({ watch: true });

    const getOrCreateSpy = vi.spyOn(feed, 'getOrCreate');

    await reconnect();

    expect(getOrCreateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ watch: true }),
    );
  });

  it('does not refetch a feed after stopWatching', async () => {
    const feed = client.feed('user', 'main');
    await feed.getOrCreate({ watch: true });
    await feed.stopWatching();

    expect(feed.currentState.watch).toBe(false);

    const getOrCreateSpy = vi.spyOn(feed, 'getOrCreate');

    await reconnect();

    expect(getOrCreateSpy).not.toHaveBeenCalled();
  });

  it('refetches again once the feed is re-watched after stopWatching', async () => {
    const feed = client.feed('user', 'main');
    await feed.getOrCreate({ watch: true });
    await feed.stopWatching();
    await feed.getOrCreate({ watch: true });

    const getOrCreateSpy = vi.spyOn(feed, 'getOrCreate');

    await reconnect();

    expect(getOrCreateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ watch: true }),
    );
  });

  it('refetches again when queryFeeds re-watches a stop-watched feed', async () => {
    const feed = client.feed('user', 'main');
    await feed.getOrCreate({ watch: true });
    await feed.stopWatching();

    await client.queryFeeds({ filter: { feed: 'user:main' }, watch: true });

    // state.watch and the replay gate must not disagree
    expect(feed.currentState.watch).toBe(true);
    expect(feed.currentState.last_get_or_create_request_config?.watch).toBe(
      true,
    );

    const getOrCreateSpy = vi.spyOn(feed, 'getOrCreate');

    await reconnect();

    expect(getOrCreateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ watch: true }),
    );
  });

  it('only stops refetching the feed that was stop-watched', async () => {
    const stopped = client.feed('user', 'stopped');
    const watched = client.feed('user', 'watched');
    await stopped.getOrCreate({ watch: true });
    await watched.getOrCreate({ watch: true });
    await stopped.stopWatching();

    const stoppedSpy = vi.spyOn(stopped, 'getOrCreate');
    const watchedSpy = vi.spyOn(watched, 'getOrCreate');

    await reconnect();

    expect(stoppedSpy).not.toHaveBeenCalled();
    expect(watchedSpy).toHaveBeenCalledWith(
      expect.objectContaining({ watch: true }),
    );
  });
});
