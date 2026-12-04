# Stream Feeds for JavaScript, React and React Native

Bring users together through personalized feeds, threaded discussions, and real-time updates that make every interaction feel meaningful.

## Quick Links

- [Register](https://getstream.io/chat/trial/) to get an API key for Stream Feeds
- [AI Agent Skills](#build-with-ai-agents) for Claude Code, Cursor, and Codex
- [MCP Server](https://mcp.getstream.io/mcp)
- [React SDK](./packages/react-sdk#official-react-sdk-for-steram-feeds)
- [React Native SDK](./packages/react-native-sdk#official-react-native-sdk-for-stream-feeds)
- [JavaScript SDK](./packages/feeds-client#official-plain-js-sdk-and-low-level-client-for-stream-feeds)
- [React sample apps](#react-demo-app)
- [React native sample app](./sample-apps/react-native/ExpoTikTokApp/#expo-tiktok-sample-app)
- [Docs](https://getstream.io/activity-feeds/docs/)

## What is Stream?

Stream allows developers to rapidly deploy scalable feeds, chat messaging and video with an industry leading 99.999% uptime SLA guarantee.

Stream's Activity Feed V3 SDK enables teams of all sizes to build scalable activity feeds. The best place to get started is to follow one of the tutorials:

- [React tutorial](https://getstream.io/activity-feeds/sdk/react/)
- [React Native tutorial](https://getstream.io/activity-feeds/sdk/react-native/)

## Current Version

**v1** is the current major version of the React SDK (`@stream-io/feeds-react-sdk`) and the React Native SDK (`@stream-io/feeds-react-native-sdk`), and **v2** of the JavaScript client (`@stream-io/feeds-client`). They support Activity Feeds V3. Read the documentation for [React](https://getstream.io/activity-feeds/docs/react/), [React Native](https://getstream.io/activity-feeds/docs/react-native/) or [JavaScript](https://getstream.io/activity-feeds/docs/javascript/), and find the latest release of each package on the [releases page](https://github.com/GetStream/stream-feeds-js/releases).

Newer features include:

- **Polls** in activities
- **Pinned activities**
- **Stories**
- **Bookmarks** and bookmark folders
- **Notification feeds**
- **Collections**: enrich activities with shared data
- **Activity feedback**: hide activities or show fewer like them
- **Scheduled activities**

## Build with AI Agents

If you build with an AI coding agent, our [agent skills](https://getstream.io/agent-skills/docs/installation/) teach it how to use these SDKs correctly. Install them once:

```bash
curl -fsSL https://getstream.io/cli.sh | bash
getstream init
```

Then reach for [`/stream-react`](https://getstream.io/agent-skills/docs/skills/stream-react/) for web, or [`/stream-react-native`](https://getstream.io/agent-skills/docs/skills/stream-react-native/) for React Native and Expo:

```
/stream-react scaffold a Next.js app with a following feed and an activity composer
/stream-react-native add a Stream Feeds timeline with comments to my Expo app
```

Each skill can scaffold a new app with the SDK wired up, add Feeds to an app you already have, audit an existing integration, or migrate between SDK major versions. There is also [`/stream-docs`](https://getstream.io/agent-skills/docs/skills/stream-docs/) for looking up any Stream SDK method or hook against the live documentation. Works with Claude Code, Cursor, Codex, and any other agent that reads the universal `.agents` location.

## 👩‍💻 Free for Makers 👨‍💻

Stream is free for most side and hobby projects. To qualify, your project/company needs to have < 5 team members and < $10k in monthly revenue. Makers get $100 in monthly credit for feeds for free.

## 💡 Supported Features 💡

Here are some of the features we support:

- **For-You feed**: Most modern apps combine a “For You” feed with a regular “Following” feed. With activity selectors you can:
  - surface popular activities
  - show activities near the user
  - match activities to a user’s interests
  - mix-and-match these selectors to build an engaging personalized feed.
- **Comments**: Voting, threading, images, URL previews, @mentions & notifications. Basically all the features of Reddit style commenting systems.
- **Advanced feed features**: Activity expiration • visibility controls • feed visibility levels • feed members • bookmarking • follow-approval flow • stories support.
- **Activity filtering**: Filter activity feeds with almost no hit to performance
- **Search & queries**: Activity search, **query activities**, and **query feeds** endpoints.
- **Modern essentials**: Permissions • OpenAPI spec • GDPR endpoints • realtime WebSocket events • push notifications • “own capabilities” API.

## React demo app

Deployed version: https://feeds-react-tutorial-getstreamio.vercel.app/

Prerequisites:

- Install dependencies: `yarn`
- Build React SDK: `yarn build:client` and `yarn build:react-sdk`
- Create a `.env` file in `sample-apps/react-demo`:

```
NEXT_PUBLIC_API_KEY=your_api_key_here
API_SECRET=your_API_secret
```

After the above steps run the following command in `sample-apps/react-demo`:

```
yarn dev
```

You can provide `user_id=<user id>` query param when opening the app, or provide nothing, and let the application generate a user for you.

### Embedding

The demo can be iframed. Every load without a `user_id` creates a fresh user, which on a multi-page host site would throw the demo away each time the visitor navigates away and comes back. To resume it instead, store the session the demo hands you and pass it back on the next load:

```js
const key = 'stream-feeds-demo-session';
const session = sessionStorage.getItem(key);
iframe.src = 'https://<host>/home' + (session ? `?session=${session}` : '');

window.addEventListener('message', (event) => {
  if (event.source !== iframe.contentWindow) return;
  if (event.data?.source !== 'stream-feeds-demo') return;

  if (event.data.type === 'session') {
    sessionStorage.setItem(key, event.data.session);
  }
  if (event.data.type === 'ready') {
    // Connected and painted: hide your loader, fade the iframe in
  }
});
```

The demo posts `{ source: 'stream-feeds-demo', type: 'session', session }` as soon as its user is seeded, before it even connects, so a stored session always stands for a fully seeded user. A load with a valid session is redirected to the same page with that user's `user_id`, creating nothing and calling Stream for nothing. `{ source: 'stream-feeds-demo', type: 'ready' }` follows once the home page has rendered its content in place of the loading skeleton, so embed `/home`. A host that attached its listener late can post `{ source: 'stream-feeds-demo', type: 'ready?' }` to the iframe to get both messages again. The message types live in `sample-apps/react-demo/app/utility/embed.ts`.

The session is a signed JWT (the key is derived from `API_SECRET`, so there is nothing extra to configure), re-issued on every load and expiring 24 hours after the last one. A session that does not verify (tampered with, issued by another environment, expired) is ignored: that load creates a fresh user and posts a new session to store. Treat sessions as secrets, since anyone holding one opens the demo as that user, exactly like the `user_id` param. When both params are present `user_id` wins. `sessionStorage` scopes the demo to the tab; `localStorage` also survives closing it.

A minimal host page is served at `/embed-example.html`.

## Test Data Generator

The `test-data-generator` directory contains scripts to populate your Stream Feeds app with sample data for testing and development purposes.

### Setup

1. Create a `.env` file in `test-data-generator/` with your credentials:

```
STREAM_API_KEY=<Stream API key>
API_SECRET=<Stream API secret>
API_URL=<Optional, Stream API URL>
```

2. Install dependencies: `yarn` (from the repository root)

### Typical use-case

Run these scripts in the following order from `test-data-generator` folder:

```bash
yarn create-users
yarn create-follows
# Optional, for hashtag feeds (run before create-posts when using --features hashtags).
yarn create-hashtag-group
# Adjust what features you need
yarn create-posts --features link,hashtags,attachment,mention,poll,reaction,comment,bookmark,repost
# Optional, only useful if you have story feeds
yarn create-stories
# Optional, if you want premium posts too
yarn create-premium-membership
yarn create-premium-members
yarn create-premium-posts
# Optional, adds 4 location-tagged posts (2 Amsterdam, 2 Boulder) with fun facts
yarn create-location-posts
```

### Available Scripts

Run these commands from the `test-data-generator/` directory:

| Script                    | Command                          | Description                                                                                                                                                                                   |
| ------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create Users              | `yarn create-users`              | Creates users and their feeds                                                                                                                                                                 |
| Create Follows            | `yarn create-follows`            | Sets up follow relationships between users                                                                                                                                                    |
| Create Posts              | `yarn create-posts`              | Generates sample activities/posts                                                                                                                                                             |
| Create Stories            | `yarn create-stories`            | Creates sample stories                                                                                                                                                                        |
| Create hashtag group      | `yarn create-hashtag-group`      | Creates `hashtag` feed group (current_feed selector, public default visibility) and the `hashtag:getstream_io` feed with public visibility (for use with the `hashtags` create-posts feature) |
| Download Images           | `yarn download-images`           | Downloads sample images for posts                                                                                                                                                             |
| Create premium membership | `yarn create-premium-membership` | Creates `premium` membership level                                                                                                                                                            |
| Create premium members    | `yarn create-premium-members`    | Adds premium members to randomly selected user feeds                                                                                                                                          |
| Create premium posts      | `yarn create-premium-posts`      | Updates a few posts of user feeds with premium members to `premium` members only                                                                                                              |
| Create location posts     | `yarn create-location-posts`     | Creates 4 activities (2 for Amsterdam, 2 for Boulder, CO) with location (lat, lng) and fun-fact text, added to randomly selected users' user feeds                                            |

### Create Posts Feature Flags

The `create-posts` script supports a `--features` flag to control which features are included in the generated posts:

```bash
yarn create-posts --features <feature1,feature2,...>
```

**Available features:**

| Feature      | Description                                                                                                                |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `link`       | Adds random URLs to posts                                                                                                  |
| `hashtags`   | When used with `link`: adds `#getstream_io` to text and `hashtag:getstream_io` to feeds (run `create-hashtag-group` first) |
| `attachment` | Uploads and attaches 1-3 images to posts                                                                                   |
| `mention`    | Adds @mentions to other users                                                                                              |
| `poll`       | Creates and attaches polls to posts                                                                                        |
| `reaction`   | Adds 1-5 reactions from random users                                                                                       |
| `comment`    | Adds 1-5 comments from random users                                                                                        |
| `bookmark`   | Bookmarks posts by random users                                                                                            |
| `repost`     | Creates reposts of existing activities                                                                                     |

**Examples:**

```bash
# Create basic posts without any features
yarn create-posts

# Create posts with polls and reactions
yarn create-posts --features poll,reaction

# Create posts with links and hashtags (run create-hashtag-group first)
yarn create-posts --features link,hashtags

# Create posts with all content features
yarn create-posts --features link,hashtags,attachment,mention,poll,reaction,comment,bookmark,repost
```

> Note: Each feature has a probability of being included (not every post will have every enabled feature). Link and attachment are mutually exclusive per post. The `hashtags` feature only applies when a link is added to a post.

### Create location posts

The `create-location-posts` script creates 4 activities and adds each to a randomly selected user's user feed:

- **2 for Amsterdam** — `location`: lat `52.3676`, lng `4.9041`; text is a fun fact about Amsterdam.
- **2 for Boulder, Colorado** — `location`: lat `40.015`, lng `-105.2705`; text is a fun fact about Boulder.

Each activity has `location` set (lat, lng) and post text set to a fun fact about the city. If present, one image per post is read from `test-data-generator/images/location/amsterdam/` or `test-data-generator/images/location/boulder/` (`.jpg`, `.jpeg`, or `.png`), uploaded to Stream, and attached to the activity. Run after `create-users` (and optionally after `create-posts`).

### Download Images flags

The `download-images` script downloads 100 sample images (from picsum.photos) into `test-data-generator/images/`. By default it skips images that already exist.

| Flag                           | Description                                                                                                                     |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| `--replace=N` or `--replace N` | Force re-download of specific image(s). `N` can be a single index (1–100) or comma-separated indices (e.g. `--replace=1,5,10`). |

**Examples:**

```bash
# Re-download only image 42
yarn download-images --replace=42

# Re-download images 1, 5 and 10
yarn download-images --replace 1,5,10
```

## Local Setup

### Prerequisites

You'll need to have [node 24](https://nodejs.org/en/download) installed on your computer (see `.nvmrc`)

### Install dependencies

In the repository root run the following command to install all dependencies of all packages in this monorepo:

```
yarn
```

### Build and run JS client

```
cd packages/feeds-client
yarn build
# or
yarn start
```

## Contributing

Using AI assistants (Claude Code/Cursor/Codex/Copilot):
See [AGENTS.md](./AGENTS.md) about repository and project structure, architecture, and contribution guides.
To have an agent integrate these SDKs into your own app, see [Build with AI Agents](#build-with-ai-agents).
