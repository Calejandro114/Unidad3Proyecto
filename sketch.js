let jugador = {
  x: 0,
  y: 0,
  z: 300,
  giroY: -Math.PI / 2,
  velocidad: 5,
  velocidadGiro: 0.045,
  radio: 20
};

let camaraConfig = {
  distancia: 185,
  altura: 145,
  inclinacion: 0.45
};

const ANCHO_SALA = 800;
const FONDO_SALA = 800;
const ALTO_MURO = 65;

let muros = [
  { x: -160, z: 160,  ancho: 260, fondo: 35 },
  { x: 180,  z: 80,   ancho: 35,  fondo: 260 },
  { x: -180, z: -80,  ancho: 35,  fondo: 250 },
  { x: 60,   z: -180, ancho: 280, fondo: 35 }
];

let cubosPuntos = [
  { x: -300, z: 280, activo: true, tiempoReaparicion: 0, color: [255, 220, 0] },
  { x: 300,  z: 220, activo: true, tiempoReaparicion: 0, color: [0, 220, 255] },
  { x: -280, z: -280, activo: true, tiempoReaparicion: 0, color: [255, 90, 180] }
];

let enemigos = [];
let texturaEnemigo;
let texturaPiso;
let texturaMuro;
let temporizadorAparicion = 0;
const INTERVALO_APARICION = 30000;

let puntaje = 0;
let juegoTerminado = false;

let panelInterfaz;
let pantallaDerrota;

function preload() {
  texturaEnemigo = loadImage('fonts/images/pokemon.jpeg');
}

function setup() {
  pixelDensity(1);
  createCanvas(windowWidth, windowHeight, WEBGL);
  noSmooth();
  
  crearTexturas();
  crearInterfazHTML();
  reiniciarJuego();
}

function crearTexturas() {
  texturaPiso = createGraphics(64, 64);
  texturaPiso.noSmooth();
  texturaPiso.background(80, 110, 80);
  texturaPiso.fill(68, 95, 68);
  texturaPiso.noStroke();
  texturaPiso.rect(0, 0, 32, 32);
  texturaPiso.rect(32, 32, 32, 32);
  
  texturaMuro = createGraphics(64, 64);
  texturaMuro.noSmooth();
  texturaMuro.background(165, 95, 65);
  texturaMuro.stroke(120, 65, 45);
  texturaMuro.strokeWeight(3);
  texturaMuro.line(0, 32, 64, 32);
  texturaMuro.line(32, 0, 32, 32);
  texturaMuro.line(16, 32, 16, 64);
}

function crearInterfazHTML() {
  panelInterfaz = createDiv('');
  panelInterfaz.style('position', 'fixed');
  panelInterfaz.style('top', '15px');
  panelInterfaz.style('left', '15px');
  panelInterfaz.style('background', 'rgba(0, 0, 0, 0.8)');
  panelInterfaz.style('border', '2px solid #555');
  panelInterfaz.style('padding', '12px 16px');
  panelInterfaz.style('font-family', 'monospace');
  panelInterfaz.style('color', '#fff');
  panelInterfaz.style('z-index', '100');
  panelInterfaz.style('pointer-events', 'none');
  
  pantallaDerrota = createDiv('');
  pantallaDerrota.style('position', 'fixed');
  pantallaDerrota.style('top', '0');
  pantallaDerrota.style('left', '0');
  pantallaDerrota.style('width', '100vw');
  pantallaDerrota.style('height', '100vh');
  pantallaDerrota.style('background', 'rgba(130, 0, 0, 0.85)');
  pantallaDerrota.style('display', 'none');
  pantallaDerrota.style('flex-direction', 'column');
  pantallaDerrota.style('justify-content', 'center');
  pantallaDerrota.style('align-items', 'center');
  pantallaDerrota.style('font-family', 'monospace');
  pantallaDerrota.style('color', '#fff');
  pantallaDerrota.style('text-align', 'center');
  pantallaDerrota.style('z-index', '200');
}

