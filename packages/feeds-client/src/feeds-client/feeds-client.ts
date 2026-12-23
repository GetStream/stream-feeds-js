import { FeedsApi } from '../gen/feeds/FeedsApi';
import type {
  AcceptFeedMemberInviteResponse,
  ActivityFeedbackRequest,
  ActivityFeedbackResponse,
  ActivityResponse,
  AddActivityRequest,
  AddActivityResponse,
  AddBookmarkRequest,
  AddBookmarkResponse,
  AddCommentReactionRequest,
  AddCommentReactionResponse,
  AddCommentRequest,
  AddCommentResponse,
  AddReactionRequest,
  CastPollVoteRequest,
  CreateGuestResponse,
  DeleteActivityReactionResponse,
  DeleteActivityResponse,
  DeleteBookmarkResponse,
  DeleteCommentReactionResponse,
  DeleteCommentResponse,
  DeleteFeedResponse,
  FeedResponse,
  FileUploadRequest,
  FollowBatchRequest,
  FollowRequest,
  FollowResponse,
  GetFollowSuggestionsResponse,
  GetOrCreateFeedRequest,
  ImageSize,
  ImageUploadRequest,
  OwnBatchRequest,
  PinActivityResponse,
  PollResponse,
  PollVoteResponse,
  PollVotesResponse,
  QueryFeedsRequest,
  QueryPollVotesRequest,
  RejectFeedMemberInviteResponse,
  UnfollowBatchRequest,
  UnpinActivityResponse,
  UpdateActivityPartialResponse,
  UpdateActivityRequest,
  UpdateActivityResponse,
  UpdateBookmarkRequest,
  UpdateBookmarkResponse,
  UpdateCommentRequest,
  UpdateCommentResponse,
  UpdateFeedMembersResponse,
  UpdateFeedResponse,
  UpdateFollowRequest,
  UpdatePollPartialRequest,
  UpdatePollRequest,
  UserRequest,
  WSEvent,
} from '../gen/models';
import type {
  ConnectedUser,
  FeedsEvent,
  OnNewActivityCallback,
  StreamFile,
  TokenOrProvider,
} from '../types';
import { StateStore } from '@stream-io/state-store';
import {
  CoordinatorSocket,
  CoordinatorSocketError,
  NetworkMonitor,
} from '@stream-io/ws';
import { TokenManager } from '../common/TokenManager';
import { ConnectionIdManager } from '../common/ConnectionIdManager';
import {
  createSocketNetwork,
  redialWhenStopped,
  reportConnectionChanges,
  toConnectionError,
} from '../common/real-time/coordinator-socket';
import { EventDispatcher } from '../common/EventDispatcher';
import { ApiClient } from '../common/ApiClient';
import {
  addConnectionEventListeners,
  removeConnectionEventListeners,
  streamDevToken,
} from '../common/utils';
import { decodeWSEvent } from '../gen/model-decoders/event-decoder-mapping';
import type {
  FeedsClientOptions,
  NetworkChangedEvent,
  StreamResponse,
} from '../common/types';
import { ModerationClient } from '../moderation-client';
import { StreamPoll } from '../common/Poll';
import {
  Feed,
  type FeedState,
  handleActivityDeleted,
  handleActivityReactionAdded,
  handleActivityReactionDeleted,
  handleActivityReactionUpdated,
  handleActivityUpdated,
  handleActivityPinned,
  handleActivityUnpinned,
  handleBookmarkAdded,
  handleBookmarkDeleted,
  handleBookmarkUpdated,
  handleCommentAdded,
  handleCommentDeleted,
  handleCommentReactionAdded,
  handleCommentReactionDeleted,
  handleCommentUpdated,
  handleFeedDeleted,
  handleFeedMemberAdded,
  handleFeedMemberRemoved,
  handleFeedMemberUpdated,
  handleFeedUpdated,
  handleFollowCreated,
  handleFollowDeleted,
  handleFollowUpdated,
  handleWatchStarted,
  handleWatchStopped,
  updateActivityFromFeedback,
} from '../feed';
import { applyNewActivityToActiveFeeds } from './apply-new-activity-to-active-feeds';
import { handleUserUpdated } from './event-handlers';
import {
  type SyncFailure,
  UnhandledErrorType,
} from '../common/real-time/event-models';
import { updateCommentCount } from '../feed/event-handlers/comment/utils';
import { feedsLoggerSystem } from '../utils';
import { handleCommentReactionUpdated } from '../feed/event-handlers/comment/handle-comment-reaction-updated';
import {
  throttle,
  clearQueuedFeeds,
  type ThrottledGetBatchedOwnFields,
  type GetBatchedOwnFieldsThrottledCallback,
  DEFAULT_BATCH_OWN_FIELDS_THROTTLING_INTERVAL,
} from '../utils/throttling';
import { withRetry } from '../utils/retry';
import { ActivityWithStateUpdates } from '../activity-with-state-updates/activity-with-state-updates';
import { getFeed } from '../activity-with-state-updates/get-feed';
import {
  isOwnCapabilitiesEqual,
  isOwnFollowingsEqual,
  isOwnFollowsEqual,
  isOwnMembershipEqual,
} from '../utils/check-own-fields-equality';

export type FeedsClientState = {
  connected_user: ConnectedUser | undefined;
  is_anonymous: boolean;
  is_ws_connection_healthy: boolean;
};

type FID = string;

type ActivityId = string;

export class FeedsClient extends FeedsApi {
  readonly state: StateStore<FeedsClientState>;
  readonly moderation: ModerationClient;
  /**
   * The device's network and foreground status, read by the WebSocket connection to reconnect
   * faster. Reads the browser's events by default.
   */
  readonly network = new NetworkMonitor();

  private readonly tokenManager: TokenManager;
  private socket?: CoordinatorSocket;
  private stopFollowingSocket?: () => void;
  private readonly connectionIdManager: ConnectionIdManager;
  private readonly eventDispatcher = new EventDispatcher<
    FeedsEvent['type'],
    FeedsEvent & { fid?: string }
  >();

  private readonly polls_by_id: Map<string, StreamPoll>;

  protected activeActivities: ActivityWithStateUpdates[] = [];
  protected activeFeeds: Record<FID, Feed> = {};

  private healthyConnectionChangedEventCount = 0;

