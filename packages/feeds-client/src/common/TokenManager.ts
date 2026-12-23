import {
  CoordinatorSocketError,
  TokenManager as SocketTokenManager,
  type TokenSource,
} from '@stream-io/ws';
import type { TokenOrProvider } from '../types';
import { feedsLoggerSystem } from '../utils/logger';
import { sleep } from './utils';

const MAX_TOKEN_PROVIDER_ATTEMPTS = 3;

/**
 * The socket gives up on a token that takes longer than a dial may. Here the load goes on, for the
 * API requests that wait for it and for the next dial to use.
 */
class PatientTokenManager extends SocketTokenManager {
  override abandon = () => {};
}

/**
 * TokenManager
 *
 * Holds the token of the connected user, for the API requests and the WebSocket connection alike.
 */
export class TokenManager {
  private tokens?: SocketTokenManager;
  private _isAnonymous: boolean = false;
  private readonly logger = feedsLoggerSystem.getLogger('token-manager');

  get isAnonymous() {
    return this._isAnonymous;
  }

  /** Where the WebSocket connection takes its token from. */
  get source(): TokenSource | undefined {
    return this.tokens;
  }

  /**
   * Set the static string token or token provider.
   * Token provider should return a token string or a promise which resolves to string token.
   *
   * @param {TokenOrProvider} tokenOrProvider - the token or token provider. Providing `undefined` will set the token manager to anonymous mode.
   */
  setTokenOrProvider = (tokenOrProvider?: TokenOrProvider) => {
    this.reset();

    if (tokenOrProvider === undefined) {
      this._isAnonymous = true;
    } else if (typeof tokenOrProvider === 'string') {
      this.tokens = new PatientTokenManager(() => tokenOrProvider, {
        refreshable: false,
      });
    } else {
      this.tokens = new PatientTokenManager(() =>
        this.loadTokenWithRetries(tokenOrProvider),
      );
    }
  };

  /**
   * Resets the token manager.
   * Useful for client disconnection or switching user.
   */
  reset = () => {
    this._isAnonymous = false;
    this.tokens?.reset();
    this.tokens = undefined;
  };

  /** Returns the current token, or fetches a new one if there is no current token */
  getToken = async (): Promise<string> => {
    if (this._isAnonymous) {
      return '';
    }

    return await this.unwrapProviderError(this.currentTokens.getToken());
  };

  /**
   * Fetches a new token to replace the refused one. If it was already replaced, returns the
   * current token.
   */
  refreshToken = async (refusedToken: string): Promise<string> => {
    return await this.unwrapProviderError(
      this.currentTokens.refresh(refusedToken),
    );
  };

  isStatic = () => !this.tokens?.refreshable;

  private get currentTokens() {
    if (!this.tokens) {
      throw new Error(`Can't get token because token provider isn't set`);
    }

    return this.tokens;
  }

  private loadTokenWithRetries = async (provider: () => Promise<string>) => {
    this.logger.info('Loading a new token');

    for (let attempt = 1; ; attempt++) {
      try {
        return await provider();
      } catch (e) {
        if (attempt === MAX_TOKEN_PROVIDER_ATTEMPTS) {
          throw new Error(
            `Stream error: tried to get token ${attempt} times, but it failed with ${e}. Check your token provider`,
            { cause: e },
          );
        }
        await sleep(1000);
      }
    }
  };

  /** Rejects with the error of `loadTokenWithRetries`, not with the socket's wrapper around it. */
  private unwrapProviderError = async (token: Promise<string>) => {
    try {
      return await token;
    } catch (e) {
      if (
        e instanceof CoordinatorSocketError &&
        e.kind === 'token-provider' &&
        e.cause instanceof Error
      ) {
        throw e.cause;
      }
      throw e;
    }
  };
}