function actualizarInterfazHTML() {
  let segundosRestantes = ceil((INTERVALO_APARICION - temporizadorAparicion) / 1000);
  
  panelInterfaz.html(`
    <div style="font-size: 22px; font-weight: bold; color: #ffe600; margin-bottom: 6px;">
      PUNTOS: ${puntaje}
    </div>
    <div style="font-size: 14px; color: #ff7878; margin-bottom: 6px;">
      Pokebolas: ${enemigos.length} | Nueva en: ${segundosRestantes}s
    </div>
    <div style="font-size: 12px; color: #ccc;">
      WASD: Mover | Flechas/Mouse: Girar
    </div>
  `);
  
  if (juegoTerminado) {
    pantallaDerrota.style('display', 'flex');
    pantallaDerrota.html(`
      <div style="font-size: 36px; font-weight: bold; margin-bottom: 16px;">
        ¡TE ATRAPÓ UNA POKEBOLA!
      </div>
      <div style="font-size: 24px; color: #ffe600; margin-bottom: 24px;">
        PUNTUACIÓN FINAL: ${puntaje}
      </div>
      <div style="font-size: 18px; color: #eee;">
        Presiona la tecla [ R ] para volver a jugar
      </div>
    `);
  } else {
    pantallaDerrota.style('display', 'none');
  }
}

function reiniciarJuego() {
  jugador.x = 0;
  jugador.z = 300;
  jugador.giroY = -Math.PI / 2;
  
  puntaje = 0;
  juegoTerminado = false;
  temporizadorAparicion = 0;
  
  cubosPuntos[0] = { x: -300, z: 280, activo: true, tiempoReaparicion: 0, color: [255, 220, 0] };
  cubosPuntos[1] = { x: 300,  z: 220, activo: true, tiempoReaparicion: 0, color: [0, 220, 255] };
  cubosPuntos[2] = { x: -280, z: -280, activo: true, tiempoReaparicion: 0, color: [255, 90, 180] };
  
  enemigos = [];
  generarEnemigo(2.3);
  actualizarInterfazHTML();
}

function draw() {
  background(35, 35, 45);
  
  if (!juegoTerminado) {
    manejarControles();
    actualizarCubos();
    actualizarEnemigos();
    
    temporizadorAparicion += deltaTime;
    if (temporizadorAparicion >= INTERVALO_APARICION) {
      temporizadorAparicion = 0;
      let velocidadAleatoria = random(1.8, 4.3);
      generarEnemigo(velocidadAleatoria);
    }
  }
  
  actualizarInterfazHTML();
  
  let camaraX = jugador.x - cos(jugador.giroY) * camaraConfig.distancia;
  let camaraZ = jugador.z - sin(jugador.giroY) * camaraConfig.distancia;
  let camaraY = -camaraConfig.altura - sin(camaraConfig.inclinacion) * 90;
  
  camaraX = constrain(camaraX, -ANCHO_SALA / 2 + 20, ANCHO_SALA / 2 - 20);
  camaraZ = constrain(camaraZ, -FONDO_SALA / 2 + 20, FONDO_SALA / 2 - 20);
  
  let objetivoX = jugador.x + cos(jugador.giroY) * 30;
  let objetivoY = -30;
  let objetivoZ = jugador.z + sin(jugador.giroY) * 30;
  
  camera(camaraX, camaraY, camaraZ, objetivoX, objetivoY, objetivoZ, 0, 1, 0);
  
  noLights();
  noStroke();
  
  dibujarSala();
  dibujarMurosInteriores();
  dibujarPilaresEsquinas();
  dibujarCubos();
  dibujarJugador();
  dibujarEnemigos();
}

