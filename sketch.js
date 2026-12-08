// ==========================================
// PROYECTO UNIDAD 3 - GRAFICACIÓN (p5.js 3D)
// HUD HTML Fijo + Pokebolas que Rodean Muros
// ==========================================

let player = {
  x: 0,
  y: 0,
  z: 300,
  yaw: -Math.PI / 2,
  speed: 5,
  rotSpeed: 0.045,
  radius: 20
};

let camConfig = {
  distance: 180,
  height: 140,
  pitch: 0.45
};

const ROOM_W = 800;
const ROOM_D = 800;
const WALL_H = 65;

// Muros interiores bajos (x, z, ancho, profundidad)
let walls = [
  { x: -160, z: 160,  w: 260, d: 35 },
  { x: 180,  z: 80,   w: 35,  d: 260 },
  { x: -180, z: -80,  w: 35,  d: 250 },
  { x: 60,   z: -180, w: 280, d: 35 }
];

// Cubos de puntos
let pointCubes = [
  { x: -300, z: 280, active: true, respawnTimer: 0, color: [255, 220, 0] },
  { x: 300,  z: 220, active: true, respawnTimer: 0, color: [0, 220, 255] },
  { x: -280, z: -280, active: true, respawnTimer: 0, color: [255, 90, 180] }
];

// Enemigos (bolas con textura de pokebola)
let enemies = [];
let enemyTex;
let spawnTimer = 0;
const SPAWN_INTERVAL = 30000;

let score = 0;
let isGameOver = false;

// Elementos HTML para el HUD siempre visible
let hudPanel;
let gameOverScreen;

function preload() {
  enemyTex = loadImage('fonts/images/pokemon.jpeg');
}

function setup() {
  pixelDensity(1);
  createCanvas(windowWidth, windowHeight, WEBGL);
  noSmooth();
  
  createHTMLInterface();
  resetGame();
}

function createHTMLInterface() {
  // 1. Panel superior izquierdo fijo (Puntaje, Pokebolas, Controles)
  hudPanel = createDiv('');
  hudPanel.style('position', 'fixed');
  hudPanel.style('top', '15px');
  hudPanel.style('left', '15px');
  hudPanel.style('background', 'rgba(0, 0, 0, 0.8)');
  hudPanel.style('border', '2px solid #555');
  hudPanel.style('padding', '12px 16px');
  hudPanel.style('font-family', 'monospace');
  hudPanel.style('color', '#fff');
  hudPanel.style('z-index', '100');
  hudPanel.style('pointer-events', 'none'); // No bloquea el clic/arrastre del mouse
  
  // 2. Pantalla de Game Over centrada
  gameOverScreen = createDiv('');
  gameOverScreen.style('position', 'fixed');
  gameOverScreen.style('top', '0');
  gameOverScreen.style('left', '0');
  gameOverScreen.style('width', '100vw');
  gameOverScreen.style('height', '100vh');
  gameOverScreen.style('background', 'rgba(130, 0, 0, 0.85)');
  gameOverScreen.style('display', 'none');
  gameOverScreen.style('flex-direction', 'column');
  gameOverScreen.style('justify-content', 'center');
  gameOverScreen.style('align-items', 'center');
  gameOverScreen.style('font-family', 'monospace');
  gameOverScreen.style('color', '#fff');
  gameOverScreen.style('text-align', 'center');
  gameOverScreen.style('z-index', '200');
}

function updateHTMLInterface() {
  let nextSpawnSec = ceil((SPAWN_INTERVAL - spawnTimer) / 1000);
  
  hudPanel.html(`
    <div style="font-size: 22px; font-weight: bold; color: #ffe600; margin-bottom: 6px;">
      PUNTOS: ${score}
    </div>
    <div style="font-size: 14px; color: #ff7878; margin-bottom: 6px;">
      Pokebolas: ${enemies.length} | Nueva en: ${nextSpawnSec}s
    </div>
    <div style="font-size: 12px; color: #ccc;">
      WASD: Mover | Flechas/Mouse: Girar
    </div>
  `);
  
  if (isGameOver) {
    gameOverScreen.style('display', 'flex');
    gameOverScreen.html(`
      <div style="font-size: 36px; font-weight: bold; margin-bottom: 16px;">
        ¡TE ATRAPÓ UNA POKEBOLA!
      </div>
      <div style="font-size: 24px; color: #ffe600; margin-bottom: 24px;">
        PUNTUACIÓN FINAL: ${score}
      </div>
      <div style="font-size: 18px; color: #eee;">
        Presiona la tecla [ R ] para volver a jugar
      </div>
    `);
  } else {
    gameOverScreen.style('display', 'none');
  }
}

