'use client';

import { ReactNode, useState } from 'react';
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { ZodError } from 'zod';

import { signInWithSpotify } from '@/lib/auth/auth-client';
import {
  SpotifyApiError,
  SpotifyRateLimitError,
  SpotifySignInRequiredError,
} from '@/lib/spotify-api/errors';

const reSignInKey = 'last-automatic-sign-in';
const reSignInCooldown = 60_000;

let isSigningIn = false;

const readLastSignIn = () => {
  try {
    return Number(sessionStorage.getItem(reSignInKey) ?? 0);
  } catch {
    // Storage can be unavailable (e.g. blocked site data); treat as no attempt.
    return 0;
  }
};

const writeLastSignIn = () => {
  try {
    sessionStorage.setItem(reSignInKey, String(Date.now()));
  } catch {
    // Without storage only the in-memory guard prevents repeated attempts.
  }
};

// Several queries fail at once when the token is invalid; only the first one
// may start a sign-in, and a failed sign-in must not loop.
const handleError = (error: Error) => {
  if (!(error instanceof SpotifySignInRequiredError) || isSigningIn) {
    return;
  }

  isSigningIn = true;

  if (Date.now() - readLastSignIn() < reSignInCooldown) {
    toast.error('Your Spotify session expired. Please sign in again.');
    return;
  }

  writeLastSignIn();
  signInWithSpotify();
};

// Queries show their own error state; failed actions would otherwise fail
// silently.
const handleMutationError = (error: Error) => {
  handleError(error);

  if (error instanceof SpotifyApiError) {
    toast.error(error.message);
  }
};

// Client errors (except rate limits) and unexpected response shapes fail the
// same way on every retry.
const shouldRetry = (failureCount: number, error: Error) => {
  if (
    failureCount >= 3 ||
    error instanceof SpotifySignInRequiredError ||
    error instanceof ZodError
  ) {
    return false;
  }

  if (error instanceof SpotifyApiError) {
    return error instanceof SpotifyRateLimitError || error.status >= 500;
  }

  return true;
};

const createQueryClient = () => {
  return new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleMutationError }),
    defaultOptions: {
      queries: {
        retry: shouldRetry,
      },
    },
  });
};

const Providers = ({ children }: { children: ReactNode }) => {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

export default Providers;
