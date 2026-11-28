const SPRITES = {
  idle: "assets/sprites/raw/contra/sprite_02.png",
  walk: [
    "assets/sprites/raw/contra/sprite_02.png",
    "assets/sprites/raw/contra/sprite_03.png",
    "assets/sprites/raw/contra/sprite_04.png",
    "assets/sprites/raw/contra/sprite_05.png"
  ],
  jump: ["assets/sprites/raw/contra/sprite_08.png", "assets/sprites/raw/contra/sprite_09.png"],
  fireSide: "assets/sprites/raw/contra/sprite_0d.png",
  fireUp: "assets/sprites/raw/contra/sprite_06.png",
  prone: "assets/sprites/raw/contra/sprite_17.png"
};

export function startMovementTest({ playerCount = 1, onExit }) {
  const root = document.createElement("main");
  root.className = "movement-test";
  root.innerHTML = `
    <header class="test-hud">
      <div>CONTRA VIETNAM <span>— TEST RUCHU I OGNIA</span></div>
      <div class="test-hint">A / D lub ← / → RUCH &nbsp; SPACE SKOK &nbsp; ↓ KUCANIE &nbsp; Z / J STRZAŁ &nbsp; ↑ CELUJ &nbsp; ESC MENU</div>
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

  function updateSprite(dt, firing, aimUp) {
    if (crouching && onGround) {
      setSprite(SPRITES.prone);
    } else if (!onGround) {
      jumpClock += dt;
      setSprite(SPRITES.jump[Math.floor(jumpClock / 0.12) % SPRITES.jump.length]);
    } else if (firing) {
      // The old sprite_06 was not a clear horizontal rifle pose.
      // Use the standing weapon pose for side/diagonal fire and the raised-arm pose for vertical fire.
      setSprite(aimUp ? SPRITES.fireUp : SPRITES.fireSide);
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
    player.classList.toggle("is-aiming-up", firing && aimUp && onGround && !crouching);
  }

  function spawnShot(aimUp) {
    const shot = document.createElement("i");
    shot.className = "test-shot";
    const dx = aimUp ? facing * Math.SQRT1_2 : facing;
    const dy = aimUp ? -Math.SQRT1_2 : 0;
    const muzzleX = x + (facing > 0 ? 44 : 8);
    const muzzleY = world.clientHeight * 0.78 - y - (aimUp ? 53 : 43);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    shot.style.left = `${muzzleX}px`;
    shot.style.top = `${muzzleY}px`;
    shot.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
    world.append(shot);
    shots.push({
      element: shot,
      x: muzzleX,
      y: muzzleY,
      vx: dx * shotSpeed,
      vy: dy * shotSpeed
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
    const aimUp = keys.has("arrowup") || keys.has("w");
    crouching = onGround && (keys.has("arrowdown") || keys.has("s"));
    moveDirection = crouching ? 0 : (right ? 1 : left ? -1 : 0);
    if (moveDirection) facing = moveDirection;
    if (moveDirection) x += moveDirection * speed * dt;
    x = Math.max(0, Math.min(world.clientWidth - 54, x));

    if (!onGround) {
      vy += gravity * dt;
      y += vy * dt;
      if (y >= 0) { y = 0; vy = 0; onGround = true; }
    }

    const firing = keys.has("z") || keys.has("j");
    if (firing) {
      fireClock -= dt;
      if (fireClock <= 0) {
        spawnShot(aimUp);
        fireClock = fireInterval;
      }
    } else {
      fireClock = 0;
    }

    player.style.transform = `translate(${x}px, ${y}px)`;
    updateShots(dt);
    updateSprite(dt, firing, aimUp);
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
