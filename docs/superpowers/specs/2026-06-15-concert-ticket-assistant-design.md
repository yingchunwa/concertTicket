# Concert Ticket Assistant Design

Date: 2026-06-15
Status: Draft for user review

## Goal

Build a Windows desktop assistant that helps the user buy acceptable concert tickets faster than manual operation. The first validated use case is tracking concerts for an artist such as Jolin Tsai and assisting purchase on Damai.

The product does not promise guaranteed ticket acquisition. Its core value is moving decisions and repetitive actions before the ticket sale starts, then executing the approved strategy quickly in a real browser while leaving sensitive or platform-protected steps to the user.

## First Version Scope

The first version includes:

- Artist tracking for one or more keywords, starting with "Jolin Tsai" / "蔡依林".
- Concert record management: city, venue, date, sale time, platform, and ticket link.
- Sale countdown and local reminders.
- Purchase intent configuration: cities, dates, sessions, ticket tiers, budget, quantity, and attendee priority.
- A normal form-based priority setup for common users.
- A lightweight advanced rule editor or generated-rule preview for special preferences.
- A candidate queue generated before sale time.
- A Damai adapter that uses a real browser session to assist page operations.
- Human takeover points for login, CAPTCHA, slider verification, queue/waiting room, final order submission, and payment.

The first version excludes:

- Bypassing CAPTCHA, slider verification, queue systems, or risk controls.
- High-frequency request pressure or hidden API abuse.
- Automatic payment.
- Guaranteed ticket success.
- Full adaptation for every mainstream platform in the initial release.

## User Experience

The user configures an artist and purchase intent before sale time. For example:

- Artist: 蔡依林
- Cities: Shanghai > Hangzhou > Nanjing
- Date preference: Saturday first, or specific dates first
- Ticket tiers: 980 > 780 > 580
- Budget: 500-1000
- Quantity: 2
- Attendees: selected saved attendees in priority order
- Platform: Damai for the first version

Before sale time, the assistant reminds the user to open the browser, log in to Damai, and verify that attendee information is available. The assistant can open the configured ticket page early and inspect visible page state.

At sale time, the assistant attempts the precomputed candidate queue in order. It selects the highest-ranked available combination it can operate on safely, then stops for manual action whenever the platform requires human confirmation or protected verification.

## Priority Model

"Suitable ticket" is defined by a scoring and filtering model, not by a single fixed ticket tier.

Hard filters:

- Price must be within the configured budget.
- Quantity must match the required number of tickets.
- Required attendees must be available.
- Unsupported or unavailable combinations are skipped.

Priority dimensions:

- City order
- Date order
- Session order
- Ticket tier order
- Budget preference
- Quantity availability
- Attendee availability

The form generates an ordered candidate queue such as:

1. Shanghai, Saturday, 980, 2 tickets
2. Shanghai, Saturday, 780, 2 tickets
3. Shanghai, Friday, 980, 2 tickets
4. Hangzhou, Saturday, 980, 2 tickets
5. Hangzhou, Saturday, 780, 2 tickets

The advanced rule layer should remain lightweight in the first version. It should help express special cases such as "prefer Shanghai if 980 or 780 is available, otherwise try Hangzhou Saturday 980." It should not execute arbitrary user scripts.

## Architecture

The app is organized around platform-independent business logic and platform-specific adapters.

Recommended first implementation stack:

- Desktop shell: Electron
- UI: React + TypeScript
- Browser automation: Playwright with a persistent Chromium/Chrome profile
- Local data: SQLite through a small repository layer
- Notifications: in-app reminders first, then native Windows notifications
- Rule configuration: form-first setup with editable generated queue preview; constrained advanced rules can be added after the queue model is stable

### Modules

`Tracker`

Tracks artist and concert information. In the first version, it may support manual ticket-link binding plus simple source records. Later it can expand into platform search and monitoring.

`Reminder`

Handles countdowns, pre-sale preparation reminders, and local desktop notifications.

`TicketIntent`

Stores the user's desired purchase configuration, including artist, cities, dates, sessions, ticket tiers, budget, quantity, attendees, and platform.

`RuleEngine`

Converts the form configuration and optional advanced rules into an ordered candidate queue. This module should be independent from Damai so it can be reused for other platforms.

`PlatformAdapter`

Defines a common interface for ticket platforms. Each adapter knows how to open a page, read visible sale state, select a session, select a ticket tier, select quantity, select attendees, and advance to the next step.

`DamaiAdapter`

The first implementation of `PlatformAdapter`. It operates through a real browser page and avoids protected or prohibited actions.

