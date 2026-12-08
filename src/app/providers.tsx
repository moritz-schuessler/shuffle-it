'use client';

import { ReactNode, useState } from 'react';
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  signInWithSpotify,
  SpotifyAccessTokenError,
} from '@/lib/auth/auth-client';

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
  if (!(error instanceof SpotifyAccessTokenError) || isSigningIn) {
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

const createQueryClient = () => {
  return new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: {
        retry: (failureCount, error) =>
          !(error instanceof SpotifyAccessTokenError) && failureCount < 3,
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
