// ===== Birds of a Feather =====

let gameState = "menu"; // menu, storyPrologue, story, storyComplete, creative, encyclopedia
let menuButtons;

// ---------------- Sprites ----------------
let mb = {};                      // mockingbird sprites: L, R, LF, RF (flying), LP, RP (pecking)
let peckTime = 600;               // ms the peck sprite stays up
let mainMenuImg, hedgeImg, pineConeImg;

// sprite glow
let glowColor = 'rgba(255, 250, 225, 0.95)'; // warm white
let glowSize = 0.05;                          // fraction of sprite size

// ---------------- Colors ----------------
let parchment = [244, 233, 205];
let goldLeaf  = [170, 128, 60];
let lapis     = [38, 54, 102];
let vermilion = [178, 70, 48];
let inkSoft   = [125, 104, 78];
let birds;                      // bird info + images (set in setup)

// ---------------- Sound ----------------
let audioCtx;
let noteSounds = []; // MusicNotes/*.wav, one per key
let sparkleSound;    // feather pickup
let breakSound;      // obstruction breaks
let callPlaying;     // current bird call, so a new one can cut it off

// ---------------- Notes and Songs ----------------
// 5 keys = C major pentatonic, octave 6
let noteKeys  = ['a', 's', 'd', 'f', 'g'];
let noteFiles = ['MusicNotes/C6.wav', 'MusicNotes/D6.wav', 'MusicNotes/E6.wav', 'MusicNotes/G6.wav', 'MusicNotes/A6.wav'];
let noteColors;
let songs;
let noteBuffer = [];    // recent notes
let lastNoteTime = 0;
let noteTimeout = 1500; // ms before a half-sung song clears
let songFlash = null;   // song just finished

// ---------------- Story Mode ----------------
let levels;                   // all levels in order (set in setup)
let currentLevel = 0;         // level Story plays next
let level;                    // level being played
let storyIndex;               // intro line showing
let bird;                     // mockingbird position + movement
let backwardsLearned = false; // Robin unlocks backwards songs
let speech = null;            // { bird, lines, keys, time }
let storyMessage = "", storyMessageTime = -9999;
let hintTime = 6000;          // ms a hint stays up
let storyDoneTime;
let flyTipShown, hoverTipShown; // one-time tips

let stepSize = 200;  // Onward / Backward distance
let flyY = 360;      // Ascend height (must be above every ledge top)
let flyHighY = 170;  // Fly Higher height
let birdSize = 110;  // mockingbird size in levels

// ---------------- Creative Mode ----------------
let creativeMove = null, creativeMoveTime = -9999;

// ---------------- Encyclopedia ----------------
let selectedBird = -1; // -1 = no page open
let playCallButton = { x: 225, y: 504, w: 160, h: 36 }; // on a bird page
let artCredit = { x: 210, y: 670, w: 380, h: 22, link: 'https://artvee.com/artist/alexander-helwig-wyant/' }; // landscape credit
let learnMoreButton = { x: 415, y: 504, w: 160, h: 36 }; // opens the bird's All About Birds page

// ===== Setup =====

function setup() {
  createCanvas(800, 700);
  loadGameFont();
  textFont('IM Fell English');

  loadNoteSounds();

  // backgrounds + obstacles
  loadImage('Landscapes/mainmenu.jpeg', img => mainMenuImg = img);
  loadImage('Obstruction/hedge.png', img => hedgeImg = img);
  loadImage('Obstruction/PineCone.png', img => pineConeImg = makeSprite(img, 300));

  // mockingbird
  loadImage('IsolatedBirds/MockingbirdL.png', img => mb.L = makeSprite(img, 400));
  loadImage('IsolatedBirds/MockingbirdR.png', img => mb.R = makeSprite(img, 400));
  loadImage('IsolatedBirds/MockingbirdLF.png', img => mb.LF = makeSprite(img, 400));
  loadImage('IsolatedBirds/MockingbirdLP.png', img => mb.LP = makeSprite(img, 400));
  loadImage('IsolatedBirds/MockingbirdRP.png', img => mb.RP = makeSprite(img, 400));
  loadImage('IsolatedBirds/MockingbirdRF.png', img => mb.RF = makeSprite(img, 400));

  // A pink, S yellow, D green, F blue, G purple
  noteColors = [color(242, 140, 140), color(245, 196, 110), color(140, 200, 150), color(130, 170, 230), color(185, 150, 220)];

  // songs: keys, move, learned yet. Backwards = opposite move.
  songs = [
    { name: "Onward",     keys: "asf", opposite: "Backward", learned: true  }, // C D G: two steps and a hop forward
    { name: "Ascend",     keys: "afg", opposite: "Descend",  learned: false }, // C G A: a big leap up
    { name: "Fly Higher", keys: "dgg", opposite: "Dive",     learned: false }, // E A A: up high and hold
    { name: "Peck",       keys: "gga", opposite: "Grab",     learned: false }  // A A C: peck, peck, drop
  ];

  // each bird: entry painting, sprite, feather, call
  birds = [
    { name: "Northern Mockingbird", region: "Backyard Home (North America)",
      fact: "Mockingbirds keep adding new songs throughout their lives. A male may learn up to 200 different songs.",
      entry: 'EncyclopediaEntries/Mockingbird.jpeg', sprite: 'IsolatedBirds/MockingbirdR.png',
      feather: 'Feathers/Mockingbird_feather.png', call: 'BirdCalls/Mockingbird.wav',
      link: 'https://www.allaboutbirds.org/guide/Northern_Mockingbird', unlocked: true },
    { name: "American Robin", region: "Backyard Home (North America)",
      fact: "Though they're familiar town and city birds, American Robins are at home in wilder areas, too, including mountain forests and Alaskan wilderness.",
      entry: 'EncyclopediaEntries/Robin.jpeg', sprite: 'IsolatedBirds/Robin.png',
      feather: 'Feathers/Robin_feather.png', call: 'BirdCalls/Robin.wav',
      link: 'https://www.allaboutbirds.org/guide/American_Robin', unlocked: false },
    { name: "Northern Cardinal", region: "Backyard Home (North America)",
      fact: "Only a few female North American songbirds sing, but the female Northern Cardinal does, and often while sitting on the nest.",
      entry: 'EncyclopediaEntries/Cardinal.jpeg', sprite: 'IsolatedBirds/Cardinal.png',
      feather: 'Feathers/Cardinal_feather.png', call: 'BirdCalls/Cardinal.wav',
      link: 'https://www.allaboutbirds.org/guide/Northern_Cardinal', unlocked: false },
    { name: "Blue Jay", region: "Backyard Home (North America)",
      fact: "Their fondness for acorns is credited with helping spread oak trees after the last glacial period.",
      entry: 'EncyclopediaEntries/Bluejay.jpeg', sprite: 'IsolatedBirds/Bluejay.png',
      feather: 'Feathers/Bluejay_feather.png', call: 'BirdCalls/BlueJay.wav',
      link: 'https://www.allaboutbirds.org/guide/Blue_Jay', unlocked: false },
    { name: "Ivory-billed Woodpecker", region: "Riverside Woods (North America)",
      fact: "Biologist Jim Tanner wrote that \"the Ivory-bill is a dweller of the tree tops and sunshine; it lives in the sun, not the shade.\"",
      entry: 'EncyclopediaEntries/Woodpecker.jpeg', sprite: 'IsolatedBirds/Woodpecker.png',
      feather: 'Feathers/Woodpecker_feather.png', call: 'BirdCalls/Woodpecker.wav',
      link: 'https://www.allaboutbirds.org/guide/Ivory-billed_Woodpecker', unlocked: false, endangered: true },
    { name: "Red-tailed Hawk", region: "Riverside Woods (North America)",
      fact: "Whenever a hawk or eagle appears onscreen, no matter what species, the shrill cry on the soundtrack is almost always a Red-tailed Hawk.",
      entry: 'EncyclopediaEntries/RedtailedHawk.jpeg', sprite: 'IsolatedBirds/RedtailedHawk.png',
      feather: 'Feathers/RedtailedHawk_feather.png', call: 'BirdCalls/RedtailedHawk.wav',
      link: 'https://www.allaboutbirds.org/guide/Red-tailed_Hawk', unlocked: false },
    { name: "American Bald Eagle", region: "Riverside Woods (North America)",
      fact: "Rather than do their own fishing, Bald Eagles often go after other creatures' catches. A Bald Eagle may even snatch a fish directly out of an Osprey's talons.",
      entry: 'EncyclopediaEntries/AmericanBaldEagle.jpeg', sprite: 'IsolatedBirds/AmericanBaldEagle.png',
      feather: 'Feathers/AmericanBaldEagle_feather.png', call: 'BirdCalls/AmericanBaldEagle.wav',
      link: 'https://www.allaboutbirds.org/guide/Bald_Eagle', unlocked: false }
  ];

  for (let b of birds) {
    loadImage(b.entry, img => b.entryImg = shrinkImage(img, 400));
    loadImage(b.sprite, img => b.spriteImg = makeSprite(img, 400));
    loadImage(b.feather, img => b.featherImg = makeSprite(img, 200));
    loadGameSound(b.call, sound => b.callSound = sound);
  }
  loadGameSound('Sparkle.wav', sound => sparkleSound = sound);
  loadGameSound('Break.mp3', sound => breakSound = sound);

  setupLevels();
  for (let lv of levels) loadImage(lv.background, img => lv.backgroundImg = img);

  menuButtons = [
    new Button(40,  622, 220, 56, "Take Flight", "story", 'a'),
    new Button(290, 622, 220, 56, "Sing Songs", "creative", 'd'),
    new Button(540, 622, 220, 56, "View Collection", "encyclopedia", 'g')
  ];
}

