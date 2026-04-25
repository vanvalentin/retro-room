---
name: design-retro-feature
description: Designs or changes Retro Room product features. Use when adding game interactions, retro board behavior, facilitator controls, templates, voting, timers, music, or action item workflows.
---

# Design Retro Feature

## Workflow

1. Confirm the feature supports the retro workflow: write, group, vote, discuss, or create action items.
2. Decide whether the feature is room-only, board-only, facilitator-only, or participant-facing.
3. Check the realtime cost:
   - Ephemeral: avatar movement, presence, reactions, hover-like effects.
   - Persistent: notes, votes, actions, timers, phases, music votes, room settings.
4. Preserve no voice/video and low-infra constraints.
5. Add or update export behavior if the feature affects retro outcomes.
6. Keep Gather-style visuals original and license-safe.

## Acceptance Checklist

- Feature has a clear retro purpose.
- Facilitator controls are explicit when needed.
- Anonymous notes remain anonymous.
- The UI still works desktop-first.
- `npm run build` passes after implementation.