  protected throttledGetBatchOwnFields!: ThrottledGetBatchedOwnFields;
  private cancelGetBatchOwnFieldsTimer!: () => void;
  private query_batch_own_fields_throttling_interval!: number;

  constructor(apiKey: string, options?: FeedsClientOptions) {
    const tokenManager = new TokenManager();
    const connectionIdManager = new ConnectionIdManager();
    const apiClient = new ApiClient(
      apiKey,
      tokenManager,
      connectionIdManager,
      options,
    );
    super(apiClient);
    this.state = new StateStore<FeedsClientState>(this.initialState);
    this.moderation = new ModerationClient(apiClient);
    this.tokenManager = tokenManager;
    this.connectionIdManager = connectionIdManager;
    this.polls_by_id = new Map();

    this.query_batch_own_fields_throttling_interval =
      options?.query_batch_own_fields_throttling_interval ??
      DEFAULT_BATCH_OWN_FIELDS_THROTTLING_INTERVAL;

    feedsLoggerSystem.configureLoggers(options?.configure_loggers_options);

    this.on('all', (event) => {
      const fid = event.fid;

      const feeds = this.findAllActiveFeedsFromWSEvent(event);

      switch (event.type) {
        case 'connection.changed': {
          const { online } = event;
          this.state.partialNext({ is_ws_connection_healthy: online });

          if (online) {
            this.recoverOnReconnect();
          } else {
            for (const activeFeed of this.allActiveFeeds) {
              handleWatchStopped.bind(activeFeed)();
            }
          }
          break;
        }
        case 'feeds.feed.created': {
          if (this.activeFeeds[event.feed.id]) break;

          this.getOrCreateActiveFeed({
            group: event.feed.group_id,
            id: event.feed.id,
            data: event.feed,
            fieldsToUpdate: [],
          });

          break;
        }
        case 'feeds.feed.deleted': {
          feeds.forEach((f) => f.handleWSEvent(event as unknown as WSEvent));
          if (typeof fid === 'string') {
            delete this.activeFeeds[fid];
            this.activeActivities = this.activeActivities.filter(
              (activity) => getFeed.call(activity)?.feed !== fid,
            );
          }
          break;
        }
        case 'feeds.poll.closed': {
          if (event.poll?.id) {
            this.pollFromState(event.poll.id)?.handlePollClosed(event);
          }
          this.dispatchPollEventToInterestedFeeds(event);
          break;
        }
        case 'feeds.poll.deleted': {
          if (event.poll?.id) {
            this.polls_by_id.delete(event.poll.id);

            for (const activeFeed of this.allActiveFeeds) {
              const currentActivities = activeFeed.currentState.activities;
              if (currentActivities) {
                const newActivities: ActivityResponse[] = [];
                let changed = false;
                for (const activity of currentActivities) {
                  if (activity.poll?.id === event.poll.id) {
                    delete activity.poll;
                    changed = true;
                  }
                  newActivities.push(activity);
                }
                if (changed) {
                  activeFeed.state.partialNext({ activities: newActivities });
                }
              }
            }
          }
          this.dispatchPollEventToInterestedFeeds(event);
          break;
        }
        case 'feeds.poll.updated': {
          if (event.poll?.id) {
            this.pollFromState(event.poll.id)?.handlePollUpdated(event);
          }
          this.dispatchPollEventToInterestedFeeds(event);
          break;
        }
        case 'feeds.poll.vote_casted': {
          if (event.poll?.id) {
            this.pollFromState(event.poll.id)?.handleVoteCasted(event);
          }
          this.dispatchPollEventToInterestedFeeds(event);
          break;
        }
        case 'feeds.poll.vote_changed': {
          if (event.poll?.id) {
            this.pollFromState(event.poll.id)?.handleVoteChanged(event);
          }
          this.dispatchPollEventToInterestedFeeds(event);
          break;
        }
        case 'feeds.poll.vote_removed': {
          if (event.poll?.id) {
            this.pollFromState(event.poll.id)?.handleVoteRemoved(event);
          }
          this.dispatchPollEventToInterestedFeeds(event);
          break;
        }
        case 'feeds.bookmark.added':
        case 'feeds.bookmark.deleted':
        case 'feeds.bookmark.updated': {
          const activityId = event.bookmark.activity.id;
          const allFeeds = this.findAllActiveFeedsByActivityId(activityId);
          allFeeds.forEach((f) => f.handleWSEvent(event));

          break;
        }
        case 'feeds.activity.feedback': {
          const activityId = event.activity_feedback.activity_id;
          const allFeeds = this.findAllActiveFeedsByActivityId(activityId);
          allFeeds.forEach((f) => f.handleWSEvent(event));
          break;
        }
        case 'user.updated': {
          handleUserUpdated.call(this, event);
          break;
        }
        default: {
          feeds.forEach((f) => f.handleWSEvent(event as unknown as WSEvent));
          if (event.type === 'feeds.activity.deleted') {
            this.activeActivities = this.activeActivities.filter(
              (activity) => activity.id !== event.activity.id,
            );
          }
        }
      }
    });
  }

  private setGetBatchOwnFieldsThrottlingInterval = (throttlingMs: number) => {
    const { throttledFn: throttledGetBatchOwnFields, cancelTimer: cancel } =
      throttle<GetBatchedOwnFieldsThrottledCallback>(
        (feeds, callback) => {
          this.ownBatch({
            feeds,
          }).catch((error) => {
            this.eventDispatcher.dispatch({
              type: 'errors.unhandled',
              error_type: UnhandledErrorType.FetchingOwnFieldsOnNewActivity,
              error,
            });
          });
          callback(feeds);
        },
        throttlingMs,
        { trailing: true },
      );
    this.throttledGetBatchOwnFields = throttledGetBatchOwnFields;
    this.cancelGetBatchOwnFieldsTimer = cancel;
  };

