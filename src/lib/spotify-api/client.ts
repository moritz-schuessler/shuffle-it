import { z } from 'zod';

import { getSpotifyAccessToken } from '@/lib/auth/auth-client';
import {
  SpotifyApiError,
  SpotifyRateLimitError,
  SpotifySignInRequiredError,
} from '@/lib/spotify-api/errors';
import { errorResponseSchema } from '@/lib/spotify-api/schemas';

const baseUrl = 'https://api.spotify.com/v1';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  query?: Record<string, string | number | undefined>;
  body?: unknown;
}

const buildUrl = (path: string, query: RequestOptions['query'] = {}) => {
  const url = new URL(`${baseUrl}${path}`);

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  }

  return url;
};

const readErrorMessage = async (response: Response) => {
  const parsed = errorResponseSchema.safeParse(
    await response.json().catch(() => null),
  );

  return parsed.success
    ? parsed.data.error.message
    : `Spotify request failed (${response.status})`;
};

const toSpotifyError = async (response: Response) => {
  if (response.status === 429) {
    const retryAfter = Number(response.headers.get('Retry-After'));

    return new SpotifyRateLimitError(
      Number.isFinite(retryAfter) ? retryAfter : null,
    );
  }

  const message = await readErrorMessage(response);

  // Spotify answers 403 "Insufficient client scope" when the token was
  // issued before the app requested new scopes.
  if (
    response.status === 401 ||
    (response.status === 403 && /scope/i.test(message))
  ) {
    return new SpotifySignInRequiredError(message);
  }

  return new SpotifyApiError(response.status, message);
};

async function spotifyRequest<Schema extends z.ZodType>(
  path: string,
  options: RequestOptions & { schema: Schema },
): Promise<z.infer<Schema>>;
async function spotifyRequest(
  path: string,
  options?: RequestOptions,
): Promise<void>;
async function spotifyRequest(
  path: string,
  {
    method = 'GET',
    query,
    body,
    schema,
  }: RequestOptions & {
    schema?: z.ZodType;
  } = {},
) {
  const accessToken = await getSpotifyAccessToken();

  // Playlist contents are polled for changes, so responses must never come
  // from the browser cache.
  const response = await fetch(buildUrl(path, query), {
    method,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    throw await toSpotifyError(response);
  }

  if (!schema) {
    return;
  }

  return schema.parse(await response.json());
}

export default spotifyRequest;