function manejarControles() {
  if (keyIsDown(LEFT_ARROW))  jugador.giroY -= jugador.velocidadGiro;
  if (keyIsDown(RIGHT_ARROW)) jugador.giroY += jugador.velocidadGiro;
  if (keyIsDown(UP_ARROW))    camaraConfig.inclinacion -= 0.03;
  if (keyIsDown(DOWN_ARROW))  camaraConfig.inclinacion += 0.03;
  
  camaraConfig.inclinacion = constrain(camaraConfig.inclinacion, -0.1, 0.9);
  
  let frenteX = cos(jugador.giroY);
  let frenteZ = sin(jugador.giroY);
  let derechaX = -sin(jugador.giroY);
  let derechaZ = cos(jugador.giroY);
  
  let moverX = 0;
  let moverZ = 0;
  
  if (keyIsDown(87)) { moverX += frenteX; moverZ += frenteZ; }
  if (keyIsDown(83)) { moverX -= frenteX; moverZ -= frenteZ; }
  if (keyIsDown(65)) { moverX -= derechaX; moverZ -= derechaZ; }
  if (keyIsDown(68)) { moverX += derechaX; moverZ += derechaZ; }
  
  let magnitud = sqrt(moverX * moverX + moverZ * moverZ);
  if (magnitud > 0) {
    moverX = (moverX / magnitud) * jugador.velocidad;
    moverZ = (moverZ / magnitud) * jugador.velocidad;
    
    if (!verificarColision(jugador.x + moverX, jugador.z, jugador.radio)) jugador.x += moverX;
    if (!verificarColision(jugador.x, jugador.z + moverZ, jugador.radio)) jugador.z += moverZ;
  }
}

function keyPressed() {
  if (juegoTerminado && (key === 'r' || key === 'R')) {
    reiniciarJuego();
  }
}

function mouseDragged() {
  if (!juegoTerminado) {
    jugador.giroY += (mouseX - pmouseX) * 0.008;
    camaraConfig.inclinacion += (mouseY - pmouseY) * 0.005;
    camaraConfig.inclinacion = constrain(camaraConfig.inclinacion, -0.1, 0.9);
  }
}

function verificarColision(x, z, radio) {
  let mitadAncho = ANCHO_SALA / 2 - radio;
  let mitadFondo = FONDO_SALA / 2 - radio;
  
  if (x < -mitadAncho || x > mitadAncho || z < -mitadFondo || z > mitadFondo) return true;
  
  for (let muro of muros) {
    if (x + radio > muro.x - muro.ancho / 2 && x - radio < muro.x + muro.ancho / 2 &&
        z + radio > muro.z - muro.fondo / 2 && z - radio < muro.z + muro.fondo / 2) {
      return true;
    }
  }
  return false;
}

function generarEnemigo(valorVelocidad) {
  let esquinas = [
    { x: -ANCHO_SALA / 2 + 65, z: -FONDO_SALA / 2 + 65 },
    { x:  ANCHO_SALA / 2 - 65, z: -FONDO_SALA / 2 + 65 },
    { x: -ANCHO_SALA / 2 + 65, z:  FONDO_SALA / 2 - 65 },
    { x:  ANCHO_SALA / 2 - 65, z:  FONDO_SALA / 2 - 65 }
  ];
  
  let esquinaLejana = esquinas[0];
  let distanciaMaxima = -1;
  
  for (let esquina of esquinas) {
    let distancia = dist(jugador.x, jugador.z, esquina.x, esquina.z);
    if (distancia > distanciaMaxima) {
      distanciaMaxima = distancia;
      esquinaLejana = esquina;
    }
  }
  
  enemigos.push({
    x: esquinaLejana.x + random(-15, 15),
    z: esquinaLejana.z + random(-15, 15),
    radio: 22,
    velocidad: valorVelocidad,
    anguloRodar: 0,
    anguloDireccion: 0,
    sentidoEvasion: 1
  });
}