  private recoverOnReconnect = async () => {
    this.healthyConnectionChangedEventCount++;

    // we skip the first event as we could potentially be querying twice
    if (this.healthyConnectionChangedEventCount > 1) {
      const feedEntries = Object.entries(this.activeFeeds);

      const results = await Promise.allSettled([
        ...feedEntries.map(([, feed]) => feed.synchronize()),
        ...this.activeActivities.map((activity) => activity.synchronize()),
      ]);

      const failures: SyncFailure[] = results.flatMap((result, index) => {
        if (result.status === 'fulfilled') {
          return [];
        }
        const activity = this.activeActivities[index - feedEntries.length];
        const feed =
          feedEntries[index]?.[0] ?? (activity && getFeed.call(activity)?.feed);

        return [{ feed, reason: result.reason, activity_id: activity?.id }];
      });

      if (failures.length > 0) {
        this.eventDispatcher.dispatch({
          type: 'errors.unhandled',
          error_type: UnhandledErrorType.ReconnectionReconciliation,
          failures,
        });
      }
    }
  };

  private get allActiveFeeds() {
    return [
      ...Object.values(this.activeFeeds),
      ...Object.values(this.activeActivities)
        .filter((a) => !!getFeed.call(a))
        .map((a) => getFeed.call(a)!),
    ] as Feed[];
  }

  public pollFromState = (id: string) => this.polls_by_id.get(id);

  public hydratePollCache(activities: ActivityResponse[]) {
    for (const activity of activities) {
      const polls = [activity.poll, activity.parent?.poll].filter((p) => !!p);
      polls.forEach((pollResponse) => {
        const pollFromCache = this.pollFromState(pollResponse.id);
        if (!pollFromCache) {
          const poll = new StreamPoll({ client: this, poll: pollResponse });
          this.polls_by_id.set(poll.id, poll);
        } else {
          pollFromCache.reinitializeState(pollResponse);
        }
      });
    }
  }

  connectAnonymous = () => {
    this.checkIfUserIsConnected();

    this.tokenManager.setTokenOrProvider(undefined);
    this.setGetBatchOwnFieldsThrottlingInterval(
      this.query_batch_own_fields_throttling_interval,
    );
    this.state.partialNext({
      connected_user: undefined,
      is_anonymous: true,
      is_ws_connection_healthy: false,
    });

    return Promise.resolve();
  };

  connectGuest = async (...args: Parameters<FeedsApi['createGuest']>) => {
    this.checkIfUserIsConnected();

    const response = await this.createGuest(...args);
    await this.connectUser(response.user, response.access_token);
    return response;
  };

  createGuest = async (...args: Parameters<FeedsApi['createGuest']>) => {
    let shouldDisconnect = false;

    let response: StreamResponse<CreateGuestResponse>;
    try {
      if (
        !this.state.getLatestValue().is_anonymous ||
        !this.state.getLatestValue().connected_user
      ) {
        shouldDisconnect = true;
        await this.connectAnonymous();
      }
      response = await super.createGuest(...args);
    } finally {
      if (shouldDisconnect) {
        await this.disconnectUser();
      }
    }

    return response;
  };

  /**
   * Connects the user, and resolves once the WebSocket connection is established. If
   * `disconnectUser` is called before that, resolves without a connected user.
   */
  connectUser = async (user: UserRequest, tokenProvider: TokenOrProvider) => {
    this.checkIfUserIsConnected();

    this.tokenManager.setTokenOrProvider(tokenProvider);

    this.setGetBatchOwnFieldsThrottlingInterval(
      this.query_batch_own_fields_throttling_interval,
    );

    let socket: CoordinatorSocket | undefined;
    try {
      addConnectionEventListeners(this.updateNetworkConnectionStatus);
      socket = this.createSocket(user);
      const connecting = this.openSocket(socket);
      this.connectionIdManager.setSocket(socket, connecting);
      const connectedEvent = await connecting;
      if (this.socket !== socket) return;
      this.state.partialNext({
        connected_user: connectedEvent.me as ConnectedUser,
        is_ws_connection_healthy: socket.isConnected,
      });
    } catch (err) {
      // ended by a disconnectUser call, the client may already belong to the next user
      if (this.socket !== socket) return;
      await this.disconnectUser();
      throw toConnectionError(err);
    }
  };

  private async openSocket(socket: CoordinatorSocket) {
    // The socket gives a dial 10 seconds, token included. The first token may take longer.
    await this.tokenManager.getToken();
    if (this.socket !== socket) {
      throw new CoordinatorSocketError('aborted', 'The user was disconnected');
    }
    return await socket.connect();
  }

  private createSocket(user: UserRequest) {
    const tokens = this.tokenManager.source;
    const socketNetwork = createSocketNetwork(this.network);
    const socket = new CoordinatorSocket({
      baseUrl: this.apiClient.baseUrl,
      apiKey: this.apiClient.apiKey,
      userAgent: this.apiClient.generateStreamClientHeader(),
      products: ['feeds'],
      user: {
        id: user.id,
        name: user.name,
        image: user.image,
        custom: user.custom,
      },
      tokens,
      authType: this.tokenManager.isAnonymous ? 'anonymous' : 'jwt',
      // it's up to the coordinator to decide what a token is good for
      verifyTokenUser: false,
      network: socketNetwork,
      // a wrong offline report must not keep the client from connecting
      offline: 'hint',
      // a user who is banned or deleted while connected is not dialed for over and over
      refusedRedial: 'stop',
      logger: feedsLoggerSystem.getLogger('stable-ws-connection'),
    });
    socket.on('*', (event, receivedAt) => {
      this.eventDispatcher.dispatch({
        ...decodeWSEvent(event),
        received_at: new Date(receivedAt),
      } as FeedsEvent);
    });
    const stopReporting = reportConnectionChanges(
      socket,
      this.eventDispatcher.dispatch,
    );
    const stopRedialing = redialWhenStopped({
      socket,
      deviceNetwork: this.network,
      socketNetwork,
      canRefreshToken: !!tokens?.refreshable,
    });
    this.stopFollowingSocket = () => {
      stopReporting();
      stopRedialing();
    };
    this.socket = socket;
    return socket;
  }

  devToken = (userId: string) => {
    return streamDevToken(userId);
  };

  updatePoll = async (request: UpdatePollRequest) => {
    const poll = this.pollFromState(request.id);
    const response = await super.updatePoll(request);
    if (response.poll && poll) {
      poll.handlePollUpdated({ poll: response.poll, created_at: new Date() });
    }
    return response;
  };

