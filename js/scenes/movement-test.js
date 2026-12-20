import { STAGE_1_COLLISION } from "../../assets/stages/stage-1/collision.js";

// Confirmed Bill sprite map from the user's visual catalog review (ContraSheet1).
const SPRITE = (n) => `assets/sprites/extracted/sprite_${String(n).padStart(3, "0")}.png`;
const SPRITES = {
  stand: {
    upLeft: [1, 3], upRight: [2, 4],
    sideLeft: [5, 7], sideRight: [6, 8]
  },
  fireDiagonal: {
    upLeft: [9, 10, 13, 21, 22],
    upRight: [11, 12, 14, 23, 24],
    downLeft: [15, 16, 19], downRight: [17, 18, 20]
  },
  run: { left: [25, 26, 29], right: [27, 28, 30] },
  fireSideWalk: {
    left: [5, 26, 29, 7, 25],
    right: [6, 27, 28, 30, 8]
  },
  crouch: { left: 35, right: 36 },
  jump: {
    left: [31, 32, 37, 38, 40],
    right: [33, 34, 39]
  },
  water: { standLeft: 51, standRight: 52, swimLeft: 53, swimRight: 54, dive: 55 },
  stage2: { standFire: 56, obstacle: 57, runForward: [58, 59], proneFire: 60, death: 61 },
  death: {
    right: [41, 42, 45, 46, 49],
    left: [43, 44, 47, 48, 50]
  }
};

