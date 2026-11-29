


function setup() {
  myCanvas = createCanvas(400, 400);
  frameRate(24);
}

function draw() {
  generateCircles();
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