// ===== Levels =====
// ledges       = raised spots (hedge, rocks), need Ascend to get on
// water        = can't walk or land, bird hovers over it
// perched      = bird friends (x, y = sprite center; bubbleLift raises the bubble, bubbleBelow puts it under)
// obstructions = Peck to break (hides = whose feather is inside)
// feathers     = to collect (hidden = inside an obstruction)
// friends      = what happens when the bird reaches each friend

function setupLevels() {
  levels = [

    // ---------- Level 1: the backyard ----------
    {
      title: "The North American Backyard",
      completeTitle: "Backyard Complete!",
      background: 'Landscapes/NorthAmerica.jpeg',
      intro: [
        "The sun peeks over a quiet backyard, drying the dew on the grass...",
        "Down by the fence, a little Mockingbird stretches its wings and sings. Today feels like the start of an adventure.",
        "Mockingbirds have a special talent, hear a song just once, and they can sing it right back.",
        "Out there are birds with songs worth learning, and feathers worth collecting. Let's go meet them! \n \n (Every feather you find adds a page to your Encyclopedia.)",
      ],
      outro: "The backyard birds wave goodbye as the Mockingbird follows the river toward the fresh, towering pines...",
      startMessage: "Sing Onward to hop forward:  " + songKeysText("Onward"),
      groundY: 620, leftEdge: 100, startX: 300, endX: 2300,
      ledges: [
        { left: 1170, right: 1330, top: 380, useHedgeImage: true, // covers the seam between paintings
          tooTall: "That shrub is far too tall to hop over. Maybe a song could lift you up?" }
      ],
      water: [],
      perched: [
        { bird: "Northern Cardinal", x: 930,  y: 315, size: 90 },  // in the tree
        { bird: "American Robin",    x: 1850, y: 284, size: 100 }, // on the fence
        { bird: "Blue Jay",          x: 2120, y: 365, size: 110 }  // on the fence
      ],
      feathers: [
        { bird: "Northern Cardinal", x: 500,  y: 590 },
        { bird: "American Robin",    x: 1300, y: 350 },  // on top of the hedge
        { bird: "Blue Jay",          x: 100,  y: 590 }   // behind where the mockingbird starts
      ],
      obstructions: [],
      friends: [
        { // Cardinal teaches Ascend
          reached: () => bird.targetX >= 900,
          meet: () => {
            say("Northern Cardinal", [
              "Hello there, Friend! It's so wonderful to see you this morning.",
              "Here, listen and learn my song. Lift your heart, and your wings will follow. I believe in you!"
            ], getSong("Ascend").keys);
            learnSong("Ascend");
            showStoryMessage("You learned the Ascend song:  " + songKeysText("Ascend") + "   Sing it to take to the air!");
          }
        },
        { // Robin unlocks backwards songs
          reached: () => bird.targetX >= 1700,
          meet: () => {
            backwardsLearned = true;
            playChime();
            say("American Robin", [
              "OMG Do you know the GREATEST secret about songs?!",
              "Sing a song BACKWARDS and it does the OPPOSITE! I know! I KNOW! It's incredible!!"
            ]);
            showStoryMessage("Songs played backwards now do the opposite move!");
          }
        },
        { // Blue Jay sends the bird back for its feather
          reached: () => bird.targetX >= 2090,
          meet: () => {
            playChime();
            say("Blue Jay", [
              "Well, well! A fellow copycat. I mimic the hawk, you know. KEEE-ARR! Flawless, isn't it?",
              "Now listen up. The wind blew my feather and dumped it way back where you started. Fetch it, darling. Chop chop!"
            ]);
            showStoryMessage("Sing Onward backwards to go Backward:  " + songKeysText("Onward", true));
          }
        }
      ]
    },

    // ---------- Level 2: the riverside woods ----------
    {
      title: "The North American Woods",
      completeTitle: "Woods Complete!",
      background: 'Landscapes/NorthAmerica2.jpeg',
      intro: [
        "The Mockingbird follows a stream past the last fence post and into the wild woods.",
        "Pines stretch up to scrape the clouds, and the stream has turned into a river that tumbles loudly over the rocks.",
        "The birds here are bigger, bolder, and not as familiar. Stay brave, little singer!"
      ],
      outro: "From the top of the tallest pine, the Mockingbird looks out over the river. The world is so much bigger than the backyard...",
      startMessage: "Hop Onward toward the tall pine. Something up there is tapping...",
      groundY: 620, leftEdge: 100, startX: 100, endX: 2300,
      ledges: [
        { left: 830, right: 1190, top: 500, // rocks past the rapids
          tooTall: "Those rocks are too tall to hop onto. Try flying up with Ascend!" }
      ],
      water: [
        { left: 560,  right: 820 },  // rapids under the falls
        { left: 1560, right: 1840 }  // river, right painting
      ],
      perched: [
        { bird: "Ivory-billed Woodpecker", x: 362,  y: 390, size: 90, bubbleLift: 15 },  // on the tall pine
        { bird: "Red-tailed Hawk",     x: 1165, y: 445, size: 120 }, // on the rocks
        { bird: "American Bald Eagle", x: 2210, y: 150, size: 140, bubbleBelow: true }  // top of the pines, far right
      ],
      feathers: [
        { bird: "Ivory-billed Woodpecker", x: 335,  y: 470, hidden: true }, // in the pine cone
        { bird: "Red-tailed Hawk",     x: 1700, y: 150 },              // above the river, needs Fly Higher
        { bird: "American Bald Eagle", x: 2310, y: 150, hidden: true } // in the high pine cone
      ],
      obstructions: [
        { name: "pine cone", image: "pinecone", x: 335, y: 470, size: 75, hides: "Ivory-billed Woodpecker" }, // on the tall pine, Peck it
        { name: "pine cone", image: "pinecone", x: 2310, y: 150, size: 75, hides: "American Bald Eagle" } // up high: Fly Higher, then Peck
      ],
      friends: [
        { // Woodpecker teaches Peck
          reached: () => bird.targetX >= 300,
          meet: () => {
            say("Ivory-billed Woodpecker", [
              "Tap-tap-tap. Busy. BUSY. Can't talk. Forty more holes to drill before lunch.",
              "...Fine. My feather's jammed in that pine cone, and I am NOT stopping work. Peck it open yourself. Like this!"
            ], getSong("Peck").keys);
            learnSong("Peck");
            showStoryMessage("You learned the Peck song:  " + songKeysText("Peck") + "   Sing it next to the pine cone!");
          }
        },
        { // Hawk teaches Fly Higher
          reached: () => bird.targetX >= 1100,
          meet: () => {
            say("Red-tailed Hawk", [
              "...Hm. A small one. I admire your courage to venture out into the wild skies.",
              "If you're looking for my feather, the wind carried it high above the river. You'll need to fly higher like this."
            ], getSong("Fly Higher").keys);
            learnSong("Fly Higher");
            showStoryMessage("You learned the Fly Higher song:  " + songKeysText("Fly Higher") + "   Use it to reach the Hawk's feather above the river!");
          }
        },
        { // Eagle at the top of the pines
          reached: () => abs(bird.x - 2210) < 220 && bird.y < 300, // flying high near the Eagle
          meet: () => {
            playChime();
            say("American Bald Eagle", [
              "You. Small bird. You are flying in MY sky. Up here, I take what I want: the best prey, the highest perches, even the hawk's famous cry.",
              "But your wings brought you all this way, so you may peck my feather out of that pine cone. Quickly, before I get hungry."
            ]);
            showStoryMessage("Peck open the pine cone beside the Bald Eagle before it gets hungry!");
          }
        }
      ]
    }
  ];
}

