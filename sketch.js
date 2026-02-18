/**
 * MAGNUM OPUS: RETRO-QUANTUM EQUALIZER (Lollipop 5.0+)
 * Особенности: Противоположное вращение, Спектральный анализ, ES5 синтаксис.
 */

var angleOffsets = [];
var currentLayers = 32; 
var hueBase = 0;
var pos, target;
var easing = 0.1;
var mic, fft;

function setup() {
  createCanvas(windowWidth, windowHeight);
  angleMode(RADIANS);
  colorMode(HSB, 360, 100, 100, 100);
  
  pos = createVector(width / 2, height / 2);
  target = createVector(width / 2, height / 2);

  // Инициализация смещений
  for (var i = 0; i < currentLayers; i++) {
    angleOffsets.push(random(TWO_PI));
  }

  // Звуковой движок
  mic = new p5.AudioIn();
  mic.start();
  fft = new p5.FFT(0.75, 64);
  fft.setInput(mic);
}

function draw() {
  background(0, 18); 

  // Управление (Touch или Mouse)
  if (touches && touches.length > 0) {
    target.set(touches[0].x, touches[0].y);
  } else {
    target.set(mouseX, mouseY);
  }
  
  var v = p5.Vector.sub(target, pos);
  v.mult(easing); 
  pos.add(v); 
  var speed = v.mag(); 

  var spectrum = fft.analyze();

  translate(pos.x, pos.y);

  for (var i = 0; i < currentLayers; i++) {
    // Получаем энергию для текущей полосы частот
    var freqValue = spectrum ? spectrum[i] : 0; 
    var freqNorm = freqValue / 255.0;

    // --- ЛОГИКА ВРАЩЕНИЯ: Поочередно в разные стороны ---
    // Если индекс четный - по часовой, нечетный - против
    var direction = (i % 2 === 0) ? 1 : -1;
    
    // Скорость вращения: базовое + усиление от звука
    var rotationSpeed = (0.01 + freqNorm * 0.07) * direction;
    angleOffsets[i] += rotationSpeed;

    // Настройка внешнего вида
    var layerHue = map(i, 0, currentLayers, 0, 300); // От красного к мадженте
    var layerRadius = 20 + i * 7 + (freqNorm * 35); 
    var alpha = map(i, 0, currentLayers, 95, 25) * (0.5 + freqNorm * 0.5);

    push();
    rotate(angleOffsets[i]);
    
    noFill();
    stroke(layerHue, 85, 100, alpha);
    strokeWeight(1.5 + freqNorm * 3);

    beginShape();
    var petalCount = floor(map(i, 0, currentLayers, 3, 10));
    var step = 0.4; // Оптимизация количества точек для старых CPU
    
    for (var theta = 0; theta < TWO_PI + step; theta += step) {
      // Амплитуда пульсации зависит от громкости частоты
      var amp = (4 + i * 0.7) * (1 + freqNorm * 1.8);
      var wave = sin(petalCount * theta + frameCount * 0.08);
      var r = layerRadius + wave * amp;
      
      var x = r * cos(theta);
      // Псевдо-3D и эффект скорости
      var y = r * sin(theta) * (cos(frameCount * 0.02 + i * 0.1) + speed * 0.03); 
      
      vertex(x, y);
    }
    endShape(CLOSE);
    pop();
  }

  // Сингулярность (Ядро)
  var level = mic.getLevel();
  fill(0, 0, 100, 100);
  noStroke();
  var coreSize = 6 + level * 90;
  ellipse(0, 0, coreSize, coreSize);
}

// Перезапуск аудио-контекста для мобильных
function mousePressed() {
  if (getAudioContext().state !== 'running') {
    getAudioContext().resume();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}