  updatePollPartial = async (
    request: UpdatePollPartialRequest & { poll_id: string },
  ) => {
    const poll = this.pollFromState(request.poll_id);
    const response = await super.updatePollPartial(request);
    if (response.poll && poll) {
      poll.handlePollUpdated({ poll: response.poll, created_at: new Date() });
    }
    return response;
  };

  closePoll = async (request: {
    poll_id: string;
  }): Promise<StreamResponse<PollResponse>> => {
    const poll = this.pollFromState(request.poll_id);
    const response = await super.updatePollPartial({
      poll_id: request.poll_id,
      set: {
        is_closed: true,
      },
    });
    if (response.poll && poll) {
      poll.handlePollClosed({ poll: response.poll, created_at: new Date() });
    }
    return response;
  };

  castPollVote = async (
    request: CastPollVoteRequest & { activity_id: string; poll_id: string },
  ): Promise<StreamResponse<PollVoteResponse>> => {
    const poll = this.pollFromState(request.poll_id);
    const response = await super.castPollVote(request);
    if (response.poll && response.vote && poll) {
      const payload = {
        poll: response.poll,
        poll_vote: response.vote,
        created_at: new Date(),
      };
      if (
        poll.data.enforce_unique_vote &&
        Object.keys(poll.data.own_votes_by_option_id).length > 0
      ) {
        poll.handleVoteChanged(payload);
      } else {
        poll.handleVoteCasted(payload);
      }
    }
    return response;
  };

  deletePollVote = async (request: {
    activity_id: string;
    poll_id: string;
    vote_id: string;
    user_id?: string;
  }): Promise<StreamResponse<PollVoteResponse>> => {
    const response = await super.deletePollVote(request);
    if (response.poll && response.vote) {
      this.pollFromState(request.poll_id)?.handleVoteRemoved({
        poll: response.poll,
        poll_vote: response.vote,
        created_at: new Date(),
      });
    }
    return response;
  };

  uploadFile = (
    request?: Omit<FileUploadRequest, 'file'> & { file?: StreamFile | string },
  ) => {
    return super.uploadFile({
      file: request?.file as string,
    });
  };

  uploadImage = (
    request?: Omit<ImageUploadRequest, 'file'> & { file?: StreamFile | string },
  ) => {
    return super.uploadImage({
      file: request?.file as string,
      upload_sizes: JSON.stringify(
        request?.upload_sizes,
      ) as unknown as ImageSize[],
    });
  };

  updateActivity = async (
    request: UpdateActivityRequest & {
      id: string;
    },
  ): Promise<StreamResponse<UpdateActivityResponse>> => {
    const response = await super.updateActivity(request);
    for (const feed of this.allActiveFeeds) {
      handleActivityUpdated.bind(feed)(response, false);
    }
    return response;
  };

  updateActivityPartial = async (
    ...args: Parameters<FeedsApi['updateActivityPartial']>
  ): Promise<StreamResponse<UpdateActivityPartialResponse>> => {
    const response = await super.updateActivityPartial(...args);
    for (const feed of this.allActiveFeeds) {
      handleActivityUpdated.bind(feed)(response, false);
    }
    return response;
  };

  deleteActivity = async (
    ...args: Parameters<FeedsApi['deleteActivity']>
  ): Promise<StreamResponse<DeleteActivityResponse>> => {
    const response = await super.deleteActivity(...args);
    const activityId = args[0].id;
    for (const feed of this.allActiveFeeds) {
      handleActivityDeleted.bind(feed)(
        { activity: { id: activityId } } as Parameters<
          typeof handleActivityDeleted
        >[0],
        false,
      );
    }
    this.activeActivities = this.activeActivities.filter(
      (activity) => activity.id !== activityId,
    );
    return response;
  };

  activityFeedback = async (
    request: ActivityFeedbackRequest & { activity_id: string },
  ): Promise<StreamResponse<ActivityFeedbackResponse>> => {
    const response = await super.activityFeedback(request);
    if (request.hide !== undefined) {
      const feedback = {
        activity_id: request.activity_id,
        action: 'hide' as const,
        value: request.hide ? 'true' : 'false',
      };
      for (const feed of this.allActiveFeeds) {
        const {
          activities: currentActivities,
          pinned_activities: currentPinnedActivities,
        } = feed.currentState;
        const [result1, result2] = [
          updateActivityFromFeedback(feedback, currentActivities),
          updateActivityFromFeedback(feedback, currentPinnedActivities),
        ];

        if (result1.changed || result2.changed) {
          feed.state.partialNext({
            activities: result1.entities,
            pinned_activities: result2.entities,
          });
        }
      }
    }
    return response;
  };

  addComment = async (
    request: AddCommentRequest,
  ): Promise<StreamResponse<AddCommentResponse>> => {
    const response = await super.addComment(request);
    const { comment } = response;
    for (const feed of this.allActiveFeeds) {
      handleCommentAdded.bind(feed)(response, false);
      const parentActivityId = comment.object_id;
      if (feed.hasActivity(parentActivityId)) {
        const activityToUpdate = feed.currentState.activities?.find(
          (activity) => activity.id === parentActivityId,
        );
        if (activityToUpdate) {
          updateCommentCount.bind(feed)({
            activity: {
              ...activityToUpdate,
              comment_count: activityToUpdate.comment_count + 1,
            },
            comment,
            replyCountUpdater: (prevCount) => prevCount + 1,
          });
        }
      }
    }
    return response;
  };

  updateComment = async (
    request: UpdateCommentRequest & { id: string },
  ): Promise<StreamResponse<UpdateCommentResponse>> => {
    const response = await super.updateComment(request);
    for (const feed of this.allActiveFeeds) {
      handleCommentUpdated.bind(feed)(response, false);
    }
    return response;
  };

  deleteComment = async (
    ...args: Parameters<FeedsApi['deleteComment']>
  ): Promise<StreamResponse<DeleteCommentResponse>> => {
    const response = await super.deleteComment(...args);
    const { activity, comment } = response;
    for (const feed of this.allActiveFeeds) {
      handleCommentDeleted.bind(feed)({ comment }, false);
      updateCommentCount.bind(feed)({
        activity,
        comment,
        replyCountUpdater: (prevCount) => prevCount - 1,
      });
    }
    return response;
  };

