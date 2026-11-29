/////////////////////////////////////////
///////////////////Start of copied code from Steve's maker space.
////////////////Accessible at: https://www.youtube.com/watch?v=I69sutIrxNI and https://editor.p5js.org/davepagurek/sketches/m6p09ERHx [Online. Accessed on 16/April/2026]
const radius = 20;

const vert = `
precision highp float;
attribute vec3 aPosition;
attribute vec2 aTexCoord;

uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;

varying vec2 vVertTexCoord;

void main(void) {
  vec4 positionVec4 = vec4(aPosition, 1.0);
  gl_Position = uProjectionMatrix * uModelViewMatrix * positionVec4;
  vVertTexCoord = aTexCoord;
}
`;

const frag = `
precision highp float;
varying vec2 vVertTexCoord;

uniform sampler2D source;
uniform float noiseSeed;
uniform float noiseAmount;

// Noise functions
// https://gist.github.com/patriciogonzalezvivo/670c22f3966e662d2f83
float rand(vec2 n) { 
  return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
}

void main() {
  // GorillaSun's grain algorithm
  vec4 inColor = texture2D(source, vVertTexCoord);
  gl_FragColor = clamp(inColor + vec4(
    mix(-noiseAmount, noiseAmount, fract(noiseSeed + rand(vVertTexCoord * 1234.5678))),
    mix(-noiseAmount, noiseAmount, fract(noiseSeed + rand(vVertTexCoord * 876.54321))),
    mix(-noiseAmount, noiseAmount, fract(noiseSeed + rand(vVertTexCoord * 3214.5678))),
    0.
  ), 0., 1.);
}
`;

///Needed for the applygrain() function
let grainBuffer;
let grainShader;
//////////Thes variables are needed for steve's makerspace code on meandering lines
////////as seen here: https://editor.p5js.org/StevesMakerspace/sketches/azG0CUfit
let startAng, startAng2, startAng3, ang;
let rgtAng = 1.57;
let turn = 0.2;
//////////////end of copied code




function applyGrain() {
  grainBuffer.clear();
  grainBuffer.reset();
  grainBuffer.push();
  grainBuffer.shader(grainShader);
  grainShader.setUniform("noiseSeed", random()); // to make the grain change each frame
  grainShader.setUniform("source", mainCanvas);
  grainShader.setUniform("noiseAmount", 0.1);
  grainBuffer.rectMode(CENTER);
  grainBuffer.noStroke();
  grainBuffer.rect(0, 0, width, height);
  grainBuffer.pop();

  clear();
  push();
  image(grainBuffer, 0, 0);
  pop();
}

////////////////////////////////////////////End of copied code////////////////////


let port;
let connectBtn;
let temp = 0;
let humidity = 0;
let happiness = 0;
let soundLevel = 0;
let lightLevel = 0;
let polySynth1;
polySynth1 = new p5.PolySynth();
let polySynth2;
let polySynth3;
let whichPolySynth = 0;
let mainCanvas;
let connected = false;
let audioStarted = false;
let reverb = new p5.Reverb();
let delay = new p5.Delay();
let timeFromNow = 0;
let locationsArray = [];
let circleFills = [];
let sensorvalues = [];
///These are musical notes
let notes = [
  "C4",
  "Db4",
  "D4",
  "Eb4",
  "E4",
  "F4",
  "Gb4",
  "G4",
  "Ab4",
  "A4",
  "Bb4",
  "B4",
];
let listOfFrequencies = [temp, humidity, happiness, soundLevel, lightLevel];
let oscTemp = new p5.Oscillator("sine");
let oscLight = new p5.Oscillator("sine");
let oscHappiness = new p5.SinOsc();
let oscHumidity = new p5.Oscillator("sawTooth");
let osc = new p5.Oscillator("sine");
let oscillatorPlaying = false;
let freq = 300;
let amp = 0.1;
let panAmount = 0;


function onCanvasClick() {
  userStartAudio().then(() => {
    audioStarted = true;
    generateSounds();
  });
}

function setup() {

  getAudioContext().suspend();

  mainCanvas = createCanvas(windowWidth, windowHeight);
  mainCanvas.mousePressed(onCanvasClick);

  frameRate(24);

  grainBuffer = createGraphics(width, height, WEBGL);
  grainShader = grainBuffer.createShader(vert, frag);

  generateSounds();
  background(220);

  port = createSerial();
  connectBtn = createButton(
    "Connect to Micro:bit to Start \nthe Art and Music Display"
  );
  connectBtn.mousePressed(connectBtnClick);
  connectBtn.style("background-color", "green");
  connectBtn.style("border-color", "darkgreen");
  connectBtn.style("border-width", "3px");
  connectBtn.style("color", "yellow");
  connectBtn.style("font-size", "15px");
  connectBtn.style("border-radius", "8px");
  connectBtn.position(10, 10);

  // in setup, we can open ports we have used previously
  // without user interaction
  let usedPorts = usedSerialPorts();
  if (usedPorts.length > 0) {
    port.open(usedPorts[0], 115200);
    connected = true;
    connectBtn.html("Disconnect");
    //connectBtn.hide();
  }
}

