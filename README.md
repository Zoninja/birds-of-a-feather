# Birds of a Feather
*A platform adventure game made with p5.js*

![Birds of a Feather screenshot 1](BoaFss1.png)

![Birds of a Feather screenshot 2](BoaFss2.png)

## About
You play as a **small Mockingbird** who learns songs from the birds you meet, then sings them to hop, fly, dive and peck your way through North America. Make friends, collect every bird's feather, and fill your Encyclopedia to complete each level.

Made for **Programing for Digital Media** at the **University of Central Florida** as *Project 2: Interactive Experience*.

## How to Play
* [Play it in your browser](https://editor.p5js.org/Zoninja/full/b84AP9G_2)
* **Controls:**
  * **A, S, D, F, G** play musical notes. Play notes in the right order to sing a song, and the Mockingbird does its move:

    | Song | Keys | Move | Backwards |
    |---|---|---|---|
    | Onward | A S F | Hop forward | Backward |
    | Ascend | A F G | Fly up | Descend |
    | Fly Higher | D G G | Fly up high | Dive |
    | Peck | G G A | Peck things open | Grab |

  * Sing a song **backwards** to do the opposite move (once the Robin teaches you how).
  * **ENTER** continues the story, **ESC** goes back to the menu.
  * On the main menu, **A** = Take Flight (Story Mode), **D** = Sing Songs (Creative Mode), **G** = View Collection (Encyclopedia).
  * **Click** a bird in the Encyclopedia to read its page, hear its call, or learn more about it.
* **Goal:** Collect all the feathers in **The North American Backyard** and **The North American Woods** by learning songs from the Cardinal, Ivory-billed Woodpecker and Red-tailed Hawk.

## Why I Made It
*My two main inspirations for this game are [Patapon](https://www.bandainamcoent.com/games/patapon-1-plus-2-replay) and [Legend of Zelda: Ocarina of Time](https://www.nintendo.com/us/store/products/the-legend-of-zelda-ocarina-of-time-125697/), two games where music is how you play. And the biggest inspiration of course is the real-life Mockingbird, who's capable of memorizing and singing over 200 bird songs. I wanted a cozy game where playing music feels like talking to the world, and where every bird you meet has its own personality.*

## What I Learned
- **Playing sound with the Web Audio API** loading my own recorded notes birdcalls from [Xeno-Canto](https://xeno-canto.org/), and starting audio only after the player clicks or presses a key, since browsers block sound before that.
- **Turning key presses into songs** keeping a list of recent notes and checking if it ends with a song's keys, forwards or backwards.
- **A scrolling camera** that follows the Mockingbird across a stage wider than the screen, plus ledges to land on and water to fly over.
- **Timing dialogue** speech bubbles that stay up longer for longer lines, with hints that wait until a bird finishes talking.
- **AI** I used Claude to help debug and organize my code, and learned to read and change what it suggested.

## Code
* [View the sketch in the p5.js editor](https://editor.p5js.org/Zoninja/sketches/b84AP9G_2)
* Main code is in `sketch.js`

## Credits
Made by **Azon Bonifacio** · [Portfolio](https://zoninja.github.io/Portfolio/)

* **Landscape paintings:** [Alexander Helwig Wyant](https://artvee.com/artist/alexander-helwig-wyant/) (via Artvee)
* **Paintings of Birds:** [pdimagearchive](https://pdimagearchive.org/)
* **Bird facts:** [All About Birds](https://www.allaboutbirds.org/), Cornell Lab of Ornithology
* **Bird calls:** [Xeno-Canto](https://xeno-canto.org/)
* **Musical notes:** [OnlineSequencer.net](https://onlinesequencer.net/)
* **Sound effects (sparkle and break):** [[Freesound.org](https://freesound.org/)
* **Font:** [IM Fell English](https://fonts.google.com/specimen/IM+Fell+English) by Igino Marini, via Google Fonts
