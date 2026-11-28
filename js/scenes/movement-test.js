const SPRITES = {
  idle: "assets/sprites/raw/contra/sprite_02.png",
  walk: [
    "assets/sprites/raw/contra/sprite_02.png",
    "assets/sprites/raw/contra/sprite_03.png",
    "assets/sprites/raw/contra/sprite_04.png",
    "assets/sprites/raw/contra/sprite_05.png"
  ],
  jump: ["assets/sprites/raw/contra/sprite_06.png"],
  fireSide: "assets/sprites/raw/contra/sprite_0d.png",
  fireUp: "assets/sprites/raw/contra/sprite_06.png",
  fireDiagonal: "assets/sprites/raw/contra/sprite_08.png",
  fireDown: "assets/sprites/raw/contra/sprite_0f.png",
  fireJump: "assets/sprites/raw/contra/sprite_0e.png",
  prone: "assets/sprites/raw/contra/sprite_17.png"
};

export function startMovementTest({ playerCount = 1, onExit }) {
  const root = document.createElement("main");
  root.className = "movement-test";
  root.innerHTML = `
    <header class="test-hud">
      <div>CONTRA VIETNAM <span>— TEST RUCHU I OGNIA</span></div>
      <div class="test-hint">A / D lub ← / → RUCH &nbsp; SPACE SKOK &nbsp; ↓ KUCANIE &nbsp; Z STRZAŁ &nbsp; ↑ CELUJ &nbsp; ESC MENU</div>
    </header>
    <div class="test-world">
      <div class="test-sky"></div>
      <div class="test-ground"></div>
      <div class="test-player"><img alt="Bohater Contra"></div>
    </div>
    <footer class="test-footer">TEST MECHANIKI POSTACI · ${playerCount} GRACZ</footer>
  `;
  document.body.append(root);

  const world = root.querySelector(".test-world");
  const player = root.querySelector(".test-player");
  const img = player.querySelector("img");
  let x = Math.max(30, world.clientWidth * 0.18);
  let y = 0;
  let vy = 0;
  let facing = 1;
  let onGround = true;
  let crouching = false;
  let moveDirection = 0;
  let last = 0;
  let walkClock = 0;
  let jumpClock = 0;
  let fireClock = 0;
  let running = true;
  const keys = new Set();
  const shots = [];
  const gravity = 1450;
  const jumpVelocity = -620;
  const speed = 190;
  const shotSpeed = 560;
  const fireInterval = 0.14;

  function setSprite(src) {
    if (img.getAttribute("src") !== src) img.src = src;
  }

  function getAimDirection() {
    const left = keys.has("arrowleft");
    const right = keys.has("arrowright");
    const up = keys.has("arrowup");
    const down = keys.has("arrowdown");
    // Arrow-key combinations select all eight Contra firing directions.
    if (up && down) return { x: facing, y: 0, pose: "side" };
    if (up && left) return { x: -Math.SQRT1_2, y: -Math.SQRT1_2, pose: "diagonal" };
    if (up && right) return { x: Math.SQRT1_2, y: -Math.SQRT1_2, pose: "diagonal" };
    if (down && left) return { x: -Math.SQRT1_2, y: Math.SQRT1_2, pose: "diagonal" };
    if (down && right) return { x: Math.SQRT1_2, y: Math.SQRT1_2, pose: "diagonal" };
    if (up) return { x: 0, y: -1, pose: "up" };
    if (down) return { x: 0, y: 1, pose: "down" };
    if (left) return { x: -1, y: 0, pose: "side" };
    if (right) return { x: 1, y: 0, pose: "side" };
    return { x: facing, y: 0, pose: "side" };
  }

  function updateSprite(dt, firing, aim) {
    if (crouching && onGround) {
      setSprite(SPRITES.prone);
    } else if (!onGround) {
      // Use the original jump+shoot pose while firing in mid-air.
      jumpClock += dt;
      setSprite(firing ? SPRITES.fireJump : SPRITES.jump[Math.floor(jumpClock / 0.12) % SPRITES.jump.length]);
    } else if (firing) {
      // Keep the correct aiming pose for the entire time the direction is held.
      if (aim.pose === "up") setSprite(SPRITES.fireUp);
      else if (aim.pose === "diagonal" && aim.y < 0) setSprite(SPRITES.fireDiagonal);
      else if (aim.pose === "down" || (aim.pose === "diagonal" && aim.y > 0)) setSprite(SPRITES.fireDown);
      else setSprite(SPRITES.fireSide);
    } else if (moveDirection !== 0) {
      walkClock += dt;
      const idx = Math.floor(walkClock / 0.11) % SPRITES.walk.length;
      setSprite(SPRITES.walk[idx]);
    } else {
      walkClock = 0;
      setSprite(SPRITES.idle);
    }
    player.classList.toggle("face-left", facing < 0);
    player.classList.toggle("is-crouching", crouching && onGround);
    player.classList.toggle("is-jumping", !onGround);
    player.classList.toggle("is-prone", crouching && onGround);
    player.classList.toggle("is-firing", firing && onGround && !crouching);
    player.classList.toggle("is-air-firing", firing && !onGround);
    player.classList.toggle("is-aiming-up", firing && aim.pose === "up" && onGround && !crouching);
    player.dataset.aim = firing ? aim.pose : "none";
  }

  function spawnShot(aim) {
    const shot = document.createElement("i");
    shot.className = "test-shot";
    const muzzleX = x + (aim.x < -0.1 ? 8 : aim.x > 0.1 ? 44 : 27);
    // CSS moves Bill upward with a negative translateY, so the muzzle must
    // use the same signed world offset. This keeps shots attached to him in a jump.
    const muzzleY = world.clientHeight * 0.78 + y - (aim.y < -0.1 ? 55 : aim.y > 0.1 ? 23 : 43);
    const angle = Math.atan2(aim.y, aim.x) * 180 / Math.PI;
    shot.style.left = `${muzzleX}px`;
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
      shot.element.style.left = `${shot.x}px`;
      shot.element.style.top = `${shot.y}px`;
      if (shot.x < -24 || shot.x > world.clientWidth + 24 || shot.y < -24 || shot.y > world.clientHeight + 24) {
        shot.element.remove();
        shots.splice(i, 1);
      }
    }
  }

  function tick(time) {
    if (!running) return;
    const dt = Math.min((time - last) / 1000 || 0, 0.033);
    last = time;
    const left = keys.has("arrowleft") || keys.has("a");
    const right = keys.has("arrowright") || keys.has("d");
    const firing = keys.has("z");
    const aim = getAimDirection();
    // Down+Z means fire down, not crouch. Down alone still crouches.
    crouching = onGround && !firing && (keys.has("arrowdown") || keys.has("s"));
    moveDirection = crouching ? 0 : (right ? 1 : left ? -1 : 0);
    if (moveDirection) facing = moveDirection;
    if (moveDirection) x += moveDirection * speed * dt;
    x = Math.max(0, Math.min(world.clientWidth - 54, x));

    if (!onGround) {
      vy += gravity * dt;
      y += vy * dt;
      if (y >= 0) { y = 0; vy = 0; onGround = true; }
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

    player.style.transform = `translate(${x}px, ${y}px)`;
    updateShots(dt);
    updateSprite(dt, firing, aim);
    requestAnimationFrame(tick);
  }

  function keydown(event) {
    const key = event.key.toLowerCase();
    if (["arrowleft","arrowright","arrowdown","arrowup"," "].includes(key)) event.preventDefault();
    if (key === "escape") { cleanup(); onExit?.(); return; }
    // Jump is deliberately on Space only; Up/W are reserved for aiming while shooting.
    if (key === " " && onGround && !crouching) {
      vy = jumpVelocity;
      jumpClock = 0;
      onGround = false;
    }
    keys.add(key);
    if (key === "arrowleft") facing = -1;
    if (key === "arrowright") facing = 1;
  }
  function keyup(event) { keys.delete(event.key.toLowerCase()); }
  function resize() { x = Math.max(0, Math.min(x, world.clientWidth - 54)); }
  function cleanup() {
    running = false;
    window.removeEventListener("keydown", keydown);
    window.removeEventListener("keyup", keyup);
    window.removeEventListener("resize", resize);
    shots.forEach(shot => shot.element.remove());
    root.remove();
  }
  window.addEventListener("keydown", keydown);
  window.addEventListener("keyup", keyup);
  window.addEventListener("resize", resize);
  requestAnimationFrame(tick);
}
