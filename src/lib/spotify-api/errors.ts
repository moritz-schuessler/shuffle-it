// Signing in again can fix these: an expired or revoked session, or a token
// that lacks scopes added after the user signed in.
export class SpotifySignInRequiredError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'SpotifySignInRequiredError';
  }
}

export class SpotifyApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'SpotifyApiError';
  }
}

export class SpotifyRateLimitError extends SpotifyApiError {
  constructor(readonly retryAfterSeconds: number | null) {
    super(429, 'Spotify is rate limiting requests. Please try again shortly.');
    this.name = 'SpotifyRateLimitError';
  }
}