function draw() {
  cursor(ARROW); // buttons switch to a hand on hover
  switch (gameState) {
    case "menu":          menu();           break;
    case "storyPrologue": storyPrologue();  break;
    case "story":         storyMode();      break;
    case "storyComplete": storyComplete();  break;
    case "creative":      creativeMode();   break;
    case "encyclopedia":  encyclopedia();   break;
  }

  // clear half-sung songs after a pause
  if (millis() - lastNoteTime > noteTimeout) noteBuffer = [];
}

// ===== Input =====

function keyPressed() {
  startAudio();

  // ESC: close a bird page, otherwise go to the menu
  if (keyCode === 27) {
    if (selectedBird !== -1) selectedBird = -1;
    else gameState = "menu";
    return;
  }

  if (gameState === "menu") {
    // A = Take Flight, D = Sing Songs, G = View Collection
    let btn = menuButtons.find(b => b.key === key.toLowerCase());
    if (btn) {
      playNote(noteKeys.indexOf(btn.key));
      openMode(btn.target);
    }
  }
  else if (gameState === "storyPrologue" && keyCode === 13) { // ENTER
    storyIndex++;
    if (storyIndex >= level.intro.length) {
      gameState = "story";
      showStoryMessage(level.finished ? "You've already gathered every feather here. Explore as long as you like, then hop Onward past the end of the path to fly on." : level.startMessage);
    }
  }
  else if (gameState === "storyComplete" && keyCode === 13) {
    // next level, or menu after the last one
    if (currentLevel < levels.length - 1) {
      currentLevel++;
      startLevel(currentLevel);
    } else {
      currentLevel = 0;
      gameState = "menu";
    }
  }
  else if (gameState === "story" || gameState === "creative") {
    let i = noteKeys.indexOf(key.toLowerCase());
    if (i !== -1) singNote(i);
  }
}

