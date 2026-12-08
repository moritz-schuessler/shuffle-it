import { createAuthClient } from 'better-auth/react';

const authClient = createAuthClient();

class SpotifyAccessTokenError extends Error {
  constructor(cause?: unknown) {
    super('Could not get a valid Spotify access token', { cause });
    this.name = 'SpotifyAccessTokenError';
  }
}

const signInWithSpotify = () => {
  return authClient.signIn.social({
    provider: 'spotify',
    callbackURL: '/',
    errorCallbackURL: '/',
  });
};

// Only these failures can be resolved by signing in again; rate limits or
// server errors must not trigger a redirect to Spotify.
const signInRequiredCodes = ['FAILED_TO_GET_ACCESS_TOKEN', 'ACCOUNT_NOT_FOUND'];

const fetchSpotifyAccessToken = async () => {
  const { data, error } = await authClient.getAccessToken({
    useAccountCookie: true,
  });

  if (error) {
    const requiresSignIn =
      error.status === 401 || signInRequiredCodes.includes(error.code ?? '');

    if (requiresSignIn) {
      throw new SpotifyAccessTokenError(error);
    }

    throw new Error(`Failed to get Spotify access token (${error.status})`, {
      cause: error,
    });
  }

  if (!data?.accessToken) {
    throw new SpotifyAccessTokenError();
  }

  return data.accessToken;
};

// Concurrent callers share one request so parallel refreshes cannot
// invalidate each other's rotated refresh token.
let pendingAccessToken: Promise<string> | null = null;

const getSpotifyAccessToken = () => {
  pendingAccessToken ??= fetchSpotifyAccessToken().finally(() => {
    pendingAccessToken = null;
  });

  return pendingAccessToken;
};

export {
  authClient,
  getSpotifyAccessToken,
  signInWithSpotify,
  SpotifyAccessTokenError,
};
