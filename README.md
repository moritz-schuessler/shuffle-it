# Shuffle-It
> A alternative Spotify-UI that adds functionality to shuffle through Saved Albums

After switching from Apple Music to Spotify I really missed a functionality to shuffle through all my saved Albums. This project solves this problem!

## Environment Variables

To run this project, you will need to add the following environment variables to your .env file
### Spotify

This project requires a id and secret from Spotify. `SPOTIFY_ID`, `SPOTIFY_SECRET`

These can be optained here: [Spotify Dashboard](https://developer.spotify.com/dashboard)

Register `<BETTER_AUTH_URL>/api/auth/callback/spotify` as redirect URI in the Spotify app.

### Better Auth

Better Auth encrypts the session cookies with `BETTER_AUTH_SECRET` and builds callback URLs from `BETTER_AUTH_URL`. See `.env.example` for all variables.

A secret can be generated using:

```bash 
  openssl rand -base64 32
```

Spotify does not accept `localhost` redirect URIs. Use `http://127.0.0.1:3000` for `BETTER_AUTH_URL` and open the app on that address when developing locally.

## Run Locally

Clone the project

```bash
  git clone https://github.com/moritz-schuessler/shuffle-it.git
```

Go to the project directory

```bash
  cd shuffle-it
```

Install dependencies

```bash
  npm install
```

Start the server

```bash
  npm run start
```