  async addActivity(
    request: AddActivityRequest,
  ): Promise<StreamResponse<AddActivityResponse>> {
    const response = await super.addActivity(request);
    request.feeds.forEach((fid) => {
      const feed = this.activeFeeds[fid];
      if (feed) {
        applyNewActivityToActiveFeeds.call(feed, response.activity);
      }
    });
    return response;
  }

  addActivityReaction = async (
    request: AddReactionRequest & {
      activity_id: string;
    },
  ) => {
    const shouldEnforceUnique = request.enforce_unique;
    const response = await super.addActivityReaction(request);
    for (const feed of this.allActiveFeeds) {
      if (shouldEnforceUnique) {
        handleActivityReactionUpdated.bind(feed)(response, false);
      } else {
        handleActivityReactionAdded.bind(feed)(response, false);
      }
    }
    return response;
  };

  /**
   * @deprecated Use addActivityReaction instead
   */
  addReaction = (
    request: AddReactionRequest & {
      activity_id: string;
    },
  ) => {
    return this.addActivityReaction(request);
  };

  deleteActivityReaction = async (
    ...args: Parameters<FeedsApi['deleteActivityReaction']>
  ): Promise<StreamResponse<DeleteActivityReactionResponse>> => {
    const response = await super.deleteActivityReaction(...args);
    for (const feed of this.allActiveFeeds) {
      handleActivityReactionDeleted.bind(feed)(response, false);
    }
    return response;
  };

  addCommentReaction = async (
    request: AddCommentReactionRequest & { id: string },
  ): Promise<StreamResponse<AddCommentReactionResponse>> => {
    const shouldEnforceUnique = request.enforce_unique;
    const response = await super.addCommentReaction(request);
    for (const feed of this.allActiveFeeds) {
      if (shouldEnforceUnique) {
        handleCommentReactionUpdated.bind(feed)(response, false);
      } else {
        handleCommentReactionAdded.bind(feed)(response, false);
      }
    }
    return response;
  };

  deleteCommentReaction = async (
    ...args: Parameters<FeedsApi['deleteCommentReaction']>
  ): Promise<StreamResponse<DeleteCommentReactionResponse>> => {
    const response = await super.deleteCommentReaction(...args);
    for (const feed of this.allActiveFeeds) {
      handleCommentReactionDeleted.bind(feed)(response, false);
    }
    return response;
  };

  addBookmark = async (
    request: AddBookmarkRequest & { activity_id: string },
  ): Promise<StreamResponse<AddBookmarkResponse>> => {
    const response = await super.addBookmark(request);
    for (const feed of this.allActiveFeeds) {
      handleBookmarkAdded.bind(feed)(response);
    }
    return response;
  };

  updateBookmark = async (
    request: UpdateBookmarkRequest & { activity_id: string },
  ): Promise<StreamResponse<UpdateBookmarkResponse>> => {
    const response = await super.updateBookmark(request);
    for (const feed of this.allActiveFeeds) {
      // the response carries the folder the bookmark was moved *to*; only the request
      // knows where it was moved from, which is how state locates the existing entry
      handleBookmarkUpdated.bind(feed)(response, {
        previousFolderId: request.folder_id,
      });
    }
    return response;
  };

  deleteBookmark = async (request: {
    activity_id: string;
    folder_id?: string;
  }): Promise<StreamResponse<DeleteBookmarkResponse>> => {
    const response = await super.deleteBookmark(request);
    for (const feed of this.allActiveFeeds) {
      handleBookmarkDeleted.bind(feed)(response);
    }
    return response;
  };

  pinActivity = async (
    ...args: Parameters<FeedsApi['pinActivity']>
  ): Promise<StreamResponse<PinActivityResponse>> => {
    const response = await super.pinActivity(...args);
    const feedIds =
      response.activity?.feeds ?? (response.feed ? [response.feed] : []);
    for (const fid of feedIds) {
      const feed = this.activeFeeds[fid];
      if (feed) {
        handleActivityPinned.bind(feed)(
          { pinned_activity: response } as Parameters<
            typeof handleActivityPinned
          >[0],
          false,
        );
      }
    }
    return response;
  };

  unpinActivity = async (
    ...args: Parameters<FeedsApi['unpinActivity']>
  ): Promise<StreamResponse<UnpinActivityResponse>> => {
    const response = await super.unpinActivity(...args);
    const feedIds =
      response.activity?.feeds ?? (response.feed ? [response.feed] : []);
    for (const fid of feedIds) {
      const feed = this.activeFeeds[fid];
      if (feed) {
        handleActivityUnpinned.bind(feed)(
          {
            pinned_activity: {
              ...response,
              created_at: new Date(),
            },
          } as Parameters<typeof handleActivityUnpinned>[0],
          false,
        );
      }
    }
    return response;
  };

  updateFeed = async (
    ...args: Parameters<FeedsApi['updateFeed']>
  ): Promise<StreamResponse<UpdateFeedResponse>> => {
    const response = await super.updateFeed(...args);
    const fid = `${args[0].feed_group_id}:${args[0].feed_id}`;
    const feed = this.activeFeeds[fid];
    if (feed) {
      handleFeedUpdated.call(feed, { feed: response.feed } as Parameters<
        typeof handleFeedUpdated
      >[0]);
    }
    this.checkIfOwnFieldsChanged(response.feed, !!args[0].enrich_own_fields);
    return response;
  };

  deleteFeed = async (
    ...args: Parameters<FeedsApi['deleteFeed']>
  ): Promise<StreamResponse<DeleteFeedResponse>> => {
    const response = await super.deleteFeed(...args);
    const fid = `${args[0].feed_group_id}:${args[0].feed_id}`;
    const feed = this.activeFeeds[fid];
    if (feed) {
      handleFeedDeleted.call(feed, {
        created_at: new Date(),
      } as Parameters<typeof handleFeedDeleted>[0]);
      // If the feed is not watched, clean up immediately (no WS event will follow).
      // If watched, the WS handler will clean up after dispatching the event.
      if (!feed.currentState.watch) {
        delete this.activeFeeds[fid];
        this.activeActivities = this.activeActivities.filter(
          (activity) => getFeed.call(activity)?.feed !== fid,
        );
      }
    }
    return response;
  };