let noteVariation = [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2];
function draw() {
  if (!connected) {
    background(220);
    connectBtn.position(width / 3, height / 2);
    connectBtn.style("font-size", "40px");
    applyGrain();
    return;
  } else {
    connectBtn.position(10, 10);
    connectBtn.style("font-size", "15px");
  }

  if (oscillatorPlaying) {
    // smooth the transitions by 0.1 seconds
    osc.freq(freq, 0.1);
    osc.amp(amp, 0.1);
    oscTemp.freq(temp, 0.1);
    oscLight.freq(lightLevel, 0.1);
    oscHumidity.freq(humidity / 2, 0.1);
    oscHappiness.freq(happiness, 0.1);
  }

  // reads in complete lines and prints them at the
  // bottom of the canvas
  let str = port.readUntil("\n");

  //console.log(str);
  
  //if the value from the microbit is not zero then read it
  if (str.length > 0) {
    alterRandomValues(str);
  }

  generateCircles();


  fill("blue");
  text("If there is no sound, click on the canvas.", 110, 25);
  applyGrain();

  if (audioStarted && frameCount % 48 === 0) {
    //playOscillator();
    generateSounds();
  }
}

////This is called in draw to read the serial write values and 
///alter the right variable
function alterRandomValues(str) {
  const itemValueArray = str.split(":");

  if (str.includes("temp")) {
    temp = parseInt(itemValueArray[1]);
  } else if (str.includes("slider")) {
    happiness = parseInt(itemValueArray[1]);
  } else if (str.includes("humidity")) {
    humidity = parseInt(itemValueArray[1]);
  } else if (str.includes("sound")) {
    soundLevel = parseInt(itemValueArray[1]);
  } else if (str.includes("light")) {
    lightLevel = parseInt(itemValueArray[1]);
  }
}


////This is the connection button code that is used to connect to the microbit
function connectBtnClick() {
  if (connectBtn.html() != "Disconnect") {
    port.open("MicroPython", 115200);
    connected = true;
    connectBtn.html("Disconnect");
    //connectBtn.hide();
  } else {
    port.close();
    connected = false;
    connectBtn.html(
      "Connect to Micro:bit to Start \nthe Art and Music Display"
    );
  }
}

//This code has been deprecated but is mentioned in the report
function drawRandomCircles() {
  background(220);

  //Might change these randoms to noise

  for (let i = 0; i <= random(10, 90); i++) {
    ellipseMode(CENTER);
    noStroke();
    fill(random(0, 255), random(0, 255), random(0, 255), random(5, 255));
    circle(random(0, width), random(0, height), random(5, 200));
  }
}

//The pan includes an oscillator to help create more atmosphere in the music
function playOscillator() {
  osc.pan(sin(panAmount * frameCount));

  osc.freq(temp * 3);
  osc.amp(round(humidity / 20));
  osc.start();

  oscillatorPlaying = true;
}


function generateSounds() {
  let duration = 2; //i will chnage this to be affected by the environment
  let durationNote = 10;
  let velocity = 0.5;

  listOfFrequencies = [
    temp * 20,
    humidity,
    happiness * 20,
    soundLevel * 20,
    lightLevel * 20,
  ];
  //freqToMidi(max(100,500))
  //this is the bass element
  console.log("Freq to midi: " + freqToMidi(500));

  polySynth1.disconnect();
  reverb.process(polySynth1, 8, 50);
  reverb.drywet(0.8);
  delay.process(polySynth1, 0.6, 0.3, 500);
  //This adds a stereo effect to the sound
  delay.setType("pingPong");
  
  if (random([true, false])) {
    //Playing a A minor chord here:  C, A, E
    polySynth1.play(
      max(20, temp + 0.5 * lightLevel),
      velocity,
      timeFromNow,
      duration
    );
    polySynth1.play(
      (max(20, temp + 0.5 * lightLevel) * 5) / 3,
      velocity,
      timeFromNow,
      duration
    );
    polySynth1.play(
      (max(20, temp + 0.5 * lightLevel) * 5) / 4,
      velocity,
      timeFromNow,
      duration + 1
    ); 
  } else if (random([true, false])) {
        //Playing a C Major chord here:  C, E, G
    polySynth1.play(
      max(20, temp + 0.5 * lightLevel),
      velocity,
      timeFromNow,
      duration
    );
    polySynth1.play(
      (max(20, temp + 0.5 * lightLevel) * 5) / 3,
      velocity,
      timeFromNow,
      duration
    );
    polySynth1.play(
      (max(20, temp + 0.5 * lightLevel) * 3) / 2,
      velocity,
      timeFromNow,
      duration + 1
    ); 
  } else {
        //Playing a G Major chord here:  G, B, D
    polySynth1.play(
      max(20, temp + 0.5 * lightLevel) * 9/8,
      velocity,
      timeFromNow,
      duration
    );
    polySynth1.play(
      (max(20, temp + 0.5 * lightLevel) * 15) / 8,
      velocity,
      timeFromNow,
      duration
    );
    polySynth1.play(
      (max(20, temp + 0.5 * lightLevel) * 3) / 2,
      velocity,
      timeFromNow,
      duration + 1
    );
  }

  polySynth1.play(max(30, happiness * 2), velocity, timeFromNow, duration);
  polySynth1.play(max(30, humidity / 2), velocity, 2, duration);


  if (frameCount % 144 == 0) {
    freq += random(-50, 50);
  }


  if (!oscillatorPlaying && frameCount % 200 === 20) {
    playOscillator();
  }
}