`BrowserController`

Owns browser startup, persistent profile handling, page navigation, and safe interaction primitives.

`RunSession`

Coordinates one purchase attempt: loads the intent, builds the candidate queue, opens the browser, invokes the adapter, records progress, and exposes pause/resume/manual takeover state.

## Platform Adapter Contract

A platform adapter should expose operations similar to:

- `prepare(context)`: open or attach to the target page.
- `readEventState()`: collect visible event/session/ticket state.
- `canAttempt(candidate)`: decide whether a candidate can be attempted from current page state.
- `attempt(candidate)`: select session, tier, quantity, and attendees when visible and allowed.
- `advanceUntilHumanRequired()`: continue safe page steps until a human checkpoint is reached.
- `getCheckpoint()`: report whether the flow is waiting for login, CAPTCHA, queue, final submit, payment, success, failure, or manual intervention.

This contract lets future adapters implement Maoyan, Piaoxingqiu, Fenwandao, and other platforms without rewriting the decision logic.

## Safety And Compliance Boundaries

The assistant must use a real user-controlled browser session. It must not bypass CAPTCHA, slider verification, queue systems, risk controls, or payment confirmation.

The assistant should stop and clearly show the current state when:

- Login is required.
- Identity verification appears.
- CAPTCHA or slider verification appears.
- A platform queue or waiting room appears.
- The final order submit button is reached.
- Payment is required.
- Page state is unknown or unsupported.

The user remains responsible for final confirmation and payment.

## Error Handling

Expected failures should be first-class states rather than crashes:

- Ticket tier unavailable: try the next candidate.
- Quantity unavailable: skip candidate unless the user allows partial quantity.
- Session sold out: try the next session.
- Page structure changed: stop and request manual takeover.
- Login expired: stop and ask user to log in.
- Verification required: stop and let user complete it.
- Adapter cannot identify page state: record screenshot/log information and pause.

## Data Model

Initial local data can be stored in JSON or SQLite. SQLite is preferable once the app has a real UI because it supports history, multiple intents, and run logs.

Core entities:

- `Artist`: id, names, aliases
- `ConcertEvent`: artistId, city, venue, date, platform, ticketUrl, saleTime
- `TicketIntent`: event filters, priority settings, budget, quantity, attendees, platform
- `Candidate`: resolved city/date/session/tier/quantity combination
- `RunSession`: status, timestamps, selected candidate, checkpoints, error messages
- `PlatformAccountState`: platform name, browser profile path, last login check time

Sensitive data such as passwords should not be stored by the app. Login state should live in the browser profile.

## UI Direction

The first desktop UI should prioritize speed and clarity over decoration.

Primary screens:

- Dashboard: upcoming watched concerts and sale countdowns.
- Artist Watch: tracked artist keywords and matched events.
- Event Detail: platform links, sale time, ticket tiers, and reminders.
- Purchase Intent: form-based priority setup plus generated candidate queue preview.
- Run Console: browser/session status, current candidate, current checkpoint, pause/resume/manual takeover controls.
- Settings: browser profile path, notification settings, platform adapter status.

## Testing Strategy

Unit tests:

- RuleEngine candidate ordering.
- Budget and quantity filtering.
- Advanced rule parsing for supported rule types.
- PlatformAdapter contract behavior using mocked page state.

Integration tests:

- BrowserController can open a controlled test page.
- DamaiAdapter-like selectors can operate against local fixture pages.
- RunSession correctly pauses at human checkpoints.

Manual verification:

- Open a real browser profile.
- Confirm login state is detected through visible page state.
- Confirm the app stops at protected verification and final payment steps.

## Rollout Plan

Phase 1: Product skeleton and local storage.

Phase 2: RuleEngine and purchase intent candidate queue.

Phase 3: Desktop UI for event and intent configuration.

Phase 4: BrowserController with persistent browser profile.

Phase 5: DamaiAdapter against controlled fixtures.

Phase 6: Damai real-page validation with manual checkpoints.

Phase 7: Expand tracking sources and add additional platform adapters.

## Implementation Defaults

The first implementation should use Electron, React, TypeScript, Playwright, and SQLite. This keeps the app Windows-friendly, gives the UI a normal desktop shape, and keeps browser automation close to the JavaScript/TypeScript platform adapter code.

The advanced rule experience should start as an editable generated queue preview. A richer constrained rule DSL can come later after the candidate model and Damai adapter are stable.

Damai is the first platform adapter. Other mainstream platforms should be added through the same adapter contract after the first purchase-assist flow is validated.
