### What your app does and why you chose this idea 
The app provides a simple digital chess clock with customizable time controls.

Why I chose this idea:
There was a chess tournament at CMU where we ran out of real check clocks, so we have to use our phones.
Digital chess clock is a good situation where we really need a phone app.


### A description of each screen and what the user can do on it:
Screen 1: simple digital chess clock, allowing two chess players to use phones for timing. 

Two chess players operate the chess clock and switch turns. start/reset/pause buttons are shared by both players. Tapping White's clock during White's turn stops White's countdown and starts Black's, vise versa. After a completed move, the player who moved receives the configured increment.

When either timer reaches zero, both clocks stop and the app displays which player lost on time.


Screen 2: the settings page
This page allows:
1. Customizable initial time and Fischer increment (seconds added after each completed move).
2. Save time control settings locally so they persist after restarting the app.


### How to set up and run the app
Expo SDK version:  ~58.1.0
Expo Router version: ~58.0.33

The app uses Expo SDK 58, with expo set to ~58.1.0 in my-app/package.json.


To run the app:
Install Node.js and npm, then run these commands from the project’s root folder:
cd my-app
npm.cmd install
npm.cmd start

To open the app:
- iPhone: Use an Expo Go version compatible with SDK 58 and scan the terminal’s QR code with the Camera app. Keep your phone and computer on the same network.

I used Expo Go app on an iphone 16 plus device to test the app.


### What I learned from the project:
By looking at the review.md, I noticed that AI's ability on testing whether the app works on a real phone is really really limited. The AI basically has no idea of whether it works. 

Also, I was really amazed by expo app, I really like the code architecture of this app and the amazing effect it achieves -- it builds a really good virtual environment for phone app development. This is a really amazing tool. 











### Technical stuff I learn (really helpful)
1 We already have 2 screens now: 
  index.tsx controls the first screen
  explore.tsx controls the second screen

2 React Native is not putting an HTML into our phones
  Instead it does the Rendering using UI components
  So expo router determines the screens shown(in src/app)

3 reusable added "controls" should go to src/constraints and src/components

4 I don't think configuration files should be changed?

5 React compoment works like functions:
  Each react compoment returns a react element, which is an object/data structure,
  which describes what we should have for UI.
  Given the react element object, React interface/library turns this element object into
  real UI on the phones

6 React components can take in parameter, thus a single react component can be reused.

7 React state(use state): (New Idea: declarative programming)
  This enables maintaining local variables in react compoenents and 
  enables UI stuff to know that UI should be recreated when a change happens
  
  Basically React state keeps important state variables in each react component (i.e the state of each component)
  Everytime a component runs, it reads the current state from usestate, and use these values to compute what the
  UI should be, and use a state setter to change React states if changes should happen (event triggered). 
  When React state changes, render components agian, which updates the UI page.

  The process is FETCH State -> compute UI (if no changes)
  IF changes happen, FETCH State -> compute current UI -> setter change states
                 -> FETCH State again (recall components) 
                      -> compute new UI -> change is committed.
  
  In higher level, all compoenents has unique state control for them.
  
  Note: the argument in useState function is the default value when initializing state in remounting
        It is no longer important if the code starts actually runnning.
  
  This demonstrates the idea of decleartive programming.