function actualizarEnemigos() {
  for (let i = 0; i < enemigos.length; i++) {
    let enemigo = enemigos[i];
    
    let anguloBase = atan2(jugador.z - enemigo.z, jugador.x - enemigo.x);
    let anguloElegido = anguloBase;
    
    let distanciaVision = enemigo.radio + 18;
    let frenteX = enemigo.x + cos(anguloBase) * distanciaVision;
    let frenteZ = enemigo.z + sin(anguloBase) * distanciaVision;
    
    if (verificarColision(frenteX, frenteZ, enemigo.radio)) {
      let caminoLibre = false;
      for (let paso = 1; paso <= 6; paso++) {
        let desfase = paso * (PI / 7);
        let angulosPrueba = [
          anguloBase + desfase * enemigo.sentidoEvasion,
          anguloBase - desfase * enemigo.sentidoEvasion
        ];
        
        for (let angulo of angulosPrueba) {
          let pruebaX = enemigo.x + cos(angulo) * distanciaVision;
          let pruebaZ = enemigo.z + sin(angulo) * distanciaVision;
          if (!verificarColision(pruebaX, pruebaZ, enemigo.radio)) {
            anguloElegido = angulo;
            enemigo.sentidoEvasion = (angulo === anguloBase + desfase * enemigo.sentidoEvasion) ? enemigo.sentidoEvasion : -enemigo.sentidoEvasion;
            caminoLibre = true;
            break;
          }
        }
        if (caminoLibre) break;
      }
    }
    
    enemigo.anguloDireccion = anguloElegido;
    let velX = cos(anguloElegido) * enemigo.velocidad;
    let velZ = sin(anguloElegido) * enemigo.velocidad;
    
    let separacionX = 0;
    let separacionZ = 0;
    for (let j = 0; j < enemigos.length; j++) {
      if (i === j) continue;
      let otro = enemigos[j];
      let difX = enemigo.x - otro.x;
      let difZ = enemigo.z - otro.z;
      let distanciaEntre = sqrt(difX * difX + difZ * difZ);
      let separacionMinima = enemigo.radio + otro.radio + 6;
      
      if (distanciaEntre < separacionMinima) {
        if (distanciaEntre === 0) {
          separacionX += random(-1, 1);
          separacionZ += random(-1, 1);
        } else {
          let empuje = (separacionMinima - distanciaEntre) / separacionMinima;
          separacionX += (difX / distanciaEntre) * empuje * 3.5;
          separacionZ += (difZ / distanciaEntre) * empuje * 3.5;
        }
      }
    }
    
    let totalVelX = velX + separacionX;
    let totalVelZ = velZ + separacionZ;
    
    let seMovio = false;
    if (!verificarColision(enemigo.x + totalVelX, enemigo.z, enemigo.radio)) {
      enemigo.x += totalVelX;
      seMovio = true;
    }
    if (!verificarColision(enemigo.x, enemigo.z + totalVelZ, enemigo.radio)) {
      enemigo.z += totalVelZ;
      seMovio = true;
    }
    
    if (seMovio) {
      enemigo.anguloRodar += enemigo.velocidad / enemigo.radio;
    }
    
    if (dist(jugador.x, jugador.z, enemigo.x, enemigo.z) < (jugador.radio + enemigo.radio - 4)) {
      juegoTerminado = true;
    }
  }
}

function dibujarEnemigos() {
  for (let enemigo of enemigos) {
    push();
    translate(enemigo.x, -enemigo.radio, enemigo.z);
    rotateY(-enemigo.anguloDireccion + HALF_PI);
    rotateX(enemigo.anguloRodar);
    
    if (texturaEnemigo) {
      texture(texturaEnemigo);
    } else {
      fill(220, 40, 40);
    }
    sphere(enemigo.radio, 12, 8);
    pop();
  }
}

function actualizarCubos() {
  for (let cubo of cubosPuntos) {
    if (cubo.activo) {
      if (dist(jugador.x, jugador.z, cubo.x, cubo.z) < 42) {
        puntaje += 1;
        cubo.activo = false;
        cubo.tiempoReaparicion = 120;
      }
    } else {
      cubo.tiempoReaparicion--;
      if (cubo.tiempoReaparicion <= 0) {
        reaparecerCubo(cubo);
      }
    }
  }
}