function resetGame() {
  player.x = 0;
  player.z = 300;
  player.yaw = -Math.PI / 2;
  
  score = 0;
  isGameOver = false;
  spawnTimer = 0;
  
  pointCubes[0] = { x: -300, z: 280, active: true, respawnTimer: 0, color: [255, 220, 0] };
  pointCubes[1] = { x: 300,  z: 220, active: true, respawnTimer: 0, color: [0, 220, 255] };
  pointCubes[2] = { x: -280, z: -280, active: true, respawnTimer: 0, color: [255, 90, 180] };
  
  enemies = [];
  spawnEnemy(2.3);
  updateHTMLInterface();
}

function draw() {
  background(35, 35, 45);
  
  if (!isGameOver) {
    handleControls();
    updateCubes();
    updateEnemies();
    
    spawnTimer += deltaTime;
    if (spawnTimer >= SPAWN_INTERVAL) {
      spawnTimer = 0;
      let randomSpeed = random(1.8, 4.3);
      spawnEnemy(randomSpeed);
    }
  }
  
  // Actualizar texto del HUD en pantalla
  updateHTMLInterface();
  
  // Configurar cámara 3D en tercera persona
  let camX = player.x - cos(player.yaw) * camConfig.distance;
  let camZ = player.z - sin(player.yaw) * camConfig.distance;
  let camY = -camConfig.height - sin(camConfig.pitch) * 90;
  
  camX = constrain(camX, -ROOM_W / 2 + 20, ROOM_W / 2 - 20);
  camZ = constrain(camZ, -ROOM_D / 2 + 20, ROOM_D / 2 - 20);
  
  let targetX = player.x + cos(player.yaw) * 30;
  let targetY = -30;
  let targetZ = player.z + sin(player.yaw) * 30;
  
  camera(camX, camY, camZ, targetX, targetY, targetZ, 0, 1, 0);
  
  noLights();
  noStroke();
  
  // Dibujar mundo 3D
  drawRoom();
  drawInteriorWalls();
  drawCubes();
  drawPlayer();
  drawEnemies();
}

// ==========================================
// CONTROLES Y COLISIONES
// ==========================================

function handleControls() {
  if (keyIsDown(LEFT_ARROW))  player.yaw -= player.rotSpeed;
  if (keyIsDown(RIGHT_ARROW)) player.yaw += player.rotSpeed;
  if (keyIsDown(UP_ARROW))    camConfig.pitch -= 0.03;
  if (keyIsDown(DOWN_ARROW))  camConfig.pitch += 0.03;
  
  camConfig.pitch = constrain(camConfig.pitch, -0.1, 0.9);
  
  let forwardX = cos(player.yaw);
  let forwardZ = sin(player.yaw);
  let rightX = -sin(player.yaw);
  let rightZ = cos(player.yaw);
  
  let moveX = 0;
  let moveZ = 0;
  
  if (keyIsDown(87)) { moveX += forwardX; moveZ += forwardZ; } // W
  if (keyIsDown(83)) { moveX -= forwardX; moveZ -= forwardZ; } // S
  if (keyIsDown(65)) { moveX -= rightX;   moveZ -= rightZ; }   // A
  if (keyIsDown(68)) { moveX += rightX;   moveZ += rightZ; }   // D
  
  let mag = sqrt(moveX * moveX + moveZ * moveZ);
  if (mag > 0) {
    moveX = (moveX / mag) * player.speed;
    moveZ = (moveZ / mag) * player.speed;
    
    if (!checkCollision(player.x + moveX, player.z, player.radius)) player.x += moveX;
    if (!checkCollision(player.x, player.z + moveZ, player.radius)) player.z += moveZ;
  }
}