function mousePressed() {
  startAudio();

  if (gameState === "menu") {
    for (let btn of menuButtons) if (btn.isHovered()) openMode(btn.target);
  }
  else if (gameState === "encyclopedia") {
    if (selectedBird !== -1) {
      // Play call replays, anywhere else closes
      if (mouseInRect(playCallButton)) playBirdCall(birds[selectedBird]);
      else if (mouseInRect(learnMoreButton)) window.open(birds[selectedBird].link, '_blank');
      else selectedBird = -1;
      return;
    }
    if (mouseInRect(artCredit)) window.open(artCredit.link, '_blank');
    for (let i = 0; i < birds.length; i++) {
      if (birds[i].unlocked && mouseInRect(cardRect(i))) {
        selectedBird = i;
        playBirdCall(birds[i]);
      }
    }
  }
}

function openMode(target) {
  noteBuffer = [];
  songFlash = null;
  selectedBird = -1;
  if (target === "story") startLevel(currentLevel);
  else gameState = target;
}

// ===== Singing (Story + Creative) =====

function singNote(i) {
  playNote(i);
  noteBuffer.push(i);
  if (noteBuffer.length > 4) noteBuffer.shift();
  lastNoteTime = millis();

  // match a learned song, forwards or backwards
  let sung = noteBuffer.map(n => noteKeys[n]).join('');
  for (let song of songs) {
    if (!song.learned) continue;
    let backwards = song.keys.split('').reverse().join('');
    if (sung.endsWith(song.keys)) performMove(song.name, song.keys.length);
    else if (backwardsLearned && sung.endsWith(backwards)) performMove(song.opposite, song.keys.length);
    else continue;
    return;
  }
}

// flash the song name, then do the move
function performMove(move, length) {
  songFlash = { name: move, time: millis(), notes: noteBuffer.slice(-length) };
  noteBuffer = [];
  if (gameState === "story") storyPerform(move);
  else { creativeMove = move; creativeMoveTime = millis(); }
}

function learnSong(name) { getSong(name).learned = true; playChime(); }

function getSong(name) { return songs.find(s => s.name === name); }
function getBird(name) { return birds.find(b => b.name === name); }

// song keys as text, like "A  F  G" (or backwards)
function songKeysText(name, backwards = false) {
  let keys = getSong(name).keys.toUpperCase().split('');
  return (backwards ? keys.reverse() : keys).join('  ');
}

// ===== Main Menu =====

function menu() {
  drawBackground(mainMenuImg);
  drawMockingbird(width / 2, 350 + sin(millis() / 500) * 6, 300, "R");

  // title
  cartouche(160, 36, 480, 130);
  fill(lapis);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(60);
  text("Birds of a Feather", width / 2, 84);

  // edition line
  fill(vermilion);
  textSize(15);
  let edW = spacedText("NORTH AMERICA EDITION", width / 2, 136, 3);
  stroke(goldLeaf);
  strokeWeight(1);
  for (let side of [-1, 1]) {
    let x1 = width / 2 + side * (edW / 2 + 14);
    line(x1, 136, x1 + side * 70, 136);
    noStroke();
    fill(goldLeaf);
    let dx = x1 + side * 76;
    quad(dx - 4, 136, dx, 132, dx + 4, 136, dx, 140);
    stroke(goldLeaf);
  }
  noStroke();

  for (let btn of menuButtons) btn.display();
}

// ===== Story Mode =====

// reset a level and show its intro
function startLevel(n) {
  level = levels[n];
  storyIndex = 0;
  bird = { x: level.startX, y: level.groundY, targetX: level.startX, targetY: level.groundY,
           flyUntil: 0, bumpTime: -9999, peckStart: -9999, facing: "R" };

  for (let f of level.feathers) {
    f.collected = f.owned === true; // owned feathers don't respawn
    f.loose = !f.hidden; // hidden ones show after their obstruction breaks
    f.drawY = f.y;
  }
  for (let fr of level.friends) fr.met = false;
  for (let o of level.obstructions) Object.assign(o, { broken: false, hitTime: -9999 });

  flyTipShown = hoverTipShown = false;
  storyMessage = "";
  speech = null;
  storyDoneTime = -1;
  gameState = "storyPrologue";
}

function storyPrologue() {
  drawBackground(level.backgroundImg, 0);
  drawMockingbird(width / 2, 245 + sin(millis() / 500) * 5, 180, "R");

  cartouche(40, 50, width - 80, 80);
  cartouche(40, 360, width - 80, 270);

  fill(lapis);
  textAlign(CENTER, CENTER);
  textSize(40);
  text(level.title, width / 2, 90);
  textSize(22);
  text(level.intro[storyIndex], 60, 380, width - 120, 120);
  textSize(18);
  text("Press ENTER to continue...", width / 2, 590);
}

function storyMode() {
  updateBird();

  // camera follows the bird
  let bg = level.backgroundImg;
  let stageW = bg ? bg.width * height / bg.height : 2450;
  let camX = constrain(bird.x - 250, 0, stageW - width);

  if (bg) image(bg, -camX, 0, stageW, height);

  push();
  translate(-camX, 0); 

  // hedge image
  for (let l of level.ledges) {
    if (!l.useHedgeImage) continue;
    let h = level.groundY - l.top + 20;
    drawPicture(hedgeImg, (l.left + l.right) / 2, l.top + h / 2, l.right - l.left, h);
  }

  // bird friends
  for (let p of level.perched) drawPicture(getBird(p.bird).spriteImg, p.x, p.y, p.size);

  // meet each friend once
  for (let fr of level.friends) {
    if (!fr.met && fr.reached()) {
      fr.met = true;
      fr.meet();
    }
  }

  // obstructions
  for (let o of level.obstructions) drawObstruction(o);

  // feathers
  for (let f of level.feathers) {
    if (f.collected || !f.loose) continue;

    // freed feathers float down
    if (f.hidden) f.drawY = lerp(f.drawY, level.groundY - 30, 0.05);
    let fy = f.drawY + (f.hidden ? 0 : sin(millis() / 400 + f.x) * 5);
    drawPicture(getBird(f.bird).featherImg, f.x, fy, 50);

    let landed = !f.hidden || abs(f.drawY - (level.groundY - 30)) < 4; // must land first
    if (landed && dist(bird.x, bird.y - birdSize / 2, f.x, fy) < 60) {
      f.collected = true;
      f.owned = true;
      getBird(f.bird).unlocked = true;
      playSound(sparkleSound);
      showStoryMessage("You tucked the " + f.bird + "'s feather under your wing! It's in your Encyclopedia.");
    }
  }

  // mockingbird (shakes on bump)
  let shake = millis() - bird.bumpTime < 300 ? sin(millis() / 20) * 4 : 0;
  let inAir = bird.y < surfaceAt(bird.x) - 5;
  let pecking = millis() - bird.peckStart < peckTime;
  drawMockingbird(bird.x + shake, bird.y - birdSize / 2, birdSize, bird.facing, inAir, pecking);
  // staff above the bird, below if near the top
  let staffY = bird.y - birdSize - 30;
  if (staffY < 110) staffY = bird.y + 70;
  drawNoteStaff(bird.x, staffY);

  drawSpeechBubble(camX);
  drawHintBubble(camX, staffY);

  pop();

  drawStoryHud();

  // level done shortly after the last feather (first time only)
  if (!level.finished && level.feathers.every(f => f.collected)) {
    if (storyDoneTime < 0) storyDoneTime = millis();
    if (millis() - storyDoneTime > 2500) {
      level.finished = true;
      gameState = "storyComplete";
    }
  }
}

