import { betterAuth } from 'better-auth';

const requireEnv = (name: string) => {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable ${name}`);
  }

  return value;
};

const scope = [
  'user-read-private',
  'user-read-email',
  'user-library-read',
  'user-modify-playback-state',
  'user-read-playback-state',
  'playlist-read-private',
  'playlist-modify-private',
];

// Without a database Better Auth runs stateless: session and Spotify tokens
// live in encrypted cookies.
const auth = betterAuth({
  session: {
    expiresIn: 60 * 60 * 24 * 30,
  },
  socialProviders: {
    spotify: {
      clientId: requireEnv('SPOTIFY_ID'),
      clientSecret: requireEnv('SPOTIFY_SECRET'),
      scope,
    },
  },
});

export default auth;