  updateFeedMembers = async (
    ...args: Parameters<FeedsApi['updateFeedMembers']>
  ): Promise<StreamResponse<UpdateFeedMembersResponse>> => {
    const response = await super.updateFeedMembers(...args);
    const fid = `${args[0].feed_group_id}:${args[0].feed_id}`;
    const feed = this.activeFeeds[fid];
    if (feed) {
      for (const member of response.added) {
        handleFeedMemberAdded.call(feed, { member }, false);
      }
      for (const member of response.updated) {
        handleFeedMemberUpdated.call(feed, { member }, false);
      }
      for (const memberId of response.removed_ids) {
        handleFeedMemberRemoved.call(feed, { member_id: memberId }, false);
      }
    }
    return response;
  };

  acceptFeedMemberInvite = async (
    ...args: Parameters<FeedsApi['acceptFeedMemberInvite']>
  ): Promise<StreamResponse<AcceptFeedMemberInviteResponse>> => {
    const response = await super.acceptFeedMemberInvite(...args);
    const fid = `${args[0].feed_group_id}:${args[0].feed_id}`;
    const feed = this.activeFeeds[fid];
    if (feed) {
      handleFeedMemberUpdated.call(feed, { member: response.member }, false);
    }
    return response;
  };

  rejectFeedMemberInvite = async (
    ...args: Parameters<FeedsApi['rejectFeedMemberInvite']>
  ): Promise<StreamResponse<RejectFeedMemberInviteResponse>> => {
    const response = await super.rejectFeedMemberInvite(...args);
    const fid = `${args[0].feed_group_id}:${args[0].feed_id}`;
    const feed = this.activeFeeds[fid];
    if (feed) {
      handleFeedMemberUpdated.call(feed, { member: response.member }, false);
    }
    return response;
  };

  queryPollAnswers = async (
    request: QueryPollVotesRequest & { poll_id: string; user_id?: string },
  ): Promise<StreamResponse<PollVotesResponse>> => {
    const filter = request.filter ?? {};
    const queryPollAnswersFilter = {
      ...filter,
      is_answer: true,
    };

    const queryPollAnswersRequest = {
      ...request,
      filter: queryPollAnswersFilter,
    };

    return await this.queryPollVotes(queryPollAnswersRequest);
  };

  queryPollOptionVotes = async (
    request: QueryPollVotesRequest & {
      filter: QueryPollVotesRequest['filter'] & { option_id: string };
      poll_id: string;
      user_id?: string;
    },
  ): Promise<StreamResponse<PollVotesResponse>> => {
    return await this.queryPollVotes(request);
  };

  disconnectUser = async () => {
    // detached before waiting for it to close, so the next user gets a clean client
    const { socket } = this;
    this.socket = undefined;
    this.stopFollowingSocket?.();
    this.stopFollowingSocket = undefined;
    const socketClosed = socket?.disconnect();

    removeConnectionEventListeners(this.updateNetworkConnectionStatus);

    this.connectionIdManager.reset();
    this.tokenManager.reset();

    // clear all caches
    this.polls_by_id.clear();

    this.activeActivities = [];
    this.activeFeeds = {};
    this.healthyConnectionChangedEventCount = 0;

    this.state.partialNext(this.initialState);

    this.cancelGetBatchOwnFieldsTimer();
    clearQueuedFeeds();

    await socketClosed;
    socket?.dispose();
  };

  on = this.eventDispatcher.on;
  off = this.eventDispatcher.off;

  /**
   *
   * @param groupId for example `user`, `notification` or id of a custom feed group
   * @param id
   * @param options
   * @param options.onNewActivity - callback to control how new activities (WS or addActivity response) are added: 'add-to-start', 'add-to-end', or 'ignore'.
   * @returns
   */
  feed = (
    groupId: string,
    id: string,
    options?: {
      onNewActivity?: OnNewActivityCallback;
    },
  ) => {
    return this.getOrCreateActiveFeed({
      group: groupId,
      id,
      options,
      fieldsToUpdate: [],
    });
  };

  /**
   * If you want to get an activity with state updates outside of a feed, use this method.
   *
   * Usually it's used when you implement an activity details page.
   *
   * @param id - The id of the activity
   * @returns The activity with state updates
   */
  activityWithStateUpdates = (
    id: ActivityId,
    { fromResponse }: { fromResponse?: ActivityResponse } = {
      fromResponse: undefined,
    },
  ) => {
    const activity = new ActivityWithStateUpdates(id, this, { fromResponse });
    this.activeActivities.push(activity);
    return activity;
  };

  async queryFeeds(request?: QueryFeedsRequest) {
    const response = await this._queryFeeds(request);

    const feedResponses = response.feeds;

    const feeds = feedResponses.map((feedResponse) =>
      this.getOrCreateActiveFeed({
        group: feedResponse.group_id,
        id: feedResponse.id,
        data: feedResponse,
        watch: request?.watch,
        fieldsToUpdate: request?.enrich_own_fields
          ? [
              'own_capabilities',
              'own_follows',
              'own_membership',
              'own_followings',
            ]
          : [],
      }),
    );

    return {
      feeds,
      next: response.next,
      prev: response.prev,
      metadata: response.metadata,
      duration: response.duration,
    };
  }

  async ownBatch(request: OwnBatchRequest) {
    const response = await withRetry(() => super.ownBatch(request));
    Object.entries(response.data).forEach(([fid, ownFields]) => {
      const feed = this.activeFeeds[fid];
      if (feed) {
        feed.state.partialNext(ownFields);
      }
    });
    return response;
  }

  updateNetworkConnectionStatus = (
    event: { type: 'online' | 'offline' } | Event,
  ) => {
    const networkEvent: NetworkChangedEvent = {
      type: 'network.changed',
      online: event.type === 'online',
    };
    this.eventDispatcher.dispatch(networkEvent);
  };

  async updateFollow(request: UpdateFollowRequest) {
    const response = await super.updateFollow(request);

    [
      response.follow.source_feed.feed,
      response.follow.target_feed.feed,
    ].forEach((fid) => {
      const feeds = this.findAllActiveFeedsByFid(fid);
      feeds.forEach((f) => handleFollowUpdated.bind(f)(response, false));
    });

    this.checkIfOwnFieldsChanged(
      response.follow.source_feed,
      !!request.enrich_own_fields,
    );
    this.checkIfOwnFieldsChanged(
      response.follow.target_feed,
      !!request.enrich_own_fields,
    );
    return response;
  }