///This code is used to generate and draw the circles on the scene
function generateCircles() {
  background(220);
  noStroke();
  let location = [
    random(0, width),
    random(0, height),
    random(8, temp * 2.1),
    random(40, 120),
  ];
  
  locationsArray.push(location);
  let redValue = min(temp * 3 + soundLevel * 2, 255);
  console.log("red value is: " + redValue);
  let blueValue = (1 - happiness / 255) * 255;
  console.log("blue value is: " + blueValue);
  let greenValue = min(soundLevel * random(0, 3), 255);
  potentialColours = [
    [redValue, greenValue, blueValue, random(0, 255)],
    [min(lightLevel, 255), soundLevel, greenValue, random(0, 255)],
    [
      happiness,
      min(soundLevel * noise(soundLevel), 255),
      blueValue,
      random(0, 255),
    ],
    [happiness, happiness, blueValue, random(0, 255)],
  ];
  let colours = random(potentialColours);
  circleFills.push(colours);

  for (let index = 0; index < locationsArray.length; index++) {
    fill(
      circleFills[index][0],
      circleFills[index][1],
      circleFills[index][2],
      circleFills[index][3]
    );

    circle(
      locationsArray[index][0],
      locationsArray[index][1],
      sin(frameCount / locationsArray[index][3]) * locationsArray[index][2]
    );
  }
  let removes = 8;
  if (frameCount % 10 == 0) {
    for (let i = 0; i < removes; i++) {
      let firstElement = locationsArray.shift();
      let colourElements = circleFills.shift();
    }
  }

  if (locationsArray.length > 60 && locationsArray.length % 5 === 0) {
    removes += 4;
  } else if (locationsArray.length === removes) {
    //reset the removes
    removes = 8;
  }
}





/////This function is used to draw the lines on the screen. It is adapted from some code by steve's makerspace

function drawMeanderingLines() {
  blankSpots();
  wid = width;
  hgt = height;
  frame = width * 0.05;
  angVary = PI * 0.2;
  //how close will we get to the edge before we turn
  edgeBuff = hgt * 0.08;
  //how long is each line segment
  lineLength = hgt * 0.001;

  stroke(255 - lightLevel, 0, 0); //these are the colours of the lines
  makeLines(30000, 2);
  stroke(23 + temp, soundLevel, 0);
  makeLines(30000, 1);
  stroke(0, temp, soundLevel);
  makeLines(30000, 1);
  //image(cnv2,0,0);
}

/////////This code was copied from Steve's makerspace.
////// Accessible at: https://www.youtube.com/watch?v=I69sutIrxNI and https://editor.p5js.org/StevesMakerspace/sketches/azG0CUfit for the Meander Lines code and
//// for the blankSpots1 code: https://editor.p5js.org/StevesMakerspace/sketches/sLsNmmmFP
///////[Online. Accessed on 16/April/2026]

function blankSpots() {
  cnv2 = createGraphics(width, height);
  cnv2.background(0);
  cnv2.rectMode(CENTER);
  cnv2.rect(width / 2, height / 2, height);
}

function makeLines(numb, swScale) {
  newLine();
  for (i = 0; i < numb; i++) {
    ang = ang + random(-angVary, angVary);
    x = lineLength * sin(ang) + x;
    y = lineLength * cos(ang) + y;
    edges();
    sw += width * random(-0.00003, 0.00003);
    sw = constrain(sw, width * 0.0001, width * 0.009);
    strokeWeight(sw * swScale);
    line(prevX, prevY, x, y);
    prevX = x;
    prevY = y;
    if (random(1000) < 1) {
      newLine();
    }
  }
}

function newLine() {
  //random start ang
  newXY();
  //ang = random(PI * 2);
  ang = PI * 0.5;
  if (random(2) < 1) {
    ang = PI * 0.25;
  } else {
    ang = PI * 0.75;
  }
  sw = width * random(0.0002, 0.005);
  prevX = x;
  prevY = y;
}

function newXY() {
  cnt = 0;
  while (cnt < 40) {
    x = round(random(frame, wid - frame));
    y = round(random(frame, hgt - frame));
    check = cnv2.get(x, y);
    if (check[0] != 0) {
      break;
    }
    cnt++;
  }
}

function edges() {
  front = cnv2.get(edgeBuff * sin(ang) + x, edgeBuff * cos(ang) + y);
  if (front[0] == 0) {
    ang += turn;
  }
}

//////end of copied code///////
