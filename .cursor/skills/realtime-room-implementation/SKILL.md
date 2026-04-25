---
name: realtime-room-implementation
description: Implements or reviews realtime room behavior for Retro Room. Use when working on Supabase presence, avatar movement, room sync, votes, timers, actions, or cross-client state.
---

# Realtime Room Implementation

## State Split

Use presence channels for:
- Avatar coordinates.
- Online/offline state.
- Emoji reactions.
- Other transient room effects.

Persist in the database:
- Rooms and room settings.
- Participants and facilitator role.
- Templates, columns, notes, votes.
- Timers, phases, action items.
- Music options and music votes.

## Implementation Rules

1. Throttle local movement broadcasts to about 8-12 updates per second.
2. Interpolate remote avatar movement client-side.
3. Keep map collision local unless server authority becomes necessary.
4. Avoid database writes for high-frequency movement or reaction frames.
5. Handle reconnects by restoring durable room state from the database and current positions from presence.
6. Keep room permissions simple first: creator/facilitator can control phases, reveal, lock voting, and export.

## Verification

- Simulate at least two participants when practical.
- Confirm durable state survives reload.
- Confirm transient avatar state does not create database write load.
- Run `npm run build` after code changes.