function reaparecerCubo(cubo) {
  for (let intentos = 0; intentos < 30; intentos++) {
    let aleatorioX = random(-ANCHO_SALA / 2 + 60, ANCHO_SALA / 2 - 60);
    let aleatorioZ = random(-FONDO_SALA / 2 + 60, FONDO_SALA / 2 - 60);
    
    if (!verificarColision(aleatorioX, aleatorioZ, 30) && dist(aleatorioX, aleatorioZ, jugador.x, jugador.z) > 90) {
      cubo.x = aleatorioX;
      cubo.z = aleatorioZ;
      cubo.activo = true;
      return;
    }
  }
  cubo.activo = true;
}

function dibujarCubos() {
  for (let cubo of cubosPuntos) {
    if (cubo.activo) {
      push();
      translate(cubo.x, -22, cubo.z);
      rotateY(frameCount * 0.04);
      
      let pulso = 1 + sin(frameCount * 0.08) * 0.15;
      scale(pulso);
      
      fill(cubo.color[0], cubo.color[1], cubo.color[2]);
      box(22);
      pop();
    }
  }
}

function dibujarJugador() {
  push();
  translate(jugador.x, jugador.y, jugador.z);
  rotateY(-jugador.giroY + HALF_PI);
  
  push();
  translate(0, -20, 0);
  fill(60, 110, 210);
  box(24, 40, 16);
  pop();
  
  push();
  translate(0, -22, -10);
  fill(40, 75, 150);
  ellipsoid(9, 14, 6, 8, 6);
  pop();
  
  push();
  translate(0, -48, 0);
  fill(230, 185, 145);
  box(18, 18, 18);
  pop();
  
  push();
  translate(0, -64, 0);
  rotateX(PI);
  fill(220, 50, 50);
  cone(12, 16, 8);
  pop();
  
  pop();
}

function dibujarSala() {
  push();
  translate(0, 0, 0);
  rotateX(HALF_PI);
  texture(texturaPiso);
  plane(ANCHO_SALA, FONDO_SALA);
  pop();
  
  fill(130, 130, 130);
  
  push();
  translate(0, -ALTO_MURO / 2, -FONDO_SALA / 2);
  box(ANCHO_SALA, ALTO_MURO, 20);
  pop();
  
  push();
  translate(0, -ALTO_MURO / 2, FONDO_SALA / 2);
  box(ANCHO_SALA, ALTO_MURO, 20);
  pop();
  
  push();
  translate(-ANCHO_SALA / 2, -ALTO_MURO / 2, 0);
  box(20, ALTO_MURO, FONDO_SALA);
  pop();
  
  push();
  translate(ANCHO_SALA / 2, -ALTO_MURO / 2, 0);
  box(20, ALTO_MURO, FONDO_SALA);
  pop();
}

function dibujarMurosInteriores() {
  texture(texturaMuro);
  for (let muro of muros) {
    push();
    translate(muro.x, -ALTO_MURO / 2, muro.z);
    box(muro.ancho, ALTO_MURO, muro.fondo);
    pop();
  }
}

function dibujarPilaresEsquinas() {
  let esquinas = [
    { x: -ANCHO_SALA / 2 + 25, z: -FONDO_SALA / 2 + 25 },
    { x:  ANCHO_SALA / 2 - 25, z: -FONDO_SALA / 2 + 25 },
    { x: -ANCHO_SALA / 2 + 25, z:  FONDO_SALA / 2 - 25 },
    { x:  ANCHO_SALA / 2 - 25, z:  FONDO_SALA / 2 - 25 }
  ];
  
  for (let esquina of esquinas) {
    push();
    translate(esquina.x, 0, esquina.z);
    
    push();
    translate(0, -45, 0);
    fill(100, 100, 115);
    cylinder(14, 90, 8);
    pop();
    
    push();
    translate(0, -100, 0);
    rotateX(PI);
    fill(200, 60, 60);
    cone(18, 22, 8);
    pop();
    
    push();
    translate(0, -50, 0);
    rotateX(HALF_PI);
    rotateZ(frameCount * 0.03);
    fill(255, 210, 0);
    torus(22, 3, 8, 6);
    pop();
    
    pop();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}