function storyPerform(move) {
  if (move === "Onward")   moveBird(stepSize);
  if (move === "Backward") moveBird(-stepSize);

  if (move === "Ascend" || move === "Fly Higher") {
    bird.targetY = (move === "Ascend") ? flyY : flyHighY;
    bird.flyUntil = millis() + (move === "Ascend" ? 3000 : 4000);
    if (!flyTipShown) {
      flyTipShown = true;
      showStoryMessage("Up, up and away! Sing Onward while you're in the air to fly forward.");
    }
  }

  // Descend / Dive land right away
  if (move === "Descend" || move === "Dive") bird.flyUntil = 0;

  // Peck: hit a nearby obstruction
  if (move === "Peck") {
    bird.peckStart = millis();
    let o = level.obstructions.find(ob => !ob.broken && abs(ob.x - bird.x) < 150 &&
                                          abs(ob.y - (bird.y - birdSize / 2)) < 130);
    if (o) peckObstruction(o);
    else showStoryMessage("Peck, peck! Nothing here but air.");
  }
}

// one step forward (+) or back (-)
function moveBird(step) {
  let nextX = bird.targetX + step;
  let flying = millis() < bird.flyUntil || isWater(bird.targetX); // hovering counts
  let ledge = ledgeAt(nextX);

  if (nextX > level.endX && level.finished) {
    gameState = "storyComplete"; // replayed level: go past the end to finish
  }
  else if (nextX < level.leftEdge || nextX > level.endX) {
    showStoryMessage(step > 0 ? "The path ends here. Are there feathers you missed?" : "This is as far back as the path goes.");
  }
  else if (!flying && isWater(nextX)) {
    bird.bumpTime = millis();
    showStoryMessage("The water is too rough to cross on foot. Try flying over it!");
  }
  else if (!flying && ledge && surfaceAt(nextX) < surfaceAt(bird.targetX)) {
    bird.bumpTime = millis();
    showStoryMessage(ledge.tooTall);
  }
  else {
    bird.targetX = nextX;
  }
}

function updateBird() {
  // after flying, drop to whatever's below (keep hovering over water)
  if (millis() > bird.flyUntil) {
    if (isWater(bird.targetX)) {
      bird.targetY = flyY;
      if (!hoverTipShown) {
        hoverTipShown = true;
        showStoryMessage("Too wet to land! The Mockingbird flutters over the spray. Keep going to reach dry ground.");
      }
    } else {
      bird.targetY = surfaceAt(bird.targetX);
    }
  }

  // face the way it's moving
  if (bird.targetX < bird.x - 1) bird.facing = "L";
  if (bird.targetX > bird.x + 1) bird.facing = "R";

  bird.x = lerp(bird.x, bird.targetX, 0.1);
  bird.y = lerp(bird.y, bird.targetY, 0.08);
}

function ledgeAt(x)    { return level.ledges.find(l => x > l.left && x < l.right); }
function surfaceAt(x)  { return ledgeAt(x) ? ledgeAt(x).top : level.groundY; } // ground or ledge height
function isWater(x)    { return level.water.some(w => x > w.left && x < w.right); }

// break it open and free the feather
function peckObstruction(o) {
  o.hitTime = millis();
  o.broken = true;
  let f = level.feathers.find(fe => fe.bird === o.hides && fe.hidden);
  if (f) f.loose = true;
  playSound(breakSound);
  showStoryMessage("Crack! The " + o.name + " splits open, and a feather drifts down!");
}

// obstruction: spins + shrinks away when broken
function drawObstruction(o) {
  let img = (o.image === "pinecone") ? pineConeImg : null;
  let t = millis() - o.hitTime;
  let size = o.size;
  let angle = 0;
  let drop = 0;

  if (o.broken) {
    let p = t / 600;           // 0 -> 1 over 0.6 s
    if (p >= 1) return;        // gone
    size *= 1 - p;             // shrink
    angle = p * PI;            // spin
    drop = p * 60;             // fall a little
  }

  push();
  translate(o.x, o.y + drop);
  rotate(angle);
  drawPicture(img, 0, 0, size);
  pop();
}

// bird friend talks: lines show one after another
// keys (optional, like "afg") show on the last bubble
function say(birdName, lines, keys = "") {
  speech = { bird: birdName, lines: lines, keys: keys, time: millis() };
  playBirdCall(getBird(birdName), 0.3);
}

function lineDuration(line) { return max(3000, line.length * 55); } // longer lines stay up longer