function keyPressed() {
  if (isGameOver && (key === 'r' || key === 'R')) {
    resetGame();
  }
}

function mouseDragged() {
  if (!isGameOver) {
    player.yaw += (mouseX - pmouseX) * 0.008;
    camConfig.pitch += (mouseY - pmouseY) * 0.005;
    camConfig.pitch = constrain(camConfig.pitch, -0.1, 0.9);
  }
}

function checkCollision(x, z, r) {
  let halfW = ROOM_W / 2 - r;
  let halfD = ROOM_D / 2 - r;
  
  if (x < -halfW || x > halfW || z < -halfD || z > halfD) return true;
  
  for (let w of walls) {
    if (x + r > w.x - w.w / 2 && x - r < w.x + w.w / 2 &&
        z + r > w.z - w.d / 2 && z - r < w.z + w.d / 2) {
      return true;
    }
  }
  return false;
}

// ==========================================
// ENEMIGOS QUE RODEAN MUROS SIN ATORARSE
// ==========================================

function spawnEnemy(speedVal) {
  let corners = [
    { x: -ROOM_W / 2 + 50, z: -ROOM_D / 2 + 50 },
    { x:  ROOM_W / 2 - 50, z: -ROOM_D / 2 + 50 },
    { x: -ROOM_W / 2 + 50, z:  ROOM_D / 2 - 50 },
    { x:  ROOM_W / 2 - 50, z:  ROOM_D / 2 - 50 }
  ];
  
  let farthestCorner = corners[0];
  let maxDist = -1;
  
  for (let c of corners) {
    let d = dist(player.x, player.z, c.x, c.z);
    if (d > maxDist) {
      maxDist = d;
      farthestCorner = c;
    }
  }
  
  enemies.push({
    x: farthestCorner.x + random(-15, 15),
    z: farthestCorner.z + random(-15, 15),
    radius: 22,
    speed: speedVal,
    rollAngle: 0,
    facingAngle: 0,
    avoidDir: 1
  });
}

function updateEnemies() {
  for (let i = 0; i < enemies.length; i++) {
    let e = enemies[i];
    
    let baseAngle = atan2(player.z - e.z, player.x - e.x);
    let chosenAngle = baseAngle;
    
    let lookDist = e.radius + 18;
    let frontX = e.x + cos(baseAngle) * lookDist;
    let frontZ = e.z + sin(baseAngle) * lookDist;
    
    if (checkCollision(frontX, frontZ, e.radius)) {
      let foundClearPath = false;
      for (let step = 1; step <= 6; step++) {
        let offset = step * (PI / 7);
        let testAngles = [
          baseAngle + offset * e.avoidDir,
          baseAngle - offset * e.avoidDir
        ];
        
        for (let a of testAngles) {
          let tx = e.x + cos(a) * lookDist;
          let tz = e.z + sin(a) * lookDist;
          if (!checkCollision(tx, tz, e.radius)) {
            chosenAngle = a;
            e.avoidDir = (a === baseAngle + offset * e.avoidDir) ? e.avoidDir : -e.avoidDir;
            foundClearPath = true;
            break;
          }
        }
        if (foundClearPath) break;
      }
    }
    
    e.facingAngle = chosenAngle;
    let vx = cos(chosenAngle) * e.speed;
    let vz = sin(chosenAngle) * e.speed;
    
    // Separación entre pokebolas
    let sepX = 0;
    let sepZ = 0;
    for (let j = 0; j < enemies.length; j++) {
      if (i === j) continue;
      let other = enemies[j];
      let diffX = e.x - other.x;
      let diffZ = e.z - other.z;
      let distBetween = sqrt(diffX * diffX + diffZ * diffZ);
      let minSeparation = e.radius + other.radius + 6;
      
      if (distBetween < minSeparation) {
        if (distBetween === 0) {
          sepX += random(-1, 1);
          sepZ += random(-1, 1);
        } else {
          let overlap = (minSeparation - distBetween) / minSeparation;
          sepX += (diffX / distBetween) * overlap * 3.5;
          sepZ += (diffZ / distBetween) * overlap * 3.5;
        }
      }
    }
    
    let totalVx = vx + sepX;
    let totalVz = vz + sepZ;
    
    let moved = false;
    if (!checkCollision(e.x + totalVx, e.z, e.radius)) {
      e.x += totalVx;
      moved = true;
    }
    if (!checkCollision(e.x, e.z + totalVz, e.radius)) {
      e.z += totalVz;
      moved = true;
    }
    
    if (moved) {
      e.rollAngle += e.speed / e.radius;
    }
    
    if (dist(player.x, player.z, e.x, e.z) < (player.radius + e.radius - 4)) {
      isGameOver = true;
    }
  }
}

