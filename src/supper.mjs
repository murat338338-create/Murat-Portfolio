// Supper: a 32 m sailing yacht built round a dinner table. The page's markup; supper-page.mjs moves it, supper-model.mjs draws the live model.
const PARTS = [
  ['sails', 'Sails and mast', 'A carbon mast finished in wood, a mainsail and a jib.'],
  ['roof', 'The glass roof', 'One long arch on mahogany ribs. After dark it is the lantern.'],
  ['deck', 'Teak deck', 'The side decks sit below the rail, so you’re held in without a fence round the boat.'],
  ['rooms', 'The rooms', 'The table for six, the kitchen, the books and the cabins.'],
  ['hull', 'Hull', 'Dark green, 32 m long, with the name on the stern.'],
  ['power', 'Batteries and propeller', 'Under sail the water turns the propeller, and that charges them.'],
  ['keel', 'Keel and rudder', 'The weight that holds her up, and the blade that steers.'],
];
// one example day; the numbers are worked out in supper-page.mjs from the same estimates as the figures further down
const DAY = [
  ['su-sail', 'Supper heeling under full sail on a blue sea, seen from above and behind'],
  ['su-stern', 'Supper at anchor at sunset, seen from behind, with the name in gold on the stern and the roof starting to glow'],
  ['su-cabin', 'The parents’ cabin: a wide bed under a strip of glass, with linen, mahogany and two reading lamps'],
  ['su-mist', 'Supper from straight behind on a still, misty morning, with the name in gold on the stern'],
];
// phones show the same day as four whole pictures in a row; times and battery match supper-page.mjs at those hours
const STEPS = [
  ['10:00', 60, 'Sails up', 'The wind drives the boat, and the water it moves through turns the propeller.'],
  ['15:00', 75, 'Anchor down', 'Five hours have put back about 25 kWh. Someone lays the table, and the roof starts to glow.'],
  ['23:00', 68, 'Everyone in bed', 'The lights, the fridge and the hot water have all come out of the battery.'],
  ['06:30', 61, 'Coffee', 'Nearly back to where yesterday started. The sails go up again.'],
];
const high = n => n === 'su-cabin' ? 1400 : n === 'su-stern' ? 1738 : 1751;
export const supper = ({ img, tests, next }) => `
<section class="flh suh"><picture><source media="(max-width:820px)" srcset="../img/su-hero-p.webp"><img src="../img/su-hero.webp" alt="A long green sailing yacht at anchor at dusk. Its arched glass roof glows from inside, and a small wooden rowing boat is tied behind it" width="2000" height="1125" fetchpriority="high"></picture>
  <div class="flh__t"><h1 class="huge">Supper</h1><p class="lead">A 32 m sailing yacht for a couple whose children have moved out.</p><p class="suh__for">Entered in Digital Yacht Week 2027, a student competition in collaboration with Yacht Club de Monaco.</p></div><p class="flh__note">Concept render</p></section>
<section class="brq"><h2 class="huge" data-lines>The surest way to get them back is to feed them</h2><div><p class="lead">So I started with a table for six and put one long glass roof over it. The kitchen is two steps away.</p><p class="lead">After dark the roof glows, and anyone still ashore can see which boat is home.</p></div></section>
<section class="photo su-photo" data-par>${img('../', 'su-dining', 'The table laid for six under an arched glass roof on mahogany ribs, with red pendant lamps, a linen runner and bookshelves behind', 2000, 1493)}</section>
<section class="scene scene--brp" style="--len:3.2"><div class="pin brp sup" data-su-model>
  <div class="brp__stage"><img class="sup__wait" src="../img/su-model.webp" alt="" width="900" height="1000" loading="lazy"><canvas tabindex="0" role="img" aria-label="A live 3D model of Supper. Drag it, or use the left and right arrow keys, to turn it."></canvas><img class="brh__still" src="../img/su-sail.webp" alt="Supper under full sail" width="1400" height="1751" loading="lazy">${PARTS.map(([k], i) => `<span class="brp__dot" data-k="${k}" aria-hidden="true">${i + 1}</span>`).join('')}</div>
  <div class="brp__t"><h2 class="h1" data-lines>Lift the roof off</h2><ol class="brp__list">${PARTS.map(([, a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>
    <p class="sup__b"><button type="button" class="btn" data-light aria-pressed="false">Light the lantern</button><span class="hint">Drag the boat to turn it.</span></p></div>
</div></section>
<section class="scene scene--sud" style="--len:4.2"><div class="pin sud" data-su-day>
  <div class="sud__pics">${DAY.map(([n, alt], i) => `<img src="../img/${n}.webp" alt="${alt}" width="1400" height="${high(n)}" loading="lazy"${i ? '' : ' class="is-on"'}>`).join('')}</div>
  <div class="sud__t"><h2 class="h1" data-lines>Five hours of sailing pays for the night</h2>
    <p class="sud__time" data-time>10:00</p><p class="sud__what" data-what>Sails up</p><p class="sud__say" data-say>The wind drives the boat, and the water it moves through turns the propeller.</p>
    <div class="sud__bat"><p><span>Battery</span><b data-pct>60%</b></p><div class="sud__bar"><i data-bar></i></div></div>
    <p class="note">An example day at my own estimates, not a test.</p></div>
  <ol class="sud__list">${DAY.map(([n, alt], i) => { const [t, b, a, say] = STEPS[i]; return `<li><img src="../img/${n}.webp" alt="${alt}" width="1400" height="${high(n)}" loading="lazy"><p class="sud__time">${t}</p><p class="sud__what">${a}</p><p>${say}</p><div class="sud__bat"><p><span>Battery</span><b>${b}%</b></p><div class="sud__bar"><i style="transform:scaleX(${b / 100})"></i></div></div></li>`; }).join('')}</ol>
</div></section>
<section class="suc"><div class="suc__h"><h2 class="h1" data-lines>The whole boat, cut open</h2><p class="lead">Everyone shares one long room. The cabins sit forward of the bookshelf, with the parents’ bed under the last stretch of glass.</p></div>
  <div class="suc__pan" tabindex="0" role="group" aria-label="Two drawings of the boat"><figure><img src="../img/su-long.webp" alt="Side view cut down the middle: steering wheel, sofa, table and kitchen under the glass roof, then the cabins, with batteries, propeller, rudder and keel below" width="2640" height="655" loading="lazy"><figcaption>From the side<span class="suc__sw">. Swipe to see the rest</span></figcaption></figure>
  <figure><img src="../img/su-plan.webp" alt="Plan from above: aft deck, cockpit seats, sofas, the table laid for six, the kitchen, two guest cabins, the parents’ cabin and two bunks in the bow" width="2640" height="528" loading="lazy"><figcaption>From above</figcaption></figure></div></section>
<section class="brf"><h2 class="h1" data-lines>What the light costs</h2><div class="brf__g">
  <div><p class="brf__n">4.5 kWh</p><p>keeps the lantern’s lights on for a whole night.</p></div>
  <div><p class="brf__n">4.9 kWh</p><p>is what one hour under sail at 10 knots should put back.</p></div>
  <div><p class="brf__n">25 kWh</p><p>runs the whole boat for a night at anchor, cooking and hot water included.</p></div>
</div><p class="note">All three are my estimates.</p></section>
${tests('What I’d check first', [['With a naval architect', 'My weights and stability are first estimates. A boat this long and narrow needs someone to run them properly.'], ['The glass in a storm', 'A roof this long has to take a wave landing on it. I’d test one arch and one pane before drawing the rest.'], ['With a real family', 'Lay the table at full size in tape on a floor, sit six people down and see who gets stuck in the corner.']], `<p class="note">Entered in the Sail category of Digital Yacht Week 2027, a student competition in collaboration with Yacht Club de Monaco. A concept, not a built boat. I set the idea and directed the design. The 3D model was made in Blender with Claude, and the pictures were finished in Vizcom, an AI rendering tool.</p>`, 'tests--br tests--su')}
${next('taigh-clo')}`;