// speech bubble over the talking bird (stage coords)
function drawSpeechBubble(camX) {
  if (!speech) return;
  let p = level.perched.find(b => b.bird === speech.bird);
  if (!p) return;
  if (p.x < camX - 40 || p.x > camX + width + 40) return; // off screen

  // which line is up
  let t = millis() - speech.time;
  let i = 0;
  while (i < speech.lines.length - 1 && t > lineDuration(speech.lines[i])) {
    t -= lineDuration(speech.lines[i]);
    i++;
  }
  let isLast = (i === speech.lines.length - 1);
  if (isLast && t > lineDuration(speech.lines[i]) + 2500) return; // done
  let words = speech.lines[i];
  let keys = isLast ? speech.keys : "";

  // size to fit (wraps ~240px), plus a row for keys
  textSize(15);
  let boxW = min(textWidth(words), 240) + 30;
  let lines = ceil(textWidth(words) / 215);
  let textH = lines * 20 + 20;
  let boxH = keys ? textH + 32 : textH;
  if (!isLast) boxH += 10; // room for the dots

  // above the bird (below if no room or bubbleBelow), kept on screen
  let img = getBird(speech.bird).spriteImg;
  let halfH = (img ? p.size * img.height / img.width : p.size) / 2;
  let lift = p.bubbleLift || 0;
  let tipX = p.x;
  let above = !p.bubbleBelow && p.y - halfH - lift - boxH - 15 > 10;
  let tipY = above ? p.y - halfH - lift : p.y + halfH;
  let boxX = constrain(tipX - boxW / 2, camX + 10, camX + width - boxW - 10);
  let boxY = above ? tipY - boxH - 15 : tipY + 15;
  let edgeY = above ? boxY + boxH : boxY; // tail side

  // bubble + tail
  stroke(goldLeaf);
  strokeWeight(2);
  fill(parchment[0], parchment[1], parchment[2], 245);
  triangle(tipX - 10, edgeY, tipX + 10, edgeY, tipX, above ? tipY - 3 : tipY + 3);
  rect(boxX, boxY, boxW, boxH, 14);
  noStroke();
  rect(tipX - 9, above ? edgeY - 4 : edgeY, 18, 4); // hide the seam

  fill(lapis);
  textAlign(CENTER, CENTER);
  text(words, boxX + 15, boxY, boxW - 30, textH);

  // song keys, centered
  let chipX = boxX + boxW / 2 - (keys.length * 26 - 4) / 2;
  for (let k of keys) chipX = drawKeyChip(k, chipX, boxY + textH + 6, 22) + 4;

  // more-to-come dots
  if (!isLast) {
    fill(160, 140, 120);
    textSize(13);
    text("• • •", boxX + boxW / 2, boxY + boxH - 11);
  }
}

// hint box by the mockingbird (stage coords), above the staff or below it near the top
function drawHintBubble(camX, staffY) {
  if (millis() - storyMessageTime > hintTime || storyMessage === "") return;
  textSize(16);
  let boxW = min(textWidth(storyMessage), 300) + 44;
  let boxH = ceil(textWidth(storyMessage) / 285) * 21 + 26;
  let boxY = staffY < bird.y ? staffY - 72 - boxH : staffY + 32;
  boxY = constrain(boxY, 10, height - 70 - boxH); // clear of the control bar
  let boxX = constrain(bird.x - boxW / 2, camX + 10, camX + width - boxW - 10);
  cartouche(boxX, boxY, boxW, boxH);
  fill(lapis);
  textAlign(CENTER, CENTER);
  text(storyMessage, boxX + 22, boxY, boxW - 44, boxH);
}

function showStoryMessage(msg) { storyMessage = msg; storyMessageTime = millis(); }

function drawStoryHud() {
  // control bar: feathers, songs, menu keys
  let barY = 668; // bar center
  cartouche(20, barY - 25, width - 40, 50);
  textAlign(LEFT, CENTER);

  let found = level.feathers.filter(f => f.collected).length;
  fill(lapis);
  textSize(15);
  text("Feathers " + found + "/" + level.feathers.length, 36, barY);

  let x = 150;
  for (let song of songs.filter(s => s.learned)) x = drawSongControl(song, x, barY) + 18;

  drawMenuKeysHint(barY);
}

// song name (+ backwards move) over its keys, returns next x
function drawSongControl(song, x, y) {
  let hint = (backwardsLearned && song.opposite) ? "↺ " + song.opposite : "";
  textSize(13);
  let nameW = textWidth(song.name);
  textSize(10);
  let hintW = hint ? textWidth(hint) + 6 : 0;

  textAlign(LEFT, CENTER);
  fill(lapis);
  textSize(13);
  text(song.name, x, y - 11);
  if (hint) {
    fill(inkSoft);
    textSize(10);
    text(hint, x + nameW + 6, y - 10);
  }

  let chipX = x;
  for (let k of song.keys) chipX = drawKeyChip(k, chipX, y + 10, 18) + 3;
  return x + max(nameW + hintW, chipX - x);
}

// "ESC Menu" on the right
function drawMenuKeysHint(y) {
  fill(inkSoft);
  textSize(11);
  textAlign(RIGHT, CENTER);
  text("ESC Menu", width - 36, y);
}

function storyComplete() {
  drawBackground(level.backgroundImg, 1);
  drawMockingbird(width / 2, 285 + sin(millis() / 400) * 8, 180, "R");

  cartouche(100, 60, width - 200, 100);
  cartouche(100, 400, width - 200, 210);

  fill(lapis);
  textAlign(CENTER, CENTER);
  textSize(50);
  text(level.completeTitle, width / 2, 110);
  // outro
  textSize(19);
  text(level.outro, 125, 410, width - 250, 80);

  let learned = songs.filter(s => s.learned).length;
  textSize(16);
  text("Feathers collected: " + level.feathers.length + "   ·   Songs known: " + learned, width / 2, 505);

  let next = levels[currentLevel + 1];
  textSize(18);
  text(next ? "Next stop: " + next.title : "More of the world is coming soon...", width / 2, 540);
  text(next ? "Press ENTER to fly on" : "Press ENTER to return to the menu", width / 2, 572);
}

// ===== Creative Mode =====

function creativeMode() {
  drawBackground(mainMenuImg);

  // mockingbird does the move
  let bx = width / 2, by = 410, size = 120, facing = "R";
  let p = (millis() - creativeMoveTime) / 800; // 0 -> 1
  let swing = sin(p * PI);                        // 0 -> 1 -> 0 ("arc" is taken by p5)
  // how far each move goes: [x, y]
  let moves = { Onward: [60, 0], Backward: [-60, 0], Ascend: [0, -120], Descend: [0, 40],
                "Fly Higher": [0, -200], Dive: [0, 80], Peck: [0, 0], Grab: [0, 30] };
  if (p < 1 && moves[creativeMove]) {
    bx += moves[creativeMove][0] * swing;
    by += moves[creativeMove][1] * swing;
    if (creativeMove === "Backward") facing = "L";
    if (creativeMove === "Peck") bx += sin(p * TWO_PI * 2) * 12;
  } else {
    by += sin(millis() / 300) * 4; // bob
  }
  let inAir = p < 1 && (creativeMove === "Ascend" || creativeMove === "Fly Higher" || creativeMove === "Dive");
  let pecking = p < 1 && (creativeMove === "Peck" || (creativeMove === "Grab" && p > 0.3 && p < 0.7));
  drawMockingbird(bx, by, size, facing, inAir, pecking);
  drawNoteStaff(width / 2, 300);

  // title
  cartouche(200, 25, 400, 100);
  fill(lapis);
  textAlign(CENTER, CENTER);
  textSize(40);
  text("Creative Mode", width / 2, 60);
  textSize(18);
  text("Sing to your heart's content!", width / 2, 100);

  // control bar: note keys, then learned songs
  let barY = 668;
  cartouche(20, barY - 25, width - 40, 50);
  let x = 36;
  for (let k of noteKeys) x = drawKeyChip(k, x, barY, 22) + 4;
  x += 20;
  for (let song of songs.filter(s => s.learned)) x = drawSongControl(song, x, barY) + 18;
  drawMenuKeysHint(barY);
}