  async acceptFollow(...args: Parameters<FeedsApi['acceptFollow']>) {
    const response = await super.acceptFollow(...args);

    [
      response.follow.source_feed.feed,
      response.follow.target_feed.feed,
    ].forEach((fid) => {
      const feeds = this.findAllActiveFeedsByFid(fid);
      feeds.forEach((f) => handleFollowUpdated.bind(f)(response, false));
    });

    return response;
  }

  // For follow API endpoints we update the state after HTTP response to allow queryFeeds with watch: false
  async follow(request: FollowRequest) {
    const response = await super.follow(request);
    this.updateStateFromFollows([response.follow], !!request.enrich_own_fields);
    this.checkIfOwnFieldsChanged(
      response.follow.source_feed,
      !!request.enrich_own_fields,
    );
    this.checkIfOwnFieldsChanged(
      response.follow.target_feed,
      !!request.enrich_own_fields,
    );
    return response;
  }

  /**
   * @deprecated Use getOrCreateFollows instead
   * @param request
   * @returns
   */
  async followBatch(request: FollowBatchRequest) {
    const response = await super.followBatch(request);
    this.updateStateFromFollows(response.follows, !!request.enrich_own_fields);
    const enrichOwnFields = !!request.enrich_own_fields;
    for (const follow of response.follows) {
      this.checkIfOwnFieldsChanged(follow.source_feed, enrichOwnFields);
      this.checkIfOwnFieldsChanged(follow.target_feed, enrichOwnFields);
    }
    return response;
  }

  async getOrCreateFollows(request: FollowBatchRequest) {
    const response = await super.getOrCreateFollows(request);

    this.updateStateFromFollows(response.created, !!request.enrich_own_fields);
    const enrichOwnFields = !!request.enrich_own_fields;
    const allFollows = [...response.created, ...response.follows];
    for (const follow of allFollows) {
      this.checkIfOwnFieldsChanged(follow.source_feed, enrichOwnFields);
      this.checkIfOwnFieldsChanged(follow.target_feed, enrichOwnFields);
    }
    return response;
  }

  async getOrCreateFollow(request: FollowRequest) {
    const response = await super.getOrCreateFollow(request);

    this.updateStateFromFollows([response.follow], !!request.enrich_own_fields);
    this.checkIfOwnFieldsChanged(
      response.follow.source_feed,
      !!request.enrich_own_fields,
    );
    this.checkIfOwnFieldsChanged(
      response.follow.target_feed,
      !!request.enrich_own_fields,
    );
    return response;
  }

  async unfollow(request: Parameters<FeedsApi['unfollow']>[0]) {
    const response = await super.unfollow(request);
    this.updateStateFromUnfollows([response.follow]);
    this.checkIfOwnFieldsChanged(
      response.follow.source_feed,
      !!request.enrich_own_fields,
    );
    this.checkIfOwnFieldsChanged(
      response.follow.target_feed,
      !!request.enrich_own_fields,
    );
    return response;
  }

  async getOrCreateUnfollows(request: UnfollowBatchRequest) {
    const response = await super.getOrCreateUnfollows(request);
    this.updateStateFromUnfollows(response.follows);
    const enrichOwnFields = !!request.enrich_own_fields;
    for (const follow of response.follows) {
      this.checkIfOwnFieldsChanged(follow.source_feed, enrichOwnFields);
      this.checkIfOwnFieldsChanged(follow.target_feed, enrichOwnFields);
    }
    return response;
  }

  async stopWatchingFeed(request: { feed_group_id: string; feed_id: string }) {
    const findFeeds = () =>
      this.findAllActiveFeedsByFid(
        `${request.feed_group_id}:${request.feed_id}`,
      );
    const markFeedsUnwatched = () =>
      findFeeds().forEach((f) =>
        handleWatchStopped.call(f, { clearWatchIntent: true }),
      );

    if (this.socket && !this.socket.isConnected) {
      // before the next connection, which would start watching the feed again
      markFeedsUnwatched();

      // The watch belongs to the connection that was lost, so it's stopped there. On the next one
      // this could stop a watch that was started after this call. A request still waiting for the
      // next connection was made before this call, and has to be stopped there.
      const { lastConnectionId } = this.connectionIdManager;
      const isLoading = findFeeds().some(
        (f) => f.currentState.is_loading_activities,
      );
      if (lastConnectionId && !isLoading) {
        return await super.stopWatchingFeed({
          ...request,
          connection_id: lastConnectionId,
        });
      }
    }

    const connectionId = await this.connectionIdManager.getConnectionId();
    const response = await super.stopWatchingFeed({
      ...request,
      connection_id: connectionId,
    });

    markFeedsUnwatched();

    return response;
  }

  async getOrCreateFeed(
    request: GetOrCreateFeedRequest & {
      feed_group_id: string;
      feed_id: string;
      connection_id?: string;
    },
  ) {
    const response = await super.getOrCreateFeed(request);

    if (request.watch) {
      const feeds = this.findAllActiveFeedsByFid(
        `${request.feed_group_id}:${request.feed_id}`,
      );
      feeds.forEach((f) =>
        handleWatchStarted.call(f, { setWatchIntent: true }),
      );
    }

    return response;
  }

  async getFollowSuggestions(
    ...params: Parameters<FeedsApi['getFollowSuggestions']>
  ): Promise<StreamResponse<GetFollowSuggestionsResponse & { feeds: Feed[] }>> {
    const response = await super.getFollowSuggestions(...params);

    const feeds = response.suggestions.map((suggestion) => {
      return this.getOrCreateActiveFeed({
        group: suggestion.group_id,
        id: suggestion.id,
        data: suggestion,
        fieldsToUpdate: [
          'own_capabilities',
          'own_follows',
          'own_membership',
          'own_followings',
        ],
      });
    });

    return { ...response, feeds };
  }

