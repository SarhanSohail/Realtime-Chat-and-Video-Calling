# Talkly

A full-stack **MERN** (MongoDB, Express, React, Node.js) real-time chat and video calling
platform.

## Features

- Email/password authentication with secure, httpOnly JWT cookies
- Onboarding flow (bio, language, location, avatar) with editable profile afterward
- Device photo upload for profile pictures (client-side resized/compressed, stored and served
  by the backend — no third-party image host required)
- Friend system: recommended users, send/accept friend requests, friends list, search
- Real-time 1:1 chat (powered by [Stream Chat](https://getstream.io/chat/)) with online/last-seen status
- Chat wallpapers — 5 built-in options plus upload-from-device, persisted per user on the device
- Profile pages for yourself and any friend, reachable from friend cards, recommended users, and posts
- Posts feed — create text/image posts, like and comment on any post, delete your own posts/comments
- 1:1 video calling (powered by [Stream Video](https://getstream.io/video/)) — shared via a chat link
- 1:1 real-time audio calling with proper ringing, accept/reject, mute/unmute, and end-call states
  (Stream Video's ring-call flow), poppable from anywhere in the app while signed in
- Notifications for incoming requests and new connections (visible to both sides of a request)
- Polished light/dark theme with a custom design system; fully responsive with a mobile bottom nav
- Input validation (zod), rate limiting, and security headers (helmet) on every API route
- Automated tests (Vitest) covering validation, security-critical helpers, and key UI behavior
- Route-level code splitting — chat/video code only loads when you actually open them
- Clean separation of concerns: controllers, models, routes, middleware, hooks, reusable components

## Tech Stack

| Layer    | Technology                                              |
|----------|----------------------------------------------------------|
| Frontend | React 18, Vite, React Router, TanStack Query, Tailwind CSS + daisyUI, Stream Chat/Video React SDKs |
| Backend  | Node.js, Express, MongoDB + Mongoose, JWT, bcrypt, zod, helmet, express-rate-limit |
| Realtime | Stream (chat + video infrastructure)                     |
| Testing  | Vitest (both apps), Supertest (API), React Testing Library (components) |

## Project Structure

```
talkly/
├── backend/
│   ├── src/
│   │   ├── config/        # DB connection, Stream client setup
│   │   ├── controllers/   # Route handlers (auth, users, chat, avatar)
│   │   ├── lib/            # JWT helper, logger, avatar URL resolver, zod validators
│   │   ├── middleware/     # auth guard, request validation, rate limiting, error handling
│   │   ├── models/         # Mongoose schemas (User, FriendRequest)
│   │   ├── routes/         # Express routers
│   │   └── server.js       # App entry point
│   ├── test/               # Vitest + Supertest tests (validators, middleware, API)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # Navbar, Sidebar, MobileNav, Layout, Avatar, cards, ErrorBoundary...
│   │   ├── constants/      # Languages, capitalize()
│   │   ├── hooks/          # useAuthUser, useLogin, useSignup, useStreamToken, useUnreadCounts...
│   │   ├── lib/             # axios instance, API request functions, image resize, avatar URL logic
│   │   ├── pages/          # SignUp, Login, Onboarding, Home, Friends, Notifications, Chat, Call, Profile...
│   │   ├── test/            # Vitest setup (jest-dom matchers)
│   │   └── App.jsx / main.jsx
│   ├── .env.example
│   └── package.json
└── package.json            # Convenience root scripts
```

## Prerequisites

- Node.js 18+
- A MongoDB database (local install or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- A free [Stream](https://getstream.io/) account — create an app in the Stream dashboard to get
  your **API Key** and **API Secret** (used for both Chat and Video)

## Setup

### 1. Clone/extract and install dependencies

```bash
npm run install:all
```

This installs dependencies for both `backend/` and `frontend/`. (You can also `cd` into each
folder and run `npm install` individually.)

### 2. Configure environment variables

**Backend** — copy `backend/.env.example` to `backend/.env` and fill in your values:

```
PORT=5001
NODE_ENV=development
SERVER_URL=http://localhost:5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET_KEY=a_long_random_secret_string
STREAM_API_KEY=your_stream_api_key
STREAM_API_SECRET=your_stream_api_secret
CLIENT_URL=http://localhost:5173
LOG_LEVEL=info
```

`SERVER_URL` should be the public URL your backend is reachable at — it's used to build avatar
image links that Stream (and browsers) can fetch directly. In production, set it to your real
deployed backend URL (e.g. `https://api.yourapp.com`).

**Frontend** — copy `frontend/.env.example` to `frontend/.env`:

```
VITE_API_BASE_URL=http://localhost:5001/api
VITE_STREAM_API_KEY=your_stream_api_key
```

> The Stream API **key** is public and safe to expose to the frontend. The Stream API **secret**
> must only ever live on the backend.

### 3. Run in development

In two separate terminals:

```bash
npm run dev:backend    # starts the Express API on http://localhost:5001
npm run dev:frontend   # starts the Vite dev server on http://localhost:5173
```

Open `http://localhost:5173` in your browser.

### 4. Production build

```bash
npm run build   # installs deps and builds the frontend into frontend/dist
npm start        # starts the Express server, which also serves frontend/dist when NODE_ENV=production
```

Make sure `NODE_ENV=production` is set in `backend/.env` for the API to serve the built frontend.

## Testing

Both apps use [Vitest](https://vitest.dev/). Backend tests never require a live database — they
mock Mongoose models to test business logic (duplicate friend-request prevention, accept-request
authorization, etc.) and use Supertest against the real Express app for validation/auth-guard
behavior.

```bash
cd backend && npm test    # validators, avatar URL resolver, middleware, controller logic, API smoke tests
cd frontend && npm test   # pure helpers, component behavior, the logout-always-redirects guarantee,
                           # and App's auth/onboarding route-guard logic (who gets sent where and why)
```

This is a focused suite targeting the app's security-sensitive areas, previously-fixed bugs, and
core business rules (who can send/accept a friend request, who gets redirected where) — not
exhaustive pixel-level end-to-end coverage of every screen.

## API Overview

| Method | Endpoint                                | Description                        | Auth | Rate limited |
|--------|------------------------------------------|-------------------------------------|:----:|:---:|
| GET    | `/api/health`                             | Health check                        |      |  |
| POST   | `/api/auth/signup`                       | Create an account                   |      | ✅ (strict) |
| POST   | `/api/auth/login`                        | Log in                              |      | ✅ (strict) |
| POST   | `/api/auth/logout`                       | Log out                             |      |  |
| GET    | `/api/auth/me`                            | Get the current authenticated user  | ✅ |  |
| POST   | `/api/auth/onboarding`                    | Complete profile onboarding         | ✅ |  |
| PUT    | `/api/auth/profile`                       | Update profile after onboarding     | ✅ |  |
| GET    | `/api/avatars/:id`                        | Serves a user's profile picture     |      |  |
| GET    | `/api/users`                              | Get recommended (non-friend) users  | ✅ |  |
| GET    | `/api/users/friends`                      | Get my friends list                 | ✅ |  |
| POST   | `/api/users/friend-request/:id`           | Send a friend request               | ✅ |  |
| PUT    | `/api/users/friend-request/:id/accept`    | Accept a friend request             | ✅ |  |
| GET    | `/api/users/friend-requests`              | Incoming + accepted requests (both directions) | ✅ |  |
| GET    | `/api/users/outgoing-friend-requests`     | Requests I've sent, still pending   | ✅ |  |
| GET    | `/api/users/:id`                          | Public profile view of any onboarded user | ✅ |  |
| GET    | `/api/chat/token`                         | Get a Stream token for chat/video   | ✅ |  |
| GET    | `/api/posts`                              | Paginated feed of everyone's posts  | ✅ |  |
| POST   | `/api/posts`                              | Create a post (text and/or image)   | ✅ |  |
| DELETE | `/api/posts/:id`                          | Delete your own post                | ✅ |  |
| POST   | `/api/posts/:id/like`                     | Toggle a like on a post             | ✅ |  |
| POST   | `/api/posts/:id/comments`                 | Add a comment to a post             | ✅ |  |
| DELETE | `/api/posts/:id/comments/:commentId`      | Delete your own comment             | ✅ |  |

Every route except `/api/avatars/:id` (which must be publicly fetchable by Stream and `<img>`
tags) and the ones above marked unauthenticated requires a valid session cookie. All routes sit
behind a general rate limiter (300 req / 15 min / IP); signup and login have a stricter limiter
(20 req / 15 min / IP) on top of that to slow down credential-stuffing attempts.

## Notes

- Passwords are hashed with bcrypt before being stored; the password field is never returned by
  the API (`select: false` + explicit stripping).
- Auth is handled via an httpOnly JWT cookie, so tokens aren't accessible to client-side JS.
- Request bodies are validated with zod at the route level before any controller logic runs.
- Video calls are started from inside a chat by clicking "Video Call", which posts a join link
  into the conversation and opens the call in a new tab.
- Audio calls use Stream Video's built-in ring-call flow instead: click the phone icon in a chat,
  the other person sees a full-screen incoming-call overlay (Accept/Reject) wherever they are in
  the app, and once connected both sides get mute/unmute and end-call controls. No new env vars
  are needed — it reuses the same Stream Video credentials as video calling.
- **Chat wallpapers** are stored in the browser's localStorage, keyed per signed-in user — not on
  the backend. That keeps the feature simple (no schema change, no extra requests) but means the
  choice is per-device: it won't follow you to a different browser or computer.
- **Post images** follow the same client-side-compress-then-base64 approach as profile pictures
  (see below), capped server-side at ~1.46MB per image. Unlike avatars, posts accumulate over
  time rather than being overwritten, so this will eat into MongoDB Atlas's free 512MB tier faster
  than avatars alone — worth keeping in mind if posts see heavy use.
- **Likes and comments** are open to any signed-in user, not restricted to the post author's
  friends — matching how the feed itself already works (everyone's posts are visible to everyone,
  not just friends). Only the original author can delete their own post; only a comment's author
  can delete that comment.
- **Profile pictures**: uploaded photos are resized/compressed client-side and stored as base64
  in MongoDB — no cloud storage account required to run this project. Because Stream's WebSocket
  connection rejects any user payload over 5KB, the backend never sends that base64 data to Stream
  directly; instead it hands Stream a link back to `/api/avatars/:id`, which decodes and serves
  the image on request. This keeps setup simple, but for a large-scale production deployment,
  swapping in real object storage (S3, Cloudinary, etc.) behind that same resolver function
  (`backend/src/lib/avatarUrl.js`) would scale better than storing images in MongoDB documents.

## Known Limitations

Being upfront about what this project is (and isn't) ready for:

- **No live-environment CI.** Tests run against mocked models and a real Express app instance,
  but never against a live MongoDB/Stream connection. There's no guarantee-by-construction that
  the schema, indexes, or Stream account configuration are correct — only that the application
  logic behaves correctly given valid inputs from those services.
- **Base64-in-MongoDB image storage is a deliberate simplicity trade-off, not the ideal
  architecture** for a large user base — see the note above. It works, and is capped server-side,
  but real object storage would scale and perform better.
- **Test coverage is targeted, not exhaustive.** It covers auth/validation edge cases, the
  route-guard logic that decides who sees what, and the friend-request business rules — not a
  full end-to-end suite exercising every screen and interaction (e.g. no automated test drives an
  actual chat conversation or video call end-to-end).
- **No CI/CD pipeline** is configured in this repo (e.g. GitHub Actions running tests on push) —
  the test suites exist and pass locally, but nothing currently runs them automatically.
- **Audio calling has not been verified against a live Stream account.** It's built on Stream
  Video's documented ring-call APIs (`call.getOrCreate({ ring: true })`, the `call.ring` client
  event, `useCallStateHooks`), and the code builds and passes all existing tests, but the actual
  ring → accept/reject → connected → mute/unmute → end flow has only been reasoned through against
  Stream's documentation, not click-tested end-to-end in a browser with two real accounts. Test
  this one carefully and report back exactly what breaks (if anything) — the fix is likely to be
  small and targeted once there's a specific error to go on.