// ===== Encyclopedia =====

// card position, 4-column grid
function cardRect(i) {
  let w = 165, h = 205, gap = 20;
  let left = (width - (4 * w + 3 * gap)) / 2;
  return { x: left + (i % 4) * (w + gap), y: 140 + floor(i / 4) * (h + gap), w: w, h: h };
}

function encyclopedia() {
  background(222, 205, 170); // darker tan so cards pop

  fill(lapis);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(44);
  text("Bird Encyclopedia", width / 2, 60);
  textSize(18);
  let found = birds.filter(b => b.unlocked).length;
  text("Birds discovered: " + found + " / " + birds.length, width / 2, 105);

  // cards
  for (let i = 0; i < birds.length; i++) {
    let b = birds[i];
    let r = cardRect(i);
    let hover = b.unlocked && selectedBird === -1 && mouseInRect(r);

    cartouche(r.x, r.y, r.w, r.h, hover);
    noStroke();

    textAlign(CENTER, CENTER);
    if (b.unlocked) {
      drawBirdPicture(b, r.x + r.w / 2, r.y + 72, 115);
      if (b.endangered) drawEndangeredTag(r.x + r.w / 2, r.y + 18);
      fill(lapis);
      textSize(15);
      text(b.name, r.x + 10, r.y + 140, r.w - 20, 50);
    } else {
      fill(150, 130, 110);
      textSize(40);
      text("???", r.x + r.w / 2, r.y + 90);
      textSize(11);
      text(b.region, r.x + 10, r.y + 165, r.w - 20, 32);
    }
  }

  fill(lapis);
  textSize(16);
  text("Click a bird to read its page   |   ESC = Menu", width / 2, 648);

  // landscape credit (click to open)
  let creditHover = selectedBird === -1 && mouseInRect(artCredit);
  fill(creditHover ? vermilion : inkSoft);
  textSize(14);
  text("Landscape paintings by Alexander Helwig Wyant (Artvee)  ↗", width / 2, artCredit.y + artCredit.h / 2);
  if (creditHover) cursor(HAND);

  if (selectedBird !== -1) drawBirdPage(birds[selectedBird]);
}

function drawBirdPage(b) {
  // dim, then the page
  fill(0, 0, 0, 120);
  rect(0, 0, width, height);
  cartouche(100, 120, 600, 460);
  noStroke();

  drawBirdPicture(b, width / 2, 245, 210);
  drawPicture(b.featherImg, 630, 190, 70); // feather in the corner

  textAlign(CENTER, CENTER);
  fill(lapis);
  textSize(30);
  text(b.name, width / 2, 380);
  textSize(16);
  text("Found in: " + b.region, width / 2, 412);
  if (b.endangered) drawEndangeredTag(width / 2, 140);
  textSize(17);
  text(b.fact, 125, 426, 550, 74);
  pageButton(playCallButton, "▶  Play call");
  pageButton(learnMoreButton, "Learn more  ↗");

  fill(inkSoft);
  textSize(13);
  text("Click anywhere else to close", width / 2, 562);
}

// red "ENDANGERED" tag, centered at (x, y)
function drawEndangeredTag(x, y) {
  push(); // keep the page's text color and size
  textSize(11);
  let w = textWidth("ENDANGERED") + 18;
  noStroke();
  fill(vermilion);
  rect(x - w / 2, y - 9, w, 18, 9);
  fill(parchment);
  textAlign(CENTER, CENTER);
  text("ENDANGERED", x, y);
  pop();
}

// small button on a bird page
function pageButton(r, label) {
  let hover = mouseInRect(r);
  cartouche(r.x, r.y, r.w, r.h, hover);
  noStroke();
  fill(hover ? vermilion : lapis);
  textSize(15);
  text(label, r.x + r.w / 2, r.y + r.h / 2);
  if (hover) cursor(HAND);
}

// entry painting, fit inside a size x size square
function drawBirdPicture(b, x, y, size) {
  let img = b.entryImg;
  if (!img) return;
  let w = (img.width >= img.height) ? size : size * img.width / img.height;
  drawPicture(img, x, y, w);
}

// ===== Images =====

// smaller copy so big images draw fast (once, on load)
function shrinkImage(img, maxSize) {
  if (img.width <= maxSize && img.height <= maxSize) return img;
  let small = img.get(); // ("copy" is taken by p5)
  small.resize(img.width >= img.height ? maxSize : 0, img.width >= img.height ? 0 : maxSize);
  return small;
}

// shrink + add a soft glow around the outline (once, on load)
function makeSprite(img, maxSize) {
  img = shrinkImage(img, maxSize);
  let pad = ceil(max(img.width, img.height) * glowSize);
  let g = createGraphics(img.width + pad * 2, img.height + pad * 2);
  g.pixelDensity(1);
  g.drawingContext.shadowColor = glowColor;
  g.drawingContext.shadowBlur = pad * 0.7;
  for (let i = 0; i < 4; i++) g.image(img, pad, pad); // stack for a stronger glow
  img.glow = g;
  return img;
}

// image centered at (x, y), w wide, keeps its shape unless h is given. Uses the glow if it has one.
function drawPicture(img, x, y, w, h) {
  if (!img) return; // still loading
  if (h === undefined) h = w * img.height / img.width;
  let pic = img.glow || img;
  imageMode(CENTER);
  image(pic, x, y, pic.width * w / img.width, pic.height * h / img.height);
  imageMode(CORNER);
}

// fill the screen without stretching. scroll: 0 = left, 1 = right
function drawBackground(img, scroll = 0) {
  if (!img) return background(225);
  let s = max(width / img.width, height / img.height);
  image(img, -(img.width * s - width) * scroll, -(img.height * s - height) / 2, img.width * s, img.height * s);
}

