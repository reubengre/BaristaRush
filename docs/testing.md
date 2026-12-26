# Verification

Use Node 24. Run npm ci, npm run typecheck, npm run test and npm run build. Run npm run dev for development or npm run preview after building.

Vitest runs in Node without WebGL. physics.test.ts exercises acceleration, speed caps, gravity, sweeps, grace and buffer boundaries, variable jump, spin and stomp. game.test.ts checks clock discard and refresh schedules, logical edges, visibility, listener disposal, state transitions, pause, death, reset, loop ownership and a complete traversal using the shipped geometry.

## Browser checklist

1. Open the local URL in a WebGL 2 browser. Check the console, resize and confirm the canvas fills the viewport. Start a run. Backquote should reveal diagnostics.
2. Walk in both directions and hold Shift. Check speed magnitudes 5 and 8. Compare tapped and held Space near spawn. Jump beneath the canopy at X 4. Feet should stop at Y 1.1.
3. Spin with X, press S in midair and hold it through landing. Check the brief freeze and vertical drop. Jump again without releasing S and check for no repeated stomp.
4. Pause during a jump. Verify frozen tick, pose and timer. Resume by button or Escape. Switch tabs and return. Check that play remains paused until resumed.
5. Walk right into the gap. Check death and press R. Repeat during play and pause. Verify spawn, camera, zeroed run time, cleared keys and a single response per Escape press.
6. Hold right at walking speed. Start a full jump around X 9, land across the gap and walk into the wall at X 17. Jump up the wall and the next step, releasing and pressing jump again between jumps. Drop to the lower street and reach the cup sign. Verify a single completion, frozen time and a fresh run on restart.
7. Compare the GDD against the starting branch with git diff main -- BaristaRush.md.
