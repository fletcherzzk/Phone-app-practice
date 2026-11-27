
## Overview

<!-- Brief description of the app, its purpose, and target audience. -->
Chess clock app
Build an app that simulates a chess clock, allowing two chess players to use phones for timing.
The app provides a simple digital chess clock with customizable time controls.

The app should have 2 screens:
Screen1 is the chess clock 
Screen 2 is the settings page


## Core Features

<!-- List the main features of the app. -->
For the chess clock screen:
1. Two independent countdown timers, one for black and one for white
2. Players tap their own clock after completing a move to gain additional time and start the opponents timer.
3. There are buttons for Start, pause, resume, and reset the game.
4. Automatically stop the game when either player's time reaches zero and hold the display until reset is pressed
5. The two timer areas should occupy approximately 90% of the available content area, with controls placed in a compact section so that the players won't accidentally touch the buttons when tapping their timers.


For the settings screen:
1. Customizable initial time and Fischer increment (seconds added after each completed move).
2. Save time control settings locally so they persist after restarting the app.

## User Roles

<!-- Define the types of users and their permissions. -->

Two chess players operating the chess clock and switch turns. Buttons shared by both players
When in the settings screen, the user can configure thee clock.  

## Screens & Navigation

<!-- Describe the main screens and how users navigate between them. -->

The app should have 2 screens:
Screen1 is the chess clock 
Screen 2 is the settings page.

Navigation:
Chess clock screen is the main screen, when the clock is not started. Show a configuration button to navigate to the settings screen.
Settings screen: Return to Clock Screen after saving

## Data Model

<!-- Define the key entities and their relationships. -->
Entry 1: TimeControl
1. initialTime: number — Starting time in seconds for each player.
2. increment: number — Fischer increment in seconds.
They should be Stored locally using AsyncStorage.

Entry 2: GameState
1. whiteRemaining: number — White's remaining time in seconds.
2. blackRemaining: number — Black's remaining time in seconds.
3. activePlayer: "white" | "black" | null.
3. status: "ready" | "running" | "paused" | "finished".
4. lastTimestamp: number — Timestamp used to calculate elapsed time.

## API & Backend

Nothing required

## Design & Branding

Color palette: Black, white, and neutral gray, with a contrasting highlight for the active timer.

Typography: Large, easily readable timer digits with clear labels and controls. Buttons should be small.

Style direction: Minimalist chess-clock interface with large touch targets suitable for two players sharing one phone.

## Platform Targets
iOS

## Notifications & Background Tasks

None.

## Offline Behavior

The application works completely offline. Saved time control settings remain available without an internet connection.

## Analytics & Monitoring

No user analytics or external monitoring services are required.

## Constraints & Non-Goals

1. Exactly two players.
2. No online multiplayer or chessboard functionality.
3. No user accounts or cloud synchronization.
4. No game history or saved unfinished games.
5. Settings cannot be changed during an active game without resetting it.
6. Keep the existing Expo SDK version and preserve required project configuration.

## Open Questions

None



### numbered acceptance criteria

1. When the app opens, both clocks display the configured initial time and neither clock is running.
2. Pressing Start begins White's countdown while Black's clock remains unchanged.
3. Tapping White's clock during White's turn stops White's countdown and starts Black's, vise versa. Tapping the inactive player's clock must have no effect on either timer or the current turn.
4. After a completed move, the player who moved receives the configured increment.
5. Pressing Pause stops both countdowns; Resume continues the previously active player's timer. While the game is paused, tapping either player's clock must not switch turns or award increment.
6. Clearly Shows who's current turn it is.
7. When either timer reaches zero, both clocks stop and the app displays which player lost on time.
8. Reset returns both timers to the configured initial time.
10. Saving settings updates the clock configuration.
11. Closing and reopening the app preserves the saved time control settings.
12. Both screens are accessible through visible navigation controls.
13. timers should be arranged vertically on the phone
