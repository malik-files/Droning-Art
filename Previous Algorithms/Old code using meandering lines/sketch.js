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
`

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
`
let polySynth1;
let polySynth2;
let polySynth3;
let whichPolySynth = 0;
let mainCanvas
let grainBuffer
let grainShader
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
  grainShader.setUniform('noiseSeed', random());// to make the grain change each frame
  grainShader.setUniform('source', mainCanvas);
  grainShader.setUniform('noiseAmount', 0.1);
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





function setup() {
  /////////The mainCanvas,GrainBuffer and grainShader code 
  
  getAudioContext().suspend();
  
  mainCanvas = createCanvas(400, 400);
  mainCanvas.mousePressed(generateSounds);
  frameRate(24);
  
  grainBuffer = createGraphics(width, height, WEBGL);
  grainShader = grainBuffer.createShader(vert, frag)
  
  generateSounds();
  background(220);

  port = createSerial();
  connectBtn = createButton("Connect to Micro:bit");
  connectBtn.mousePressed(connectBtnClick);

  // in setup, we can open ports we have used previously
  // without user interaction
  let usedPorts = usedSerialPorts();
  if (usedPorts.length > 0) {
    port.open(usedPorts[0], 115200);
    connectBtn.html("Disconnect");
    //connectBtn.hide();
  }

  let sendBtn = createButton("Send hello");
  sendBtn.mousePressed(sendBtnClick);
}

function draw() {
  
  generateSounds();
  // reads in complete lines and prints them at the
  // bottom of the canvas
  let str = port.readUntil("\n");
  if (str.length > 0) {
    text(str, 10, height - 20);
  }
  
  drawRandomCircles();
  drawMeanderingLines();
  applyGrain();
}

function connectBtnClick() {
  if (connectBtn.html() != "Disconnect") {
    port.open("MicroPython", 115200);
    connectBtn.html("Disconnect");
    //connectBtn.hide();
  } else {
    port.close();
    connectBtn.html("Connect to Micro:bit");
  }
}

function sendBtnClick() {
  port.println("Hello from p5.js");
}


//This code has been deprecated
function drawRandomCircles(){
  background(220);
  
  //Might change these randoms to noise
  
  for (let i = 0; i <= random(10, 90); i++){
    ellipseMode(CENTER);
    noStroke();
    fill(random(0,255),random(0,255), random(0,255), random(5,255));
    circle(random(0,width), random(0,height), random(5,200));
  }
  
}

function generateSounds() {
  
  userStartAudio();
  
  polySynth1 = new p5.PolySynth()
  
  let duration = 1.5; //i will chnage this to be affected by the environment
  let timeFromNow = 0;
  let velocity = 0.1;
  
  
  polySynth1.play('C3', velocity, timeFromNow, duration);
  polySynth1.play('E3', velocity, timeFromNow+ 2, duration);
  polySynth1.play('G3', velocity, timeFromNow + 3, duration);
  
  
}

function generateSound() {
  
  userStartAudio();
  monoSynth = new p5.MonoSynth();
  notes = ["C4", "Db4", "D4", "Eb4", "E4", "F4", "Gb4", "G4", "Ab4", "A4", "Bb4", "B4"];
  let note = random(notes);
  
  let duration = 1.5; //i will chnage this to be affected by the environment
  let timeFromNow = 0;
  let velocity = 0.1;
  
  
  monoSynth.play(note, velocity, timeFromNow, duration);
  
  
}

function generateOscillation(){
  let func = 0;
  
}

let locationsArray = [];
let circleFills = [];
function generateCircles() {
  background(220);
  let location = [round(random(0,width)), round(random(0, height)), round(random(8, 40)), round(random(40, 120))]
  locationsArray.push(location);
  let colours = [random(0,255),random(0,255), random(0,255), random(5,255)];
  circleFills.push(colours);
  
  
  for (let index = 0; index < locationsArray.length; index++){
    fill(circleFills[index][0], circleFills[index][1], circleFills[index][2], circleFills[index][3]);
    circle(locationsArray[index][0], locationsArray[index][1], sin(frameCount/locationsArray[index][3]) *locationsArray[index][2]);
   
  }
  let removes = 8;
  if (frameCount % 10 == 0) {
    for (let i = 0; i < removes; i++){
      let firstElement = locationsArray.shift();
      let colourElements = circleFills.shift();
    }
  }
  
  if (locationsArray.length > 60){
    removes = 15 * Math.floor(locationsArray.length / 60) ;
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

  stroke(255); //these are the colours of the lines
  makeLines(30000,1); 
  stroke(0,0,0);
  makeLines(30000,2); 
  stroke(0,0,220);
  makeLines(30000,1);  
  //image(cnv2,0,0);

}




/////////This code was copied from Steve's makerspace.
////// Accessible at: https://www.youtube.com/watch?v=I69sutIrxNI and https://editor.p5js.org/StevesMakerspace/sketches/azG0CUfit for the Meander Lines code and 
//// for the blankSpots1 code: https://editor.p5js.org/StevesMakerspace/sketches/sLsNmmmFP
///////[Online. Accessed on 16/April/2026]


function blankSpots(){
  cnv2 = createGraphics(width, height);
  cnv2.background(0);
  cnv2.rectMode(CENTER);
  cnv2.rect(width/2, height/2, height);
}

function makeLines(numb,swScale) {
  newLine();
  for (i = 0; i < numb; i++) {
    ang = ang + random(-angVary, angVary);
    x = lineLength * sin(ang) + x;
    y = lineLength * cos(ang) + y;
    edges();
    sw += width * random(-0.00003, 0.00003);
    sw = constrain(sw, width * 0.0001, width * 0.009);
    strokeWeight(sw*swScale);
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
  ang = PI*0.5;
  if (random(2)<1){
    ang = PI*0.25;}
  else {
    ang = PI*0.75;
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