  protected readonly getOrCreateActiveFeed = ({
    group,
    id,
    data,
    watch,
    options,
    fieldsToUpdate,
  }: {
    group: string;
    id: string;
    data?: FeedResponse;
    watch?: boolean;
    options?: {
      onNewActivity?: OnNewActivityCallback;
    };
    fieldsToUpdate: Array<
      'own_capabilities' | 'own_follows' | 'own_followings' | 'own_membership'
    >;
  }) => {
    const fid = `${group}:${id}`;
    let isCreated = false;

    if (!this.activeFeeds[fid]) {
      isCreated = true;
      this.activeFeeds[fid] = new Feed(
        this,
        group,
        id,
        data,
        watch,
        options?.onNewActivity,
      );
    }

    const feed = this.activeFeeds[fid];

    if (!isCreated && options?.onNewActivity !== undefined) {
      feed.onNewActivity = options.onNewActivity;
    }

    let wasFullUpdate = isCreated;
    if (!feed.currentState.watch) {
      if (!isCreated && data) {
        if (
          (feed.currentState.updated_at?.getTime() ?? 0) <
          data.updated_at.getTime()
        ) {
          handleFeedUpdated.call(feed, { feed: data });
          wasFullUpdate = true;
        }
      }
      if (watch) handleWatchStarted.call(feed, { setWatchIntent: true });
    }

    // If we didn't do a full update, check if own_* fields have changed
    if (!wasFullUpdate && data && fieldsToUpdate.length > 0) {
      const fieldsToUpdateData: Array<keyof FeedResponse> = [];
      const fieldChecks: Array<
        [
          (
            | 'own_capabilities'
            | 'own_follows'
            | 'own_membership'
            | 'own_followings'
          ),
          (currentState: FeedState, newState: FeedResponse) => boolean,
        ]
      > = [
        ['own_capabilities', isOwnCapabilitiesEqual],
        ['own_follows', isOwnFollowsEqual],
        ['own_membership', isOwnMembershipEqual],
        ['own_followings', isOwnFollowingsEqual],
      ];
      fieldChecks.forEach(([field, isEqual]) => {
        if (
          fieldsToUpdate.includes(field) &&
          !isEqual(feed.currentState, data)
        ) {
          fieldsToUpdateData.push(field);
        }
      });
      if (fieldsToUpdateData.length > 0) {
        const fieldsToUpdatePayload = fieldsToUpdateData.reduce(
          (acc: Partial<FeedResponse>, field) => {
            // @ts-expect-error TODO: fix this
            acc[field] = data[field];
            return acc;
          },
          {},
        );
        feed.state.partialNext(fieldsToUpdatePayload);
      }
    }

    return feed;
  };

  // Used when updating from HTTP responses to check if own_* fields have changed
  // It'll do a state update if WS update ran before HTTP, but WS doesn't have own_* fields
  private checkIfOwnFieldsChanged(
    feed: FeedResponse,
    enrichOwnFields: boolean,
  ) {
    if (!enrichOwnFields || !this.activeFeeds[feed.feed]) return false;

    this.getOrCreateActiveFeed({
      group: feed.group_id,
      id: feed.id,
      data: feed,
      fieldsToUpdate: [
        'own_capabilities',
        'own_follows',
        'own_membership',
        'own_followings',
      ],
    });
  }

  private findAllActiveFeedsByActivityId(activityId: string) {
    return [
      ...Object.values(this.activeFeeds),
      ...Object.values(this.activeActivities)
        .filter((a) => !!getFeed.call(a))
        .map((a) => getFeed.call(a)!),
    ].filter(
      (feed) =>
        feed.hasActivity(activityId) || feed.hasPinnedActivity(activityId),
    );
  }

  private findAllActiveFeedsByFid(fid: string | undefined) {
    if (!fid) return [];

    const activeFeed = this.activeFeeds[fid];

    return [
      ...(activeFeed ? [activeFeed] : []),
      ...Object.values(this.activeActivities)
        .filter((a) => getFeed.call(a)?.feed === fid)
        .map((a) => getFeed.call(a)!),
    ];
  }

  /**
   * When updating from WS events we need a special logic:
   * - Find active feeds that match a given fid.
   * - Find active feed from activities where fid matches any of the feeds the activity is posted to.
   *
   * This logic is different from `findAllActiveFeedsByFid` which only checks the first feed an activity is posted to.
   *
   * @param fid
   * @param activityId
   * @returns
   */
  private findAllActiveFeedsFromWSEvent(event: FeedsEvent) {
    const fid = 'fid' in event ? event.fid : undefined;

    if (!fid) return [];

    const activeFeed = fid ? this.activeFeeds[fid] : undefined;

    return [
      ...(activeFeed ? [activeFeed] : []),
      ...Object.values(this.activeActivities)
        .filter((a) => {
          const feed = getFeed.call(a);
          return (
            feed?.feed === fid ||
            a.currentState.activity?.feeds.some((f) => f === fid)
          );
        })
        .map((a) => getFeed.call(a)!),
    ];
  }

  /** Notifies matching active feeds so `feed.on('feeds.poll.*')` listeners receive WS events. */
  private dispatchPollEventToInterestedFeeds(event: FeedsEvent) {
    const feeds = this.findAllActiveFeedsFromWSEvent(event);
    new Set(feeds).forEach((f) => f.handleWSEvent(event as unknown as WSEvent));
  }

  private updateStateFromFollows(
    follows: FollowResponse[],
    hasOwnFields: boolean,
  ) {
    follows.forEach((follow) => {
      const feeds = [
        ...this.findAllActiveFeedsByFid(follow.source_feed.feed),
        ...this.findAllActiveFeedsByFid(follow.target_feed.feed),
      ];
      feeds.forEach((f) =>
        handleFollowCreated.bind(f)({ follow }, false, hasOwnFields),
      );
    });
  }

  private updateStateFromUnfollows(follows: FollowResponse[]) {
    follows.forEach((follow) => {
      const feeds = [
        ...this.findAllActiveFeedsByFid(follow.source_feed.feed),
        ...this.findAllActiveFeedsByFid(follow.target_feed.feed),
      ];
      feeds.forEach((f) => handleFollowDeleted.bind(f)({ follow }, false));
    });
  }

  private get initialState() {
    return {
      connected_user: undefined,
      is_anonymous: false,
      is_ws_connection_healthy: false,
    };
  }

  private checkIfUserIsConnected() {
    if (
      this.state.getLatestValue().connected_user !== undefined ||
      this.socket ||
      this.state.getLatestValue().is_anonymous
    ) {
      throw new Error(`Can't connect a new user, call "disconnectUser" first`);
    }
  }
}
