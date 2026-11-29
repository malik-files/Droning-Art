## TL;DR
- P3 code contains the final code. To run it, upload it to p5.js and run it in the web editor or run it locally with a live server and all the needed imports.
- Previous Algorithms contain the code for the previous circle generation algorithms and the meandering lines I mentioned in the report. They are included for completeness.
- Flash the microbit code to the micro-bits. Microbit 1/A is the microbit in the box, and the other microbit will be connected to the box.


## Droning Art

_Droning Art_ is an interactive art project that turns the atmosphere of a room into generative art and ambient music. A box called _The Vibe of The Room_, housing a BBC Micro:bit and a few sensors, records temperature, light levels, sound levels and humidity. A slider lets the user set their own mood on a happy-sad scale. These readings are sent to a p5.js website that uses them to draw a slowly changing display of circles and to play drone music, a minimalist genre of sustained notes with little variation. This was my submission for the Special Project Practical at the University of St Andrews.

## Purpose

I aimed to combine generative art and generative music into a piece that exists in the background and reflects the environment it sits in. The user can interact passively by letting it run, or actively by moving the box to another room, flashing the lights, shouting or whispering, or adjusting the slider. I wanted it to have a low barrier for entry, so that someone could create contemporary art and ambient music from their own home with little effort.

## How it works

Micro:bit A sits in a laser-cut box and loops continuously. Temperature, light and sound use the Micro:bit's built-in sensors, humidity is read from an external sensor on pin P0, and the slider potentiometer on pin P2 gives the mood. Each reading is sent over radio as a named key-value pair (for example temp or slider).

Micro:bit B is plugged into the computer. It receives the radio messages and writes them over serial as simple name:value lines. It also rescales the slider from 0–1023 to 0–255, so the website receives mood on the same range as the other values.
The p5.js sketch reads those lines, updates one variable per sensor, and uses them to draw the circles and to drive the synthesiser, all at 24 frames per second.

Both Micro:bits are programmed in MakeCode (Python) and use the same radio group, so the box can sit anywhere in range of the computer on battery power.

## Major design and code decisions

_Gentler visuals over busier ones_. I started with a meandering lines algorithm from Steve's Makerspace and a random circle generator. The lines were computationally heavy and made the system slow and jolt, and my first circle algorithm changed colour so erratically that it produced a strobe effect. I dropped the lines and wrote a second circle algorithm that was slower and calmer. The earlier versions are kept in Previous Algorithms for completeness.

_Sensor data drives the circles_. One circle is added per frame at a random position. Temperature sets its maximum size, and its size follows a sine wave with its own random period, so each circle grows and shrinks. Colour is picked at random from four palettes built from different combinations of the sensor values. Blue is the inverse of the slider value, so sad and dim gives blues, while happy and bright shifts towards reds and yellows. The visuals can be seen in the image ![Visuals from the system](variousStages.png).

_Memory management_. Circles are stored in an array, with their colours in a parallel array of the same length. Every ten frames the eight oldest circles are shifted out, so the display stays alive without growing forever.
A grain layer for texture. A GLSL shader, adapted from Steve's Makerspace and GorillaSun's grain algorithm, adds film-like noise over the canvas. The noise seed changes each frame so the grain shimmers. The shader runs in a separate WebGL buffer, and I credit the borrowed code in the sketch.

_Drone music from the room's data_. A polysynth plays a new chord every two seconds, chosen at random from three shapes. The root frequency comes from temperature plus half the light level, and the other notes are just-intonation ratios above it (such as 5/4, 3/2 and 9/8). Two low notes come from the slider and humidity values. I wrapped the frequencies in max calls so they never drop too low to hear. Reverb and a ping-pong delay give the sound its atmosphere and stereo width. A sine oscillator runs alongside, and its frequency drifts by a small random amount every six seconds.

_Audio and connection handling_. Browsers block audio until the user interacts, so the audio context starts suspended and begins when the canvas is clicked. The connect button opens the serial port at 115200 baud, and the sketch reopens a previously used port automatically. When disconnected, the screen shows a large centred button over the grain, which doubles as a start screen.

_Slider for mood, Micro:bit over Arduino_. I used a slider because happy and sad is a spectrum and the user can sit somewhere in the middle. Most of the data comes from the Micro:bit's built-in sensors, so I chose it over the Arduino Uno and added an external humidity sensor to fill the gap.

_Box design_. The housing was inspired by vintage Walkmans and radio players as seen in the image ![The box design](boxDesign.png). I generated it with a box-maker website and edited it in Inkscape to add cutouts for the light and humidity sensors.

## Repository contents

index.html, sketch.js, style.css: the final p5.js project. index.html loads p5.js 1.11.11, p5.sound and p5.webserial from CDNs, and local copies of the libraries are included.

microbit code: the MakeCode programs and .hex files for both Micro:bits. Micro:bit 1 is the one in the box, and Micro:bit 2 is plugged into the computer.

Previous Algorithms: the earlier circle generation and meandering lines code.

Fabrications and Box with alterationsPDF.pdf: the laser-cut box files.

## Running it

Flash the two .hex files onto the Micro:bits and place one of the Micro:bits in the box. Plug Micro:bit 2 into the computer and run the sketch, either in the p5.js web editor or locally with a live server. Click the connect button, choose the Micro:bit, then click the canvas if there is no sound.

## Limitations and future plans

The display can lag behind changes the longer it runs, because of the processing p5.js has to do and the amount of data passing through it. The upside is that transitions are gradual. Another known issue is a possible feedback loop, since the drone played out loud could be picked up by the microphone. In future I'd like to support multiple sensor boxes in different rooms, improve the drone music, let users save the art and sound as video or GIFs by shaking the box, and prevent the feedback loop.
