# Retro Room Product And Architecture Plan

## Product Direction

Build a browser-based 2D retro room where each participant joins as a small avatar, walks around a cozy office map, and interacts with retro objects. The retro should still complete the normal Scrum retrospective workflow, but the room, avatar presence, and lightweight game interactions make it feel social and playful.

Recommended positioning: **a fun async-friendly retro room, not a video meeting replacement**. No voice/video keeps cost, privacy, and complexity low.

## Recommended MVP Scope

Include the full requested feature set, but keep each feature simple in version 1:

- Realtime room with named participants, avatar selection, movement, and presence.
- Top-down pixel-art office map inspired by Gather.town, with collision zones and interactable objects.
- Main retro board with three default columns: `Went Well`, `Could Be Better`, `Improvements`.
- Sticky notes that can be created from the board or by picking up a post-it object in the room.
- Anonymous or named notes, depending on room settings.
- Dot voting for notes, with optional max votes per participant.
- Action items created from notes or manually added during discussion.
- Timer controls for writing, grouping, voting, and discussion phases.
- Emoji reactions above avatars, such as thumbs up, heart, question, or confetti.
- Phase-based room visual states, such as the main board glowing during voting.
- Retro templates beyond the default three columns: `Start/Stop/Continue`, `Mad/Sad/Glad`, and `4Ls`.
- Background music voting using a curated list of YouTube live streams, embedded client-side.
- End-of-retro summary export to Markdown, CSV, Jira text, or Linear/GitHub issue draft.
- Basic facilitator controls: start phase, lock voting, reveal notes, reset timer, export summary.

## Suggested Extra Features

Add a few playful touches that do not add much infrastructure cost:

- Small interaction zones: coffee machine, couch, board, music corner, action-item desk.
- Icebreaker prompt area for the first two minutes of the retro.
- Optional room themes, for example office, campfire, lounge, or garden.

## Architecture Recommendation

Use a mostly serverless stack with hosted realtime instead of running a custom game server.

Recommended stack:

- **Frontend:** React, hosted on Vercel, Netlify, or Cloudflare Pages.
- **2D Room Rendering:** Start with lightweight React/CSS for the prototype, then move to Phaser or PixiJS if map complexity grows.
- **Realtime And Database:** Supabase is the simplest low-cost option because it gives Postgres, anonymous auth, row-level security, and realtime channels in one service.
- **State Model:** Persist important retro data in Postgres; use ephemeral realtime channels for avatar positions and transient reactions.
- **Music:** Store a curated list of YouTube live stream IDs and let users vote. Embed the selected stream locally per client.
- **Assets:** Use open/commercial pixel-art packs or custom generated tiles, keeping licensing clear.

```mermaid
flowchart TD
    BrowserClient["Browser Client"] --> GameLayer["2D Room Layer"]
    BrowserClient --> RetroUI["Board, Notes, Votes, Timers"]
    GameLayer --> PresenceChannel["Realtime Presence Channel"]
    RetroUI --> RealtimeData["Realtime Board Updates"]
    RetroUI --> Database["Postgres Database"]
    PresenceChannel --> RealtimeService["Supabase Realtime"]
    RealtimeData --> RealtimeService
    Database --> RealtimeService
    RetroUI --> YouTubeEmbed["YouTube Music Embed"]
```

## Core Data Model

Keep the model small and stable:

- `rooms`: room name, template, settings, current phase, active timer, selected music.
- `participants`: display name, avatar, room id, facilitator flag.
- `columns`: room id, title, order.
- `notes`: room id, column id, author id, text, position/order, grouped parent id, revealed state.
- `votes`: note id, participant id, vote count.
- `actions`: room id, source note id, text, owner, due date, completed state.
- `music_options`: room id, title, youtube live stream id/url.
- `music_votes`: music option id, participant id.

Avatar coordinates do **not** need durable storage unless you want users to rejoin at their previous location. Broadcast them through realtime presence instead.

## Realtime Design

Avoid treating this like a multiplayer game server. The app only needs social presence, not physics accuracy.

- Clients send movement updates at a throttled rate, around 8-12 updates per second.
- Other clients interpolate avatar positions for smooth movement.
- The client handles local collision with the map.
- Realtime presence tracks who is online, avatar metadata, and current coordinates.
- Board, timer, votes, actions, and music state are persisted and broadcast through database changes.

This keeps cost low because the heaviest traffic, avatar movement, is ephemeral and does not write to the database.

## User Flow

1. Facilitator creates a retro room and chooses a template, timer defaults, vote count, and YouTube live stream options.
2. Participants join by link, enter a display name, choose an avatar, and spawn in the office.
3. Everyone explores briefly, then the facilitator starts the writing phase.
4. Participants interact with post-it areas or the main board to add notes.
5. Notes are revealed, grouped, discussed, and voted on.
6. Top-voted notes become discussion topics and action items.
7. The retro ends with an exportable summary for Markdown, CSV, Jira, Linear, or GitHub follow-up.

## MVP Build Phases

1. **Prototype Room:** static map, avatar selection, local movement, collision, interactable board object.
2. **Realtime Presence:** join room, show participants, broadcast movement, online/offline state.
3. **Retro Board And Templates:** create notes, support default templates, realtime updates, reveal/hide mode.
4. **Voting And Actions:** dot voting, sort by votes, create actionables from notes.
5. **Timer And Phases:** facilitator controls, room phase state, visible countdown, phase-based lighting/board glow.
6. **Music Voting:** curated YouTube live stream options, voting, selected embed.
7. **Export And Integrations:** summary export to Markdown, CSV, Jira text, Linear/GitHub issue draft.
8. **Polish:** pixel-art map, emoji reactions, onboarding, mobile/tablet guardrails.

## Key Product Decisions

- Use room links without requiring accounts for the first version.
- Give facilitator controls to the room creator, with a simple claim/reassign option later.
- Start with desktop-first support. Mobile can be read-only or board-only in MVP because game-style movement is awkward on phones.
- Use a curated asset style rather than direct Gather.town assets to avoid licensing issues.
- Keep YouTube music as client-side live stream embeds; do not proxy or store audio.

## Main Risks

- Realtime avatar traffic can get noisy if every keypress writes to the database. Keep movement in presence channels only.
- Pixel-art polish can consume time. Use a good asset pack first, then customize.
- YouTube autoplay behavior varies by browser. Treat music as opt-in per participant, with the voted track shown as the recommended room track.
- Facilitator controls need clear permissions, especially around deleting notes, ending voting, and exporting results.