// mockingbird facing "L" or "R": pecking > flying > standing
function drawMockingbird(x, y, size, facing, flying = false, pecking = false) {
  drawPicture(mb[facing + (pecking ? "P" : flying ? "F" : "")], x, y, size);
}

// ===== Interface Helpers =====

class Button {
  constructor(x, y, w, h, label, target, key) {
    this.r = { x: x, y: y, w: w, h: h };
    this.label = label;
    this.target = target; // mode to open
    this.key = key;       // shortcut key
  }

  isHovered() { return mouseInRect(this.r); }

  // parchment button, lifts + turns vermilion on hover
  display() {
    let hover = this.isHovered();
    let lift = hover ? 3 : 0;
    let r = this.r;
    cartouche(r.x, r.y - lift, r.w, r.h, hover);

    noStroke();
    fill(hover ? vermilion : lapis);
    textSize(27);
    textAlign(CENTER, CENTER);
    text(this.label, r.x + r.w / 2, r.y + r.h / 2 - lift - 2);

    // key tab on the top edge
    if (this.key) drawKeyChip(this.key, r.x + r.w / 2 - 12, r.y - lift, 24);
    if (hover) cursor(HAND);
  }
}

// parchment label: double gold border + diamonds, manuscript style
function cartouche(x, y, w, h, highlight = false) {
  let trim = highlight ? vermilion : goldLeaf;

  // soft shadow
  drawingContext.shadowColor = 'rgba(40, 30, 20, 0.35)';
  drawingContext.shadowBlur = highlight ? 16 : 10;
  drawingContext.shadowOffsetY = highlight ? 5 : 3;
  noStroke();
  fill(parchment[0], parchment[1], parchment[2], highlight ? 250 : 235);
  rect(x, y, w, h, 6);
  drawingContext.shadowColor = 'rgba(0, 0, 0, 0)';
  drawingContext.shadowBlur = 0;
  drawingContext.shadowOffsetY = 0;

  // double border
  noFill();
  stroke(trim);
  strokeWeight(2);
  rect(x, y, w, h, 6);
  stroke(trim[0], trim[1], trim[2], 150);
  strokeWeight(1);
  rect(x + 5, y + 5, w - 10, h - 10, 3);

  // side diamonds
  noStroke();
  fill(trim);
  for (let dx of [x, x + w]) {
    quad(dx - 6, y + h / 2, dx, y + h / 2 - 6, dx + 6, y + h / 2, dx, y + h / 2 + 6);
  }
}

// IM Fell English from Google Fonts
function loadGameFont() {
  let link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=IM+Fell+English&display=swap';
  document.head.appendChild(link);
}

function mouseInRect(r) { return mouseX > r.x && mouseX < r.x + r.w && mouseY > r.y && mouseY < r.y + r.h; }

// notes on a little staff
function drawNoteStaff(cx, cy) {
  let flashing = songFlash && millis() - songFlash.time < 800;
  let notes = flashing ? songFlash.notes : noteBuffer;
  if (notes.length === 0) return;

  stroke(255, 255, 255, 170);
  strokeWeight(1);
  let staffW = max(140, notes.length * 30 + 20);
  for (let i = 0; i < 5; i++) line(cx - staffW / 2, cy - i * 10, cx + staffW / 2, cy - i * 10);
  noStroke();

  let fade = flashing ? 255 : map(millis() - lastNoteTime, 0, noteTimeout, 255, 40, true);
  textAlign(CENTER, CENTER);
  for (let j = 0; j < notes.length; j++) {
    let n = notes[j];
    let nx = cx - 45 + j * 30;
    let ny = cy - n * 10;
    if (flashing) {
      fill(255, 255, 200, 160);
      circle(nx, ny, 28);
    }
    let c = noteColors[n];
    fill(red(c), green(c), blue(c), fade);
    circle(nx, ny, 18);
    fill(60, 50, 70, fade);
    textSize(11);
    text(noteKeys[n].toUpperCase(), nx, ny);
  }

  if (flashing) {
    fill(255);
    stroke(lapis);
    strokeWeight(3);
    textSize(20);
    text("♪ " + songFlash.name + "!", cx, cy - 55);
    noStroke();
  }
}

// text with extra space between letters, centered on x. Returns its width.
function spacedText(words, x, y, spacing) {
  let w = textWidth(words) + spacing * (words.length - 1) + spacing * 2 * (words.split(" ").length - 1);
  let cx = x - w / 2;
  textAlign(LEFT, CENTER);
  for (let ch of words) {
    text(ch, cx, y);
    cx += textWidth(ch) + spacing + (ch === " " ? spacing * 2 : 0); // wider gaps between words
  }
  textAlign(CENTER, CENTER);
  return w;
}

// key chip in its note color, returns next x
function drawKeyChip(k, x, y, size) {
  let i = noteKeys.indexOf(k);
  noStroke();
  fill(noteColors[i]);
  rect(x, y - size / 2, size, size, size * 0.25);
  fill(60, 50, 70);
  textAlign(CENTER, CENTER);
  textSize(size * 0.55);
  text(k.toUpperCase(), x + size / 2, y);
  return x + size;
}

// ===== Sound =====

// load a .wav or .mp3, then run onLoad with it
function loadGameSound(path, onLoad) {
  fetch(path)
    .then(response => response.arrayBuffer())
    .then(data => audioCtx.decodeAudioData(data))
    .then(onLoad);
}

// make the audio context + load notes (runs first in setup)
function loadNoteSounds() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  noteFiles.forEach((f, i) => loadGameSound(f, sound => noteSounds[i] = sound));
}

// play a sound after a delay (sec). Returns it so it can be stopped.
function playSound(sound, delay = 0) {
  if (!audioCtx || !sound) return null;
  let source = audioCtx.createBufferSource();
  source.buffer = sound;
  source.connect(audioCtx.destination);
  source.start(audioCtx.currentTime + delay);
  return source;
}

// bird call, stops the last one
function playBirdCall(b, delay = 0) {
  if (callPlaying) callPlaying.stop();
  callPlaying = playSound(b.callSound, delay);
}
// browsers need a click or key before sound
function startAudio() {
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playNote(i, delay = 0) { playSound(noteSounds[i], delay); } // note 0-4 (C6 ... A6)

function playChime() { playNote(0); playNote(2, 0.1); playNote(3, 0.2); } // C6 E6 G6