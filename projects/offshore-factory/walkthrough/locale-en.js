// Rows follow the control order. Each contains the state key, label, diagram caption,
// ground-line legend and the model observation at that stop.
function puzzle(number, location, title, explanation, poster, steps) {
  const observation = {}, legend = {};
  const states = steps.map(([key, label, caption, route, description]) => {
    observation[key] = description;
    legend[key] = route;
    return [label, caption];
  });
  return {place: 'Puzzle ' + number + ' / ' + location, title, explanation, poster,
    states, observation, legend, solvedLabel: states.at(-1)[0]};
}

export const englishPuzzles = {
  1: puzzle(1, 'Entrance passage', 'Freeze two vents in succession',
    'I placed the freeze beam beside the doorway. One jet falls from the lintel. The next blows across the passage from a bank of pipes. After trying the beam on the first vent, the player has to look in a different direction to find the second.',
    'The overhead vent in the doorway and the sideways vent on the pipes beyond it', [
    ['initial', 'Initial state', 'Two jets block successive parts of the passage.', 'Approach to the first jet', 'Steam pours down across the doorway. Beyond it, a second jet blows sideways from the upright pipes.'],
    ['first-sealed', 'Seal first vent', 'Cross the doorway. The side jet still blocks the passage.', 'From the doorway to the pipe bank', 'The player picks up the beam, freezes the overhead vent and steps through. Steam from the pipes still cuts off the passage ahead.'],
    ['solved', 'Seal second vent', 'Freeze the side vent and walk through the inner passage.', 'Route through both vents', 'The player turns toward the pipe bank and freezes the second vent. The last stretch of the passage opens.']
  ]),
  2: puzzle(2, 'Catwalk corner', 'Push the frozen block aside',
    'I put the obstruction in front of a vent that is already frozen. To clear the corner, the player has to decide which object to freeze and which one to thaw.',
    'A block at the catwalk corner and chest B in the corridor below', [
    ['initial', 'Initial state', 'The block obstructs the corner. The vent is already frozen.', 'Approach to the corner', 'The block sits directly in front of the vent. Looking over the catwalk railing reveals chest B one floor below.'],
    ['solved', 'Clear the corner', 'Freeze the block, then thaw the vent to push it aside.', 'Route along the upper catwalk', 'The player freezes the block, then thaws the vent. The jet pushes the block into the space between two low walls. Sealing the vent again lets the player round the corner.']
  ]),
  3: puzzle(3, 'Upper catwalk', 'Connect the low and high vents',
    'I put two vents on the same pipe at different heights. When the player seals the low one, the jet overhead grows long enough to cut across the catwalk ahead.',
    'Two vents at different heights on the same pipe beside the catwalk', [
    ['initial', 'Initial state', 'The low jet blocks the path.', 'Approach to the low vent', 'The low jet blocks the way. Above it, a second vent on the same pipe points down. Its steam stops about two metres above the deck.'],
    ['low-sealed', 'Seal low vent', 'The low jet stops. The high jet reaches the deck.', 'Approach to the extended jet', 'Sealing the low vent clears the near stretch. The extra pressure extends the upper jet down to the catwalk, blocking the next stretch.'],
    ['solved', 'Seal high vent', 'Freeze the high vent and pass beneath it.', 'Route past both vents', 'The player follows the pipe upward, finds the second vent and freezes it. The section of deck beneath it is clear.']
  ]),
  4: puzzle(4, 'Corridor below the catwalk', 'Move the block from outside the railing',
    'I positioned the railing so the player can see the far vent but cannot hit it with the beam. Adjusting pressure from the accessible side pushes the block out of the entrance to chest B.',
    'The railing, the blocked entrance and the lower corridor leading to chest B', [
    ['initial', 'Initial state', 'The railing blocks the shot. The object blocks the entrance.', 'Lift to the obstruction', 'At the foot of the lift, the player stands outside the railing. A block fills the entrance to the chest corridor. The opposite vent is out of reach of the beam.'],
    ['solved', 'Reach chest B', 'Enter the corridor, collect the chest and seal the inner vent.', 'Route to chest B', 'The player freezes the block and seals the outer vent. The inner jet extends, pushing the block into a wall recess. Its original footprint becomes the entrance. The corridor beyond leads to chest B.']
  ]),
  5: puzzle(5, 'Drop platform', 'Drop the block, then climb it',
    'I placed an overheated robot under the falling block, next to a high ledge. The block deals with the robot and lands exactly where the player needs a step.',
    'A block above an overheated robot and a ledge beside the landing spot', [
    ['initial', 'Initial state', 'The movable block is above the overheated robot.', 'Player start', 'The player has yet to collect the cooling orb. The freeze beam has no effect on the overheated robot. Looking up reveals a movable block and a vent facing it.'],
    ['impact', 'Drop the block', 'Push the block off the rack. It falls onto the robot.', 'Impact point', 'The player freezes the block and uses steam to push it horizontally off the rack. It drops onto the robot and comes to rest beside the ledge.'],
    ['solved', 'Climb the block', 'Land on the block, walk along it and jump to the ledge.', 'Ground → block → ledge', 'Returning to the landing spot, the player jumps onto the 1.25-metre-high block, walks to the other end and jumps the remaining 0.75 metres onto the side ledge.']
  ]),
  6: puzzle(6, 'Cooling orb pickup', 'Cool, freeze and finish the robot',
    'The player can see this pickup from the entrance but only reaches it after the drop platform. The previous robot took a falling block to defeat. Here the player can confront the same kind of enemy directly.',
    'A robot approaching the player in the corridor beyond the cooling orb pickup', [
    ['initial', 'Initial state', 'Collect the orb while the overheated robot can still give chase.', 'Overheated robot', 'The player collects the cooling orb at station C. The robot ahead is still too hot for the freeze beam.'],
    ['cooled', 'Cool the robot', 'A direct orb hit makes the robot susceptible to freezing.', 'Orb impact', 'The orb hits and lowers the robot’s temperature. It can now be frozen, but it can still move.'],
    ['frozen', 'Freeze the robot', 'The robot stops moving, giving the player room to approach.', 'Frozen robot', 'The beam freezes the cooled robot. Its pursuit stops, giving the player time to move in from the firing position.'],
    ['solved', 'Finish up close', 'Approach the frozen robot and deliver the finishing kick.', 'Finishing position', 'The player reaches the frozen robot, finishes it at close range and continues through the corridor it guarded.']
  ]),
  7: puzzle(7, 'Three-vent corridor', 'Double back to relieve pressure',
    'The first two vents can be sealed in succession. That extends the third jet into the route ahead. The player can walk back to the earlier vents and discover why a sealed vent sometimes has to be reopened.',
    'Three vents on one pipe and the route back to the controls', [
    ['initial', 'Initial state', 'Identify all three vents along one pipe.', 'Approach to vent 1', 'Three outlets share the pipe that runs along the corridor. The first two are within reach.'],
    ['first-two', 'Seal vents 1–2', 'The near path clears. The extended third jet blocks the far path.', 'Near path clear, far path blocked', 'Freezing both near vents opens the first stretch but sends the pressure to the third. Its longer jet now crosses the corridor ahead.'],
    ['relieved', 'Release pressure', 'Thaw the near vents to shorten the far jet.', 'Backtrack to release pressure', 'The player doubles back and thaws the near vents. The far jet retracts, leaving a gap beside the inner wall.'],
    ['third-sealed', 'Seal vent 3', 'Walk around the shortened jet to reach the third vent.', 'Approach to vent 3', 'The player follows the inner wall to the far side of vent 3 and seals it. The two vents reopened to release pressure are still active.'],
    ['solved', 'Reseal vents 1–2', 'Return to seal the remaining jets and pass all three.', 'Clear route through the corridor', 'The player returns to the first two vents and seals them again. The corridor now stays clear all the way past the third.']
  ]),
  8: puzzle(8, 'L-shaped corridor', 'Kick one robot into the next',
    'The narrow corridor funnels the second robot toward the first. When the player rounds the bend and freezes the nearer robot, both targets line up for a single finishing kick.',
    'The player and two robots aligned along the corridor around the bend', [
    ['initial', 'Initial state', 'Two robots approach one behind the other.', 'Enemy approach', 'The bend limits how the robots can approach. The player meets the first at the corner. The second follows it down the same corridor.'],
    ['aligned', 'Freeze and line up', 'Cool and freeze the first robot as the other closes in.', 'Kick alignment', 'The player cools the first robot with the orb, freezes it with the beam and stands behind it. The advancing second robot enters the line of the kick.'],
    ['solved', 'Kick into target', 'Kick the frozen robot down the corridor into the second.', 'Route beyond the bend', 'The finishing kick sends the frozen robot sliding into the second. The corridor around the corner clears.']
  ]),
  9: puzzle(9, 'Open arena', 'Find the angle for a two-robot kick',
    'I moved the same pair of enemies into an open space. In the narrow corridor the walls lined them up. Here the player has to move around the frozen robot to find a kick angle that will reach the other one.',
    'The player repositioning, the new kick line and the chest at the edge of the arena', [
    ['initial', 'Initial state', 'The robots are too far apart for a kick from the entrance.', 'Player repositioning route', 'The robots approach from different directions. A kick delivered from the entrance would send the nearer robot past the second.'],
    ['aligned', 'Find the angle', 'Freeze one robot and move to the side opposite the second.', 'Kick from the new position', 'The player cools and freezes one robot, then circles it. From the new position, the frozen robot lines up with the second target.'],
    ['solved', 'Kick and collect', 'Kick through both enemies and reach the chest.', 'Route to the chest', 'The finishing kick sends the first robot into the second. With both threats cleared, the player can collect the chest at the edge of the arena.']
  ]),
  10: puzzle(10, 'West pipe maze', 'Read two three-vent circuits',
    'I gave the player a raised lookout at the maze entrance. From the floor, walls separate the vents and block shots. The player has to remember what happened at the far end of a pipe and approach it from another corridor.',
    'Two pipe circuits, six vents and a one-way door in the upper maze', [
    ['initial', 'Initial state', 'Survey both circuits and the entrance from the lookout.', 'Lookout and maze entrance', 'From the raised lookout, the player can trace both pipes around the walls. At floor level, the three vents on each circuit occupy separate corridors.'],
    ['first-sealed', 'Seal circuit 1', 'Pass the first near vents and discover the one-way door.', 'Circuit 1 and the locked side', 'The player seals the two near vents on circuit 1 and reaches the front of the one-way door. It opens from the other side, so the player turns to circuit 2.'],
    ['second-sealed', 'Seal circuit 2', 'Pressure at the far end of circuit 2 cuts off the route.', 'Far jet on circuit 2', 'Sealing the two near vents on circuit 2 sends pressure to its third vent. The player can see the blocking jet but cannot shoot through the wall to reach the outlet.'],
    ['release-second', 'Thaw circuit 2', 'Release pressure and pass beside the shortened jet.', 'Pass the shorter jet', 'The player thaws the near vents on circuit 2, slips past the shortened jet and meets the far vent of circuit 1. That circuit is still pressurised.'],
    ['restore-first', 'Thaw circuit 1', 'Return to circuit 1 and gain access to both far outlets.', 'Return to circuit 1', 'Doubling back and thawing the near vents on circuit 1 retracts its far jet. Both far outlets can now be approached from the other side.'],
    ['solved', 'Open shortcut', 'Seal the two far vents and open the door from behind.', 'Loop through the one-way door', 'The player goes around to seal the third vent on each circuit and opens the one-way door from the back. The shortcut leads back to the remaining near vents and through the maze.']
  ]),
  11: puzzle(11, 'Lower entrance and first pool', 'Walk around the first pool',
    'I let the player see a wall-side catwalk from above, then blocked it to draw them down to the pool. This first basin has a dry strip along its edge, so the player can discover what happens in the liquid before they need to cross it.',
    'The first pool and the dry strip around the water', [
    ['initial', 'Initial state', 'Descend to the bank below the blocked catwalk.', 'Starting bank', 'With power restored and the key in hand, the player returns to the west junction and enters the lower floor. The high route is blocked, forcing a descent to the pool. The player cannot cross the liquid in normal form.'],
    ['reset', 'Fall and reset', 'Entering the liquid in normal form returns the player to safety.', 'Return to the safe bank', 'Stepping into the liquid sends the player back to the bank. From here, a dry strip is visible beside the water.'],
    ['solved', 'Follow the bank', 'Use the dry strip to walk around the first pool.', 'Route around the bank', 'The player follows the bank to the far end of the pool, keeping both feet on dry ground throughout.']
  ]),
  12: puzzle(12, 'Raised rack and pool gap', 'Drop a block to bridge the pool',
    'The second pool is too wide to jump. I placed the same kind of movable object seen upstairs on a high rack by the water. The player can use the familiar freeze-and-push sequence once they work out where the block will land between the banks.',
    'The long block on the high rack, the jet behind it and the landing spot between the banks', [
    ['initial', 'Initial state', 'Open water separates the two banks.', 'Near and far banks', 'The water is too wide to jump. Looking up reveals a long block on a rack and a vent pointing straight at it.'],
    ['frozen', 'Freeze the block', 'Freezing makes the long block responsive to steam.', 'Block on the rack', 'The player freezes the long block. Steam can now move it, but there is still nowhere to land between the banks.'],
    ['bridge', 'Drop the bridge', 'Seal the lower vent to push the block off the rack.', 'Bridge landing spot', 'Sealing the connected lower vent extends the upper jet. It pushes the block off the rack and into the pool, where its top remains above the surface.'],
    ['solved', 'Cross the bridge', 'Walk along the block and jump to the opposite bank.', 'Route across the block', 'The player steps onto the ice, walks along its length, then jumps from the far end to the opposite bank.']
  ]),
  13: puzzle(13, 'Station E and the one-way door', 'Freeze yourself and ride the jet',
    'The one-way door blocks the shortcut. I placed station E beside the pool reached on the detour. Steam used to push an object. Now it pushes the player, who can float as a block of ice but cannot steer.',
    'Station E, the drift across the pool and the far side of the one-way door', [
    ['initial', 'Initial state', 'The one-way door forces a detour to the pool.', 'Locked side of the door', 'The player reaches the locked face of the door and takes the long way round to the pool. Crossing the liquid in normal form is still impossible.'],
    ['acquired', 'Collect ability', 'Collect the self-freeze ability at station E.', 'Self-freeze station E', 'The lift carries the player up to station E. With self-freeze unlocked, the player returns to the west bank, adjusts the vents and chooses an entry point.'],
    ['afloat', 'Ride the jet', 'Freeze into a block and drift with the steam.', 'Steam-driven crossing', 'Frozen into a block, the player floats without being able to walk. Steam from the west pushes the ice east toward the opposite bank.'],
    ['solved', 'Open the door', 'Thaw on the far bank and open the door from behind.', 'Return to the back of the door', 'The player thaws on the far bank, walks to the back of the original door and opens the shortcut.']
  ]),
  14: puzzle(14, 'Pool bend', 'Use two jets to turn a corner',
    'I bent the pool where the two jets meet. Frozen players cannot steer themselves, so before entering the pool they need to see where the first jet will deliver them.',
    'Two vents facing different legs of the bend and the point where the jets meet', [
    ['initial', 'Initial state', 'Trace the stretch of water reached by each vent.', 'Entry and exit banks', 'The far bank lies around the bend. From the entry bank, the first vent only covers the near leg of the pool.'],
    ['first-leg', 'Ride the first jet', 'Drift as far as the meeting point of the jets.', 'First jet’s handoff point', 'The player freezes near the bank. The first jet pushes the ice east into the bend, exactly within reach of the second jet.'],
    ['solved', 'Turn and land', 'Use the second jet to turn toward the far bank.', 'Route after the turn', 'Still frozen, the player aims at the vents to adjust pressure at the bend. The second jet catches the ice from the side and pushes it north to the bank.']
  ]),
  15: puzzle(15, 'Lifts beside the three-vent pool', 'Take two lifts back to the high route',
    'I put the lifts beside the three-vent pool. Climbing here gives the player another angle on the high vent from the bridge puzzle and a way behind the obstruction they saw on entering the lower floor.',
    'The poolside lifts, the vent above the bridge and the blocked wall-side catwalk', [
    ['initial', 'Initial state', 'Find the first lift beside the three-vent pool.', 'Poolside lift', 'Before entering the next pool, the player finds a lift on the bank. It offers a route back up to the maintenance walkway.'],
    ['ascend', 'Ride the first lift', 'Reach the intermediate walkway.', 'Lift landings', 'The first lift takes the player from the water to the middle level. The walkway brings them back to the pipe that pushed the long block off the rack in puzzle 12.'],
    ['reseal', 'Seal the high vent', 'Return to the high vent from the bridge puzzle.', 'High vent from puzzle 12', 'From the middle walkway, the player can freeze the vent that was high overhead earlier and continue to the second lift.'],
    ['solved', 'Clear the catwalk', 'Ride the second lift and clear the high route from behind.', 'Wall-side catwalk', 'The second lift meets the wall-side catwalk. The player clears the obstruction from the far side, opening the high route first seen in puzzle 11.']
  ]),
  16: puzzle(16, 'Return to the three-vent pool', 'Link three jets across the pool',
    'The player descends to the pool they saw beside the lift. I aimed each vent at a different stretch of water. Twice, the player has to judge whether the end of one jet will carry them into the reach of the next.',
    'Three vents, the two handoff points on the water and the destination bank', [
    ['initial', 'Initial state', 'Return from the catwalk to the familiar bank.', 'Return to the bank', 'Back beside the lift, the player traces the three jets across the water and chooses where to enter the pool in ice form.'],
    ['first-turn', 'Ride jet 1', 'Reach the first handoff point.', 'First push', 'The player freezes. The first jet pushes the ice east until the second vent can act on it.'],
    ['second-turn', 'Ride jet 2', 'Turn into range of the third vent.', 'Second push', 'At the first handoff the player adjusts the pressure. The second jet pushes the ice north. Only at the second corner does the third jet come within reach.'],
    ['solved', 'Ride jet 3', 'Complete the last push and step onto the far bank.', 'Last push toward the bank', 'The third jet pushes the ice east again. The player thaws on dry ground and continues toward the large pool.']
  ]),
  17: puzzle(17, 'Large lower pool', 'Build a foothold and cross the large pool',
    'I placed two circuits at the same pool. Two linked vents push a block off its rack. Where that block lands becomes the player’s starting point for self-freezing. Three more vents then carry the frozen player across the remaining water.',
    'The high block, its landing spot and the three-jet crossing of the large pool', [
    ['initial', 'Initial state', 'Identify the circuit that moves the block and the one that moves the player.', 'View from the near bank', 'The banks are far apart. From the starting bank the player can see the block overhead and two separate pipe circuits, one aimed at the object and the other across the pool.'],
    ['bridge', 'Drop the block', 'Use the two-vent circuit to drop the block into the pool.', 'Block landing spot', 'The player freezes the high block and uses the two-vent circuit to push it off the rack. It lands within jumping distance of the bank.'],
    ['self-ice', 'Freeze yourself', 'Jump onto the block and freeze there.', 'Self-freeze starting point', 'The player jumps onto the fallen block before freezing themselves. From this position, the first jet can catch them as they enter the pool.'],
    ['crossing', 'Link the jets', 'The first two jets carry the player within reach of the third.', 'Handoff between jets', 'Two jets push the player west, then south. At the second turn, the ice has reached the last jet.'],
    ['solved', 'Reach the far bank', 'Ride the final jet to the bank and rejoin the return route.', 'Far bank', 'The third jet pushes the player west to dry land, where they thaw. Clearing the route above leads to lift F and the upper entrance. The lower passage leads to lift G back to the control room.']
  ])
};