export function startMovementTest({ playerCount = 1, onExit }) {
  const root = document.createElement("main");
  root.className = "movement-test";
  root.innerHTML = `
    <svg aria-hidden="true" width="0" height="0" style="position:absolute"><filter id="stage-sharpen-150" x="-10%" y="-10%" width="120%" height="120%"><feConvolveMatrix order="3" kernelMatrix="0 -0.25 0 -0.25 2 -0.25 0 -0.25 0" edgeMode="duplicate"/></filter></svg>
    <header class="test-hud">
      <div>CONTRA VIETNAM</div>
    </header>
    <div class="game-scoreboard" aria-label="Wynik i życia">
      <div class="score-line"><span>1UP</span><strong>000000</strong></div>
      <div class="lives-line"><strong class="life-icons" aria-label="3 życia"><img src="assets/sprites/extracted/ContraSheet8/sprite_040.png" alt=""><img src="assets/sprites/extracted/ContraSheet8/sprite_040.png" alt=""><img src="assets/sprites/extracted/ContraSheet8/sprite_040.png" alt=""></strong></div>
    </div>
    <div class="test-world">
      <img class="test-stage-background test-stage-part-1" src="assets/stages/plansza1-1.jpeg" alt=""><img class="test-stage-background test-stage-part-2" src="assets/stages/plansza1-2.jpeg" alt="">
      <div class="test-collision-layer" aria-hidden="true"></div>
      <div class="test-ruler test-ruler-top" aria-hidden="true"></div>
      <div class="test-ruler test-ruler-bottom" aria-hidden="true"></div>
      <div class="test-height-ruler" aria-hidden="true"></div>
      <div class="test-pause-overlay" hidden>PAUZA<br><small>P — WZNÓW</small></div>
      <div class="test-gameover-overlay" hidden>GAME OVER<br><small>ESC — MENU</small></div>
      <div class="test-player"><img alt="Bohater Contra"></div>
      <div class="test-enemies" aria-label="Przeciwnicy"></div>
    </div>
    <footer class="test-footer">MAPOWANIE SPRITE’ÓW BILLA · ${playerCount} GRACZ</footer>
  `;
  document.body.append(root);

  const world = root.querySelector(".test-world");
  // Scale the new 384px-tall panorama to the playfield instead of using
  // the previous 208px artwork reference (which made this panorama oversized).
  const STAGE_ZOOM = 1.6;
  // Połówki panoramy mają około 200 px wspólnego fragmentu przy wieży.
  // Nakładamy je na siebie, zamiast doklejać drugi obraz za pierwszym.
  const STAGE_OVERLAP_SOURCE_PIXELS = 200;
  let stageScale = (world.clientHeight * 0.75 * STAGE_ZOOM) / 384;
  let stageWidth = 4914 * stageScale;
  const groundBase = () => world.clientHeight * 0.34;
  let cameraX = 0;
  const stageBackground = root.querySelector(".test-stage-part-1");
  const stageBackground2 = root.querySelector(".test-stage-part-2");
  // Preview both new panorama halves side by side at natural proportions.
  // Collision data is deliberately untouched during this visual-fit pass.
  function sizeStageArtwork() {
    const firstWidth = stageBackground.naturalWidth || 2457;
    const secondWidth = stageBackground2.naturalWidth || 2457;
    stageWidth = (firstWidth + secondWidth - STAGE_OVERLAP_SOURCE_PIXELS) * stageScale;
    for (const part of [stageBackground, stageBackground2]) {
      part.style.width = `${part.naturalWidth * stageScale}px`;
      part.style.height = `${part.naturalHeight * stageScale}px`;
      part.style.bottom = `${groundBase() - 50 * stageScale - 30}px`;
      part.style.filter = "url(#stage-sharpen-150)";
    }
    stageBackground2.style.left = `${(firstWidth - STAGE_OVERLAP_SOURCE_PIXELS) * stageScale}px`;
  }
  const onArtworkLoaded = () => {
    if (stageBackground.complete && stageBackground.naturalWidth && stageBackground2.complete && stageBackground2.naturalWidth) sizeStageArtwork();
  };
  if (stageBackground.complete && stageBackground.naturalWidth && stageBackground2.complete && stageBackground2.naturalWidth) sizeStageArtwork();
  else {
    stageBackground.addEventListener("load", onArtworkLoaded);
    stageBackground2.addEventListener("load", onArtworkLoaded);
  }
  const collisionLayer = root.querySelector(".test-collision-layer");
  const rulers = [...root.querySelectorAll(".test-ruler")];
  const heightRuler = root.querySelector(".test-height-ruler");
  // Horizontal scale stays at 10 source pixels per metre. Bill's 109px standing sprite represents 2 vertical metres.
  const HORIZONTAL_SOURCE_PIXELS_PER_METER = 10;
  const VERTICAL_PIXELS_PER_METER = 109 / 2;
  const heightRulerMarks = [];
  function buildHeightRuler() {
    heightRuler.replaceChildren();
    heightRulerMarks.length = 0;
    const minMeter = Math.floor(-groundBase() / VERTICAL_PIXELS_PER_METER);
    const maxMeter = Math.ceil((world.clientHeight - groundBase()) / VERTICAL_PIXELS_PER_METER);
    for (let meters = minMeter; meters <= maxMeter; meters += 1) {
      const mark = document.createElement("span");
      mark.className = "test-height-mark" + (meters % 5 === 0 ? " is-major" : "") + (meters === 0 ? " is-zero" : "");
      mark.innerHTML = "<i></i>" + (meters % 5 === 0 || meters === 0 ? "<b>" + meters + " m</b>" : "");
      heightRuler.append(mark);
      heightRulerMarks.push({ element: mark, meters });
    }
  }
  function updateHeightRuler() {
    for (const mark of heightRulerMarks) {
      const screenY = world.clientHeight - (groundBase() + mark.meters * VERTICAL_PIXELS_PER_METER);
      mark.element.style.top = screenY + "px";
      mark.element.style.display = screenY < -8 || screenY > world.clientHeight + 8 ? "none" : "block";
    }
  }
  buildHeightRuler();
  const rulerMarks = [];
  const totalMeters = Math.floor((4914 - STAGE_OVERLAP_SOURCE_PIXELS) / HORIZONTAL_SOURCE_PIXELS_PER_METER);
  // One tick per metre. The top ruler projects vertical guide lines down through
  // the playfield, making X coordinates easy to transfer to the map.
  for (let meters = 0; meters <= totalMeters; meters += 1) {
    const major = meters % 20 === 0;
    const topMark = document.createElement("span");
    topMark.className = `test-ruler-mark test-ruler-guide${major ? " is-major" : ""}`;
    topMark.innerHTML = major ? `<i></i><b>${meters} m</b>` : "<i></i>";
    const bottomMark = document.createElement("span");
    bottomMark.className = `test-ruler-mark test-ruler-tick${major ? " is-major" : ""}`;
    bottomMark.innerHTML = major ? `<i></i><b>${meters} m</b>` : "<i></i>";
    rulers[0].append(topMark);
    rulers[1].append(bottomMark);
    rulerMarks.push({ elements: [topMark, bottomMark], sourceX: meters * HORIZONTAL_SOURCE_PIXELS_PER_METER });
  }
  function updateRuler() {
    for (const mark of rulerMarks) {
      const screenX = mark.sourceX * stageScale - cameraX;
      for (const element of mark.elements) {
        element.style.transform = `translateX(${screenX}px)`;
        element.style.display = screenX < -30 || screenX > world.clientWidth + 30 ? "none" : "block";
      }
    }
  }
  updateHeightRuler();
  const surfaces = STAGE_1_COLLISION.surfaces;
  let mappingMode = false;

  function drawCollisionMap() {
    collisionLayer.replaceChildren();
    collisionLayer.classList.toggle("is-visible", mappingMode);
    for (const surface of surfaces) {
      const line = document.createElement("div");
      line.className = "test-collision-line";
      line.dataset.surface = surface.id;
      const number = document.createElement("b");
      number.className = "test-collision-number";
      number.textContent = String(surfaces.indexOf(surface) + 1);
      line.append(number);
      line.style.left = `${surface.start * HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale}px`;
      line.style.width = `${(surface.end - surface.start) * HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale}px`;
      line.style.bottom = `${groundBase() + surface.height * VERTICAL_PIXELS_PER_METER}px`;
      if (surface.endHeight !== undefined) {
        const rise = (surface.endHeight - surface.height) * VERTICAL_PIXELS_PER_METER;
        const width = (surface.end - surface.start) * HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale;
        line.style.transform = `rotate(${-Math.atan2(rise, width) * 180 / Math.PI}deg)`;
        line.style.transformOrigin = "left bottom";
      }
      collisionLayer.append(line);
    }
  }

  function surfaceHeightAt(surface, meterX) {
    if (surface.endHeight === undefined) return surface.height;
    const progress = Math.max(0, Math.min(1, (meterX - surface.start) / (surface.end - surface.start)));
    return surface.height + (surface.endHeight - surface.height) * progress;
  }

  function surfaceAt(worldX) {
    const meterX = worldX / (HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale);
    const candidates = surfaces.filter(surface => meterX >= surface.start && meterX <= surface.end);
    // Where a lower/upper ledge overlaps the main route, keep Bill on the
    // surface whose height is closest to his current feet position.
    return candidates.sort((a, b) =>
      Math.abs(surfaceHeightAt(a, meterX) * VERTICAL_PIXELS_PER_METER - y) - Math.abs(surfaceHeightAt(b, meterX) * VERTICAL_PIXELS_PER_METER - y)
    )[0] || null;
  }

  drawCollisionMap();
  const player = root.querySelector(".test-player");
  const img = player.querySelector("img");
  const spriteCache = new Map();
  for (let n = 1; n <= 61; n++) {
    const cached = new Image();
    cached.src = SPRITE(n);
    spriteCache.set(n, cached);
    if (cached.decode) cached.decode().catch(() => {});
  }
  const startX = 12 * HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale;
  const startY = -0.5 * VERTICAL_PIXELS_PER_METER;
  let x = startX;
  const startingSurface = surfaces.find(surface => (x + 27) / (HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale) >= surface.start && (x + 27) / (HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale) <= surface.end);
  let y = startY; // Bill starts at approximately 12 m horizontally
  let vy = 0; // positive means upward
  let facing = 1;
  let onGround = true;
  let crouching = false;
  let moveDirection = 0;
  let last = 0;
  let walkClock = 0;
  let airborneKind = "jump";
  // Platforma, z której Bill właśnie zeskakuje w dół — pomijamy ją przy lądowaniu.
  let dropThroughSurface = null;
  let previousMoveDirection = 0;
  let jumpClock = 0;
  let fireClock = 0;
  let running = true;
  let paused = false;
  const pauseOverlay = root.querySelector(".test-pause-overlay");
  const keys = new Set();
  const shots = [];
  const enemyLayer = root.querySelector(".test-enemies");
  const enemyFrames = [74, 75, 76, 77];
  const enemies = [];
  const enemyShots = [];
  const livesDisplay = root.querySelector(".life-icons");
  const gameOverOverlay = root.querySelector(".test-gameover-overlay");
  let lives = 3;
  let invulnerabilityTime = 0;
  let gameOver = false;
  function renderLives() {
    livesDisplay.innerHTML = Array.from({ length: lives }, () =>
      '<img src="assets/sprites/extracted/ContraSheet8/sprite_040.png" alt="">'
    ).join("");
    livesDisplay.setAttribute("aria-label", `${lives} ${lives === 1 ? "życie" : "życia"}`);
  }
  function clearEnemyShots() {
    enemyShots.forEach(shot => shot.element.remove());
    enemyShots.length = 0;
  }
  function loseLife() {
    if (invulnerabilityTime > 0 || gameOver) return;
    lives = Math.max(0, lives - 1);
    renderLives();
    shots.forEach(shot => shot.element.remove());
    shots.length = 0;
    clearEnemyShots();
    fireClock = 0;
    keys.clear();
    crouching = false;
    dropThroughSurface = null;
    if (lives === 0) {
      gameOver = true;
      gameOverOverlay.hidden = false;
      player.style.opacity = "1";
      return;
    }
    x = startX;
    y = startY;
    vy = 0;
    onGround = true;
    facing = 1;
    cameraX = 0;
    invulnerabilityTime = 2.0;
    walkClock = 0;
    airborneKind = "jump";
  }
  renderLives();
  // Stałe pozycje przeciwników: przypisane do wskazanych przez użytkownika platform.
  // Gdy użytkownik podał tylko numer platformy, ustawiamy żołnierza mniej więcej pośrodku.
  const enemyPlacements = [
    { platform: 2, x: 52, type: "shooting" },
    // Pierwsze nowe typy dopiero od 80 m, żeby początek trasy był spokojniejszy.
    { platform: 8, x: 82, type: "running" },
    { platform: 11, x: 90, type: "running" },
    { platform: 12, x: 97.25, type: "shooting" },
    { platform: 9, x: 100, type: "shooting" },
    { platform: 8, x: 124, type: "shooting" },
    { platform: 10, x: 150, type: "shooting" },
    { platform: 16, x: 202, type: "shooting" },
    { platform: 24, x: 240, type: "shooting" },
    { platform: 29, x: 295, type: "shooting" },
    { platform: 22, x: 320, type: "shooting" },
    { platform: 27, x: 344, type: "shooting" },
    { platform: 31, x: 344, type: "shooting" },
    { platform: 27, x: 411, type: "shooting" },
    { platform: 33, x: 436, type: "shooting" },
    { platform: 37, x: 427, type: "shooting" }
  ];
  const enemySpecs = enemyPlacements.map(({ platform, x, type = "shooting" }) => {
    const surface = surfaces.find(item => item.id === `platform-${platform}`);
    if (!surface || x < surface.start || x > surface.end) {
      console.warn(`Nieprawidłowa pozycja przeciwnika na platformie ${platform} przy ${x} m`);
      return null;
    }
    return {
      type,
      x,
      height: surfaceHeightAt(surface, x),
      direction: 1,
      platformStart: surface.start,
      platformEnd: surface.end
    };
  }).filter(Boolean);
  for (const spec of enemySpecs) {
    const element = document.createElement("div");
    element.className = "test-enemy";
    const enemyImg = document.createElement("img");
    enemyImg.src = "assets/sprites/extracted/ContraSheet3/sprite_006.png";
    enemyImg.alt = "";
    element.append(enemyImg);
    enemyLayer.append(element);
    enemies.push({
      element,
      image: enemyImg,
      type: spec.type,
      x: spec.x,
      height: spec.height,
      direction: spec.direction,
      platformStart: spec.platformStart,
      platformEnd: spec.platformEnd,
      baseX: spec.x,
      frameClock: 0,
      frameIndex: -1,
      fireClock: 0.4 + (enemies.length % 4) * 0.3,
      alive: true
    });
  }
  const gravity = 1450;
  const jumpVelocity = -650; // ok. 10% wyższy skok przy niezmienionej grawitacji
  const speed = 190;
  const shotSpeed = 560;
  const fireInterval = 0.14;

  // Every platform edge uses the same fall transition. Resetting the animation
  // clock is important: otherwise Bill can begin the fall on a random run frame.
  function beginPlatformFall() {
    // Every walk-off edge enters the same animated airborne state.
    // Reset the animation clock so the fall always starts on the first frame.
    onGround = false;
    airborneKind = "fall";
    vy = 0;
    walkClock = 0;
    crouching = false;
  }

  function dropFromPlatform() {
    if (!onGround) return;
    const currentSurface = surfaceAt(x + 27);
    if (!currentSurface) return;
    dropThroughSurface = currentSurface;
    onGround = false;
    airborneKind = "fall";
    vy = -120;
    walkClock = 0;
    crouching = false;
  }

  function setSpriteNumber(n) {
    const src = spriteCache.get(n)?.src || SPRITE(n);
    if (img.getAttribute("src") !== src) img.src = src;
  }

  function animateFrames(frames, dt, rate = 0.12) {
    walkClock += dt;
    setSpriteNumber(frames[Math.floor(walkClock / rate) % frames.length]);
  }

  function getAimDirection() {
    const left = keys.has("arrowleft");
    const right = keys.has("arrowright");
    const up = keys.has("arrowup");
    const down = keys.has("arrowdown");
    // Arrow-key combinations select all eight Contra firing directions.
    if (up && down) return { x: facing, y: 0, pose: "side" };
    if (up && left) return { x: -Math.SQRT1_2, y: -Math.SQRT1_2, pose: "upDiagonal" };
    if (up && right) return { x: Math.SQRT1_2, y: -Math.SQRT1_2, pose: "upDiagonal" };
    if (down && left) return { x: -Math.SQRT1_2, y: Math.SQRT1_2, pose: "downDiagonal" };
    if (down && right) return { x: Math.SQRT1_2, y: Math.SQRT1_2, pose: "downDiagonal" };
    if (up) return { x: 0, y: -1, pose: "up" };
    // Vertical-down firing is intentionally disabled; Down alone only crouches.
    if (down) return { x: facing, y: 0, pose: "side" };
    if (left) return { x: -1, y: 0, pose: "side" };
    if (right) return { x: 1, y: 0, pose: "side" };
    return { x: facing, y: 0, pose: "side" };
  }

  function updateSprite(dt, firing, aim) {
    if (!onGround) {
      // Reuse the confirmed airborne sprite cycle; restart it on every jump/fall transition.
      // Falls are slightly slower so the descent reads clearly as a fall.
      const airborneFrames = SPRITES.jump[facing < 0 ? "left" : "right"];
      animateFrames(airborneFrames, dt, airborneKind === "fall" ? 0.14 : 0.11);
    } else if (crouching) {
      setSpriteNumber(SPRITES.crouch[facing < 0 ? "left" : "right"]);
    } else if (aim.pose === "up") {
      // Aiming upward is a stable pose. Firing is handled independently by spawnShot().
      setSpriteNumber(SPRITES.stand[facing < 0 ? "upLeft" : "upRight"][0]);
      walkClock = 0;
    } else if (aim.pose === "upDiagonal") {
      // Animate the upper-diagonal cycle while moving; hold a stable pose when still.
      if (moveDirection !== 0) {
        animateFrames(SPRITES.fireDiagonal[aim.x < 0 ? "upLeft" : "upRight"], dt, 0.11);
      } else {
        setSpriteNumber(SPRITES.fireDiagonal[aim.x < 0 ? "upLeft" : "upRight"][0]);
        walkClock = 0;
      }
    } else if (aim.pose === "downDiagonal") {
      // The lower-diagonal walking pose is used with or without firing.
      animateFrames(SPRITES.fireDiagonal[aim.x < 0 ? "downLeft" : "downRight"], dt, 0.11);
    } else if (firing && moveDirection !== 0 && aim.pose === "side") {
      animateFrames(SPRITES.fireSideWalk[facing < 0 ? "left" : "right"], dt, 0.075);
    } else if (firing && aim.pose === "upDiagonal") {
      animateFrames(SPRITES.fireDiagonal[aim.x < 0 ? "upLeft" : "upRight"], dt, 0.11);
    } else if (firing) {
      animateFrames(SPRITES.stand[facing < 0 ? "sideLeft" : "sideRight"], dt, 0.11);
    } else if (moveDirection !== 0) {
      animateFrames(SPRITES.run[facing < 0 ? "left" : "right"], dt, 0.085);
    } else {
      // The supplied sheet has no separately identified neutral idle frame.
      setSpriteNumber(SPRITES.stand[facing < 0 ? "sideLeft" : "sideRight"][0]);
      walkClock = 0;
    }
    // Left/right are separate source sprites, so never mirror them with CSS.
    player.classList.remove("face-left");
    player.classList.toggle("is-crouching", crouching && onGround);
    player.classList.toggle("is-jumping", !onGround);
    player.classList.toggle("is-prone", false);
    player.classList.toggle("is-firing", firing && onGround);
    player.classList.toggle("is-air-firing", firing && !onGround);
    player.classList.toggle("is-aiming-up", aim.pose === "up" && onGround && !crouching);
    player.dataset.aim = aim.pose;
  }

  const gunshotSound = new Audio("assets/gun-shot-sound.mp3");
  gunshotSound.volume = 0.55;
  function spawnShot(aim) {
    const sound = gunshotSound.cloneNode();
    sound.volume = gunshotSound.volume;
    sound.play().catch(() => {});
    const shot = document.createElement("img");
    shot.className = "test-shot";
    shot.src = "assets/sprites/extracted/ContraSheet8/sprite_077.png";
    shot.alt = "";
    const muzzleX = x + (aim.x < -0.1 ? 8 : aim.x > 0.1 ? 44 : 27);
    // CSS moves Bill upward with a negative translateY, so the muzzle must
    // use the same signed world offset. This keeps shots attached to him in a jump.
    const muzzleY = world.clientHeight - (groundBase() + y) - (aim.y < -0.1 ? 76 : aim.y > 0.1 ? 38 : 66);
    const angle = Math.atan2(aim.y, aim.x) * 180 / Math.PI;
    shot.style.left = `${muzzleX - cameraX}px`;
    shot.style.top = `${muzzleY}px`;
    shot.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
    world.append(shot);
    shots.push({
      element: shot,
      x: muzzleX,
      y: muzzleY,
      vx: aim.x * shotSpeed,
      vy: aim.y * shotSpeed
    });
  }

  function updateShots(dt) {
    for (let i = shots.length - 1; i >= 0; i--) {
      const shot = shots[i];
      shot.x += shot.vx * dt;
      shot.y += shot.vy * dt;
      shot.element.style.left = `${shot.x - cameraX}px`;
      shot.element.style.top = `${shot.y}px`;
      // Pociski Billa trafiają przeciwników; trafiony żołnierz znika.
      let hitEnemy = false;
      for (const enemy of enemies) {
        if (!enemy.alive) continue;
        const enemyCenterX = enemy.x * 10 * stageScale;
        const enemyFeetY = world.clientHeight - (groundBase() + enemy.height * VERTICAL_PIXELS_PER_METER);
        // Hitbox obejmuje całą sylwetkę przeciwnika, od stóp do głowy.
        // Pocisk z karabinu leci wyżej niż dolne 56 pikseli postaci.
        const insideX = Math.abs(shot.x - enemyCenterX) <= 36;
        const insideY = shot.y >= enemyFeetY - 112 && shot.y <= enemyFeetY + 4;
        if (insideX && insideY) {
          enemy.alive = false;
          enemy.element.remove();
          hitEnemy = true;
          break;
        }
      }
      if (hitEnemy || shot.x < -24 || shot.x > stageWidth + 24 || shot.y < -24 || shot.y > world.clientHeight + 24) {
        shot.element.remove();
        shots.splice(i, 1);
      }
    }
  }

  function updateEnemies(dt) {
    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      // Kierunek strzału zależy od położenia Billa: poziomo albo po skosie w górę/dół.
      const enemyCenterX = enemy.x * 10 * stageScale;
      const enemyFeetY = world.clientHeight - (groundBase() + enemy.height * VERTICAL_PIXELS_PER_METER);
      const playerCenterX = x + 27;
      const playerFeetY = world.clientHeight - (groundBase() + y);
      const dx = playerCenterX - enemyCenterX;
      const dy = playerFeetY - enemyFeetY;
      enemy.direction = dx < 0 ? -1 : 1;
      const verticalAim = Math.abs(dy) > 34;
      const aimY = verticalAim ? (dy < 0 ? -1 : 1) : 0;
      // Biegacze ruszają w stronę Billa, ale pozostają na przypisanej platformie.
      if (enemy.type === "running") {
        const patrolMin = Math.max(enemy.platformStart, enemy.baseX - 3.5) * 10 * stageScale;
        const patrolMax = Math.min(enemy.platformEnd, enemy.baseX + 3.5) * 10 * stageScale;
        const targetDirection = dx < 0 ? -1 : 1;
        enemy.direction = targetDirection;
        enemy.x += targetDirection * 0.72 * 10 * dt;
        enemy.x = Math.max(patrolMin, Math.min(patrolMax, enemy.x));
        if ((enemy.x <= patrolMin && targetDirection < 0) || (enemy.x >= patrolMax && targetDirection > 0)) {
          enemy.direction *= -1;
        }
      }
      const frames = enemy.type === "running"
        ? (enemy.direction < 0 ? [11, 12, 13, 14] : [11, 12, 13, 14])
        : verticalAim
          ? (aimY < 0
              ? (enemy.direction < 0 ? [1, 3] : [2, 4])
              : (enemy.direction < 0 ? [8, 8] : [9, 9]))
          : (enemy.direction < 0 ? [5, 7] : [6, 10]);
      enemy.frameClock += dt;
      const nextFrame = Math.floor(enemy.frameClock / (enemy.type === "running" ? 0.14 : 0.24)) % frames.length;
      if (nextFrame !== enemy.frameIndex) {
        enemy.frameIndex = nextFrame;
        enemy.image.src = `assets/sprites/extracted/ContraSheet3/sprite_${String(frames[nextFrame]).padStart(3, "0")}.png`;
      }
      enemy.element.style.left = `${enemyCenterX - cameraX - 27}px`;
      enemy.element.style.bottom = `${groundBase() + enemy.height * VERTICAL_PIXELS_PER_METER}px`;
      enemy.element.classList.toggle("face-left", enemy.direction < 0);
      if (enemy.type === "running") continue;
      enemy.fireClock -= dt;
      if (enemy.fireClock <= 0) {
        const bullet = document.createElement("span");
        bullet.className = "test-enemy-shot";
        const diagonal = verticalAim ? Math.SQRT1_2 : 1;
        // Wylot przy lufie: nie nad głową. Pozycja pionowa zmienia się
        // odpowiednio do tego, czy karabin celuje poziomo, w górę czy w dół.
        const bulletX = enemyCenterX + enemy.direction * 22;
        const bulletY = enemyFeetY - 36 + aimY * 10;
        world.append(bullet);
        enemyShots.push({
          element: bullet,
          x: bulletX,
          y: bulletY,
          vx: enemy.direction * 250 * stageScale * diagonal,
          vy: aimY * 250 * stageScale * diagonal
        });
        enemy.fireClock = 1.65 + (enemy.x % 3) * 0.12;
      }
    }
    for (let i = enemyShots.length - 1; i >= 0; i--) {
      const shot = enemyShots[i];
      shot.x += shot.vx * dt;
      shot.y += shot.vy * dt;
      shot.element.style.left = `${shot.x - cameraX}px`;
      shot.element.style.top = `${shot.y}px`;
      const playerCenterX = x + 27;
      const playerFeetY = world.clientHeight - (groundBase() + y);
      const hitPlayer = invulnerabilityTime <= 0 &&
        Math.abs(shot.x - playerCenterX) <= 23 &&
        shot.y >= playerFeetY - 96 && shot.y <= playerFeetY + 5;
      if (hitPlayer) {
        shot.element.remove();
        enemyShots.splice(i, 1);
        loseLife();
        continue;
      }
      if (shot.x < cameraX - 30 || shot.x > cameraX + world.clientWidth + 30 ||
          shot.y < -30 || shot.y > world.clientHeight + 30) {
        shot.element.remove();
        enemyShots.splice(i, 1);
      }
    }
  }

  function tick(time) {
    if (!running || gameOver) return;
    if (paused) { last = time; requestAnimationFrame(tick); return; }
    const dt = Math.min((time - last) / 1000 || 0, 0.033);
    last = time;
    const firing = keys.has("z");
    const aim = getAimDirection();
    // Movement remains available while firing: arrows or A/D move Bill,
    // while Up/Down combined with Left/Right also select diagonal fire.
    const left = keys.has("a") || keys.has("arrowleft");
    const right = keys.has("d") || keys.has("arrowright");
    // Down+Z aims down; Down alone crouches.
    const down = keys.has("arrowdown") || keys.has("s");
    const horizontalAim = keys.has("arrowleft") || keys.has("arrowright") || keys.has("a") || keys.has("d");
    // Down alone crouches; Down+Left/Right selects a diagonal aim.
    crouching = onGround && down && !horizontalAim;
    moveDirection = crouching ? 0 : (right ? 1 : left ? -1 : 0);
    if (moveDirection !== previousMoveDirection) {
      walkClock = 0;
      previousMoveDirection = moveDirection;
    }
    if (moveDirection) facing = moveDirection;
    // Zachowujemy poprzednią pozycję X, aby wykrywać lądowanie na skosie
    // również wtedy, gdy wysokość platformy zmienia się między klatkami.
    const previousCenterX = x + 27;
    // Keep Bill's feet locked to the collision surface while grounded.
    // This also prevents a visual/collision offset from accumulating between frames.
    if (onGround) {
      const support = surfaceAt(x + 27);
      if (support) {
        const supportMeterX = (x + 27) / (HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale);
        y = surfaceHeightAt(support, supportMeterX) * VERTICAL_PIXELS_PER_METER;
      } else {
        beginPlatformFall();
      }
    }

    if (moveDirection && onGround) {
      const nextX = Math.max(0, Math.min(stageWidth - 54, x + moveDirection * speed * dt));
      const currentSurface = surfaceAt(x + 27);
      const nextSurface = surfaceAt(nextX + 27);
      if (nextSurface && currentSurface && Math.abs(surfaceHeightAt(nextSurface, (nextX + 27) / (HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale)) - surfaceHeightAt(currentSurface, (x + 27) / (HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale))) * VERTICAL_PIXELS_PER_METER <= 14) {
        x = nextX;
        y = surfaceHeightAt(nextSurface, (nextX + 27) / (HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale)) * VERTICAL_PIXELS_PER_METER;
      } else if (nextSurface && currentSurface) {
        // A ledge at a different height is not an automatic step. Let Bill
        // walk off the current platform edge, then enter the fall state.
        x = nextX;
        if ((moveDirection > 0 && nextX + 27 > currentSurface.end * HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale) ||
            (moveDirection < 0 && nextX + 27 < currentSurface.start * HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale)) {
          beginPlatformFall();
        }
      } else if (!nextSurface) {
        // Walking beyond any unsupported edge uses the exact same fall animation.
        x = nextX;
        beginPlatformFall();
      }
    } else if (moveDirection && !onGround) {
      x += moveDirection * speed * dt;
    }
    x = Math.max(0, Math.min(stageWidth - 54, x));

    if (!onGround) {
      const previousY = y;
      vy -= gravity * dt;
      y += vy * dt;
      if (vy <= 0) {
        const feetLeft = x + 7;
        const feetRight = x + 47;
        for (const surface of surfaces) {
          if (dropThroughSurface && surface.id === dropThroughSurface.id) continue;
          const left = surface.start * HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale;
          const right = surface.end * HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale;
          // Bill must cross the actual height of the surface at his centre,
          // including platforms that rise or descend along their length.
          const centerX = x + 27;
          const centerOnSurface = centerX >= left && centerX <= right;
          const centerMeterX = centerX / (HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale);
          const previousMeterX = Math.max(surface.start, Math.min(surface.end,
            previousCenterX / (HORIZONTAL_SOURCE_PIXELS_PER_METER * stageScale)));
          const previousSurfaceY = surfaceHeightAt(surface, previousMeterX) * VERTICAL_PIXELS_PER_METER;
          const surfaceY = surfaceHeightAt(surface, centerMeterX) * VERTICAL_PIXELS_PER_METER;
          // Na pochyłej platformie wysokość pod Billem zmienia się wraz z ruchem.
          // Porównujemy więc poprzednią i bieżącą wysokość skosu, nie jedną stałą wartość.
          if (centerOnSurface && previousY >= previousSurfaceY && y <= surfaceY) {
            y = surfaceY;
            vy = 0;
            onGround = true;
            dropThroughSurface = null;
            break;
          }
        }
      }
    }

    // Wypadnięcie poza trasę odbiera życie tak samo jak trafienie pociskiem.
    if (y < -4 * VERTICAL_PIXELS_PER_METER) {
      loseLife();
    }

    if (firing) {
      fireClock -= dt;
      if (fireClock <= 0) {
        spawnShot(aim);
        fireClock = fireInterval;
      }
    } else {
      fireClock = 0;
    }

    cameraX = Math.max(0, Math.min(stageWidth - world.clientWidth, x - world.clientWidth * 0.38));
    // Collision geometry belongs to the stage world, not the screen.
    // Scroll it by exactly the same camera offset as the background and ruler.
    collisionLayer.style.transform = `translateX(${-cameraX}px)`;
    player.style.left = `${x - cameraX}px`;
    player.style.bottom = `${groundBase() + y}px`;
    stageBackground.style.left = `${-cameraX}px`;
    stageBackground2.style.left = `${(stageBackground.naturalWidth - STAGE_OVERLAP_SOURCE_PIXELS) * stageScale - cameraX}px`;
    updateRuler();
    updateShots(dt);
    updateEnemies(dt);
    if (invulnerabilityTime > 0) {
      invulnerabilityTime = Math.max(0, invulnerabilityTime - dt);
      player.style.opacity = Math.floor(invulnerabilityTime * 10) % 2 === 0 ? "0.35" : "1";
    } else {
      player.style.opacity = "1";
    }
    updateSprite(dt, firing, aim);
    requestAnimationFrame(tick);
  }

  function keydown(event) {
    const key = event.key.toLowerCase();
    if (["arrowleft","arrowright","arrowdown","arrowup"," "].includes(key)) event.preventDefault();
    if (key === "escape") { cleanup(); onExit?.(); return; }
    if (gameOver) return;
    if (key === "p" && !event.repeat) {
      paused = !paused;
      pauseOverlay.hidden = !paused;
      if (paused) keys.clear();
      last = 0;
      return;
    }
    // Space + Down drops through the current platform; Space alone jumps.
    if ((key === " " || key === "arrowdown" || key === "s") &&
        (keys.has(" ") || key === " ") &&
        (keys.has("arrowdown") || keys.has("s") || key === "arrowdown" || key === "s") &&
        onGround && !event.repeat) {
      dropFromPlatform();
    } else if (key === " " && onGround && !crouching) {
      vy = -jumpVelocity;
      jumpClock = 0;
      walkClock = 0;
      airborneKind = "jump";
      onGround = false;
    }
    if (key === "u" && !event.repeat) {
      mappingMode = !mappingMode;
      root.classList.toggle("is-mapping-mode", mappingMode);
      drawCollisionMap();
    }
    keys.add(key);
    if (key === "arrowleft") facing = -1;
    if (key === "arrowright") facing = 1;
  }
  function keyup(event) { keys.delete(event.key.toLowerCase()); }
  // Never keep a movement key stuck if the browser loses focus or the tab
  // becomes hidden before its matching keyup event is delivered.
  function clearHeldKeys() {
    keys.clear();
    moveDirection = 0;
    previousMoveDirection = 0;
    crouching = false;
  }
  function onVisibilityChange() {
    if (document.hidden) clearHeldKeys();
  }
  function resize() {
    const nextScale = (world.clientHeight * 0.75 * STAGE_ZOOM) / 384;
    stageScale = nextScale;
    buildHeightRuler();
    stageWidth = (4914 - STAGE_OVERLAP_SOURCE_PIXELS) * nextScale;
    x = Math.max(0, Math.min(x, stageWidth - 54));
    sizeStageArtwork();
    drawCollisionMap();
    updateRuler();
    updateHeightRuler();
  }
  function cleanup() {
    running = false;
    window.removeEventListener("keydown", keydown);
    window.removeEventListener("keyup", keyup);
    window.removeEventListener("blur", clearHeldKeys);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("resize", resize);
    shots.forEach(shot => shot.element.remove());
    enemyShots.forEach(shot => shot.element.remove());
    enemies.forEach(enemy => enemy.element.remove());
    root.remove();
  }
  window.addEventListener("keydown", keydown);
  window.addEventListener("keyup", keyup);
  window.addEventListener("blur", clearHeldKeys);
  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("resize", resize);
  requestAnimationFrame(tick);
}