function drawEnemies() {
  for (let e of enemies) {
    push();
    translate(e.x, -e.radius, e.z);
    rotateY(-e.facingAngle + HALF_PI);
    rotateX(e.rollAngle);
    
    if (enemyTex) {
      texture(enemyTex);
    } else {
      fill(220, 40, 40);
    }
    sphere(e.radius, 12, 8);
    pop();
  }
}

// ==========================================
// CUBOS DE PUNTOS Y REAPARICIÓN
// ==========================================

function updateCubes() {
  for (let c of pointCubes) {
    if (c.active) {
      if (dist(player.x, player.z, c.x, c.z) < 42) {
        score += 1;
        c.active = false;
        c.respawnTimer = 120;
      }
    } else {
      c.respawnTimer--;
      if (c.respawnTimer <= 0) {
        respawnCube(c);
      }
    }
  }
}

function respawnCube(cube) {
  for (let intentos = 0; intentos < 30; intentos++) {
    let rx = random(-ROOM_W / 2 + 60, ROOM_W / 2 - 60);
    let rz = random(-ROOM_D / 2 + 60, ROOM_D / 2 - 60);
    
    if (!checkCollision(rx, rz, 30) && dist(rx, rz, player.x, player.z) > 90) {
      cube.x = rx;
      cube.z = rz;
      cube.active = true;
      return;
    }
  }
  cube.active = true;
}

// ==========================================
// MODELO BÁSICO DEL JUGADOR Y ESCENARIO
// ==========================================

function drawPlayer() {
  push();
  translate(player.x, player.y, player.z);
  rotateY(-player.yaw + HALF_PI);
  
  push();
  translate(0, -20, 0);
  fill(60, 110, 210);
  box(24, 40, 16);
  pop();
  
  push();
  translate(0, -48, 0);
  fill(230, 185, 145);
  box(18, 18, 18);
  pop();
  
  pop();
}

function drawRoom() {
  push();
  translate(0, 0, 0);
  rotateX(HALF_PI);
  fill(85, 115, 85);
  plane(ROOM_W, ROOM_D);
  pop();
  
  fill(130, 130, 130);
  
  push();
  translate(0, -WALL_H / 2, -ROOM_D / 2);
  box(ROOM_W, WALL_H, 20);
  pop();
  
  push();
  translate(0, -WALL_H / 2, ROOM_D / 2);
  box(ROOM_W, WALL_H, 20);
  pop();
  
  push();
  translate(-ROOM_W / 2, -WALL_H / 2, 0);
  box(20, WALL_H, ROOM_D);
  pop();
  
  push();
  translate(ROOM_W / 2, -WALL_H / 2, 0);
  box(20, WALL_H, ROOM_D);
  pop();
}

function drawInteriorWalls() {
  fill(165, 95, 65);
  for (let w of walls) {
    push();
    translate(w.x, -WALL_H / 2, w.z);
    box(w.w, WALL_H, w.d);
    pop();
  }
}

function drawCubes() {
  for (let c of pointCubes) {
    if (c.active) {
      push();
      translate(c.x, -22, c.z);
      rotateY(frameCount * 0.04);
      fill(c.color[0], c.color[1], c.color[2]);
      box(22);
      pop();
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}