// Puzzle 4 has a third diagram for the pressure change between its two model states.
englishPuzzles[4].states.splice(1, 0, ['Pressure change', 'Freeze the obstruction and adjust pressure from outside the railing to push it into the recess.']);

export function localizeControls() {
  document.title = 'Offshore Factory · 3D Puzzle Walkthrough | Klein Yang';
  document.querySelector('meta[name="description"]').content =
    'Explore seventeen puzzles in a rotatable 3D model of the factory’s steam works and lower pools.';

  const project = document.querySelector('.project-return');
  project.href = '/en/projects/offshore-factory/';
  project.textContent = '← Offshore Factory project';

  const text = {
    '#back-to-map': '← Back to factory map',
    '#back-after-steps': '← Back to factory map',
    '#intent-heading': 'Design goal',
    '#analysis-heading': 'Puzzle diagrams',
    '#status': 'Loading the factory model…',
    '#state-initial': 'Initial state',
    '#place': englishPuzzles[1].place,
    '#explanation': englishPuzzles[1].explanation,
    '#observation': englishPuzzles[1].observation.initial,
    '#legend': englishPuzzles[1].legend.initial,
    '#reset-camera': 'Reset view',
    '.sight-key': 'Sightline to chest B',
    '.clear-key': 'Newly opened path',
    '.origin-key': 'Original block position',
    '.push-key': 'Direction of push',
    '.steam-key': 'Path blocked by steam',
    '.drop-key': 'Falling block trajectory',
    '.kick-key': 'Slide after the kick',
    '.cut-key': 'Walkway and walls cut away to reveal the pool',
    '.desktop-tip': 'Drag to rotate · Right-drag to pan · Scroll to zoom',
    '.touch-tip': 'Drag to rotate · Pinch to zoom · Two fingers to pan'
  };
  for (const [selector, value] of Object.entries(text)) {
    const el = document.querySelector(selector);
    if (!el) continue;
    // The reset icon and line samples sit before their text in the same control.
    if (el.lastChild?.nodeType === Node.TEXT_NODE) el.lastChild.textContent = value;
    else el.append(value);
  }
  const labels = {
    '.model-column': 'Explore the factory blockout',
    '#model': 'Interactive 3D model of the steam factory',
    '.state-switch': 'Puzzle states',
    '.tools': 'Camera controls',
    '#zoom-in': 'Zoom in',
    '#zoom-out': 'Zoom out',
    '.detail-footer': 'Puzzle navigation'
  };
  for (const [selector, label] of Object.entries(labels)) {
    const el = document.querySelector(selector);
    if (!el) continue;
    el.setAttribute('aria-label', label);
    if (el.hasAttribute('title')) el.title = label;
  }
}
