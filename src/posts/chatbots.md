---
series: Essay
type: blog
topic: tech
title: I Hate AI Chatbots
subtitle: The Future of UI in the AI Era
description: Why the next interface for AI should be something you can see
blurb: "Most of what we understand, we understand visually. So why are we still typing at AI?"
line: "Why are we still typing at AI?"
card: null
banner: null
preview: null
date: '2026-12-19'
author: 'Heewon Ahn'
ai: true
categories:
  - essay
  - design
  - ai
key: true
published: true
menu:
  "The Sunday School Kid": "A Sunday school question"
  "Our Co-Haters": "Karpathy and other critics"
  "What Doesn't Count": "Voice, sidebars and other tries"
  "For the Kids": "Interfaces for kids"
---

<script>
  import Pair from '$lib/directions/Pair.svelte'
</script>

> "Chatting" with LLM feels like using an 80s computer terminal. <br><br> **Andrej Karpathy, on X**

*(This essay is adapted from the five-minute talk I gave for the 2026 Inflection Fellowship. The video is at the bottom, if you'd rather watch me say it.)*

I really hate AI chatbots.

This isn't a random hatred, though. It goes back pretty far, so let me introduce myself first.

My name is Heewon. It's pronounced "he won," as in the opposite of "she lost," which is what I've been telling everybody.

![Heewon as a kid](/blog/inflection/heewon.jpg "Me, before I had any opinions about user interfaces")

Ever since I was little, I've had a noticeable stutter. Looking back, I think that's what pushed me toward visual things in the first place. Talking was hard, and writing wasn't much easier, so I went where words weren't needed. I was really into art as a kid, then really into UX design, and I've now spent the past six years working as a UX designer and front-end developer.

A lot of my life, it turns out, has come down to one problem: I had trouble communicating through text and speech, so I leaned on pictures instead.

That's the bias I'm bringing to this. Now let me tell you about a kid who agrees with me.


## The Sunday School Kid

Recently, I picked up a gig as a Sunday school teacher at my local church, teaching the kids.

One of them had a surprisingly poignant thought, which I caught on video. It was in Korean, so for those of you who don't speak it: he said, more or less, that the way we currently chat with AI is very, very outdated. He even quoted a Harvard professor. It was a whole thing. Very smart kid. He taught me everything I know.

His point, and mine, comes down to one number. Somewhere around **80 to 90% of the information the brain processes is visual.**

![80-90% of the information processed by the brain is visual, versus 10-20% for text-based AI](/blog/inflection/brain.jpg "The slide. Cursor, Lovable and DeepSeek are all fighting over the small slice")

And yet almost all the innovation, the investment and the attention in modern AI is going into the other 10 to 20%. It's all LLMs. It's all text. Cursor, Lovable, DeepSeek: every one of them takes words in and puts words out.

Which means that most of the way humans actually understand things is just sitting there, left for grabs.

You already know this intuitively. Try explaining something to a kid with words alone, or with text on a slide, and it's very difficult. The moment there's something to look at, or something to *do*, they become much more receptive.

The same kid who is nearly falling asleep while I'm talking to him goes out to the playground and immediately starts pretending to be a tiger. Same kid, same attention span. One of those two mediums just works a lot better.

There's a name for what the tiger is doing. Back in 1964, the psychologist Jerome Bruner described three ways we represent the world:

1. **Enactive**: you act it out, like walking to a destination
2. **Iconic**: you picture it, like a map of the route
3. **Symbolic**: you use signs that look nothing like the thing, like verbal directions

![Enactive, iconic and symbolic representations of directions](/pygmalion/galatea-6.png "Three ways to get somewhere: walk it, map it, or describe it")

Kids start at the top of that list. Babies pick up actions long before they pick up concepts, and abstraction stays hard for the rest of our lives because it pulls us away from the physical world we evolved to understand.

I saw this play out with the toddlers' class, the three-to-five-year-olds. Joseph in Egypt and Moses and the burning bush were a hard sell. Then we got to Noah's Ark, and they lit up. They named every animal one by one, spotting ones in the background that I never would have caught. After the lesson, with nobody asking them to, they started acting it out, each kid pretending to be an animal that had to run onto the ark before the "rain" came.

An animal hits all three of Bruner's stages at once. It comes with actions you can copy, it looks like nothing else, and it has an easy label. A tiger is enactive, iconic *and* symbolic.

![Enactive, iconic and symbolic representations of a tiger](/pygmalion/galatea-3.png "A tiger, three ways")

A chatbot only gives you the last one. You type symbols in, and you get symbols back.


## Our Co-Haters

My chatbot grudge isn't coming out of nowhere, either. There's a growing sentiment in the AI industry that we need a new interface, and I'm happy to report that I have co-haters.

![Our Co-Haters: posts from Andrej Karpathy, Ilya Sutskever and Paul Graham](/blog/inflection/cohaters.jpg "Our co-haters. Karpathy on the 80s terminal, Ilya Sutskever on ideas being the bottleneck, and Paul Graham on nobody knowing the next form factor yet")

The most notable is Andrej Karpathy, who said that talking to an LLM today reminds him of using an 80s computer terminal.

If you've ever used one, you know what he means. Back in the day, that's what computers *were*: a black screen and a blinking cursor, and every single thing you wanted had to be typed as a text command. Now we have graphical interfaces, browsers and apps.

The rest of his post is the part I keep coming back to. He says the GUI for AI hasn't been invented yet, and then he guesses at its shape: somewhere between one big model dreaming up the whole screen and a page built out of ordinary components like images, charts, animations and diagrams. His bet is a mix of the two, with the components as the skeleton.

Amelia Wattenberger made a related point in her essay *Chatbots are not the future*. Good tools show you how to use them. A pair of gloves is hand-shaped, so you know where your hands go, and the material tells you whether they're for knives, chemicals or a motorcycle. A chat box tells you exactly one thing, which is that you should type into it. It looks the same as a search bar, a login form and a credit card field.

So how did we get from that to this?


## How We Got the GUI

The answer is pretty simple. Crazy groups of researchers and inventors, at places like Xerox PARC and Apple, came together over the span of a generation and honed in on one problem: taking the text paradigm of computers and making it visual.

![From terminals, to crazy groups of researchers and builders, to graphical apps](/blog/inflection/researchers.jpg "Terminal, then a generation of very stubborn people, then MacPaint, Safari and Photoshop")

The terminal didn't turn into the desktop on its own. People had to sit down and invent icons, windows, folders and the mouse.

One of my favorite pieces of that history is a 1975 Stanford PhD thesis by David Canfield Smith called *Pygmalion: A Creative Programming Environment*. It went mostly unnoticed at the time. Among other things, it took the word "icon," which until then had meant religious images, and gave it the meaning it has on every screen today. Smith got the idea partly from the mathematician Bhaskara II, who proved things by drawing them instead of describing them, and finished his proofs with one word: "Behold!"

Fifty years later, icons have won so completely that we don't notice them. When you drag an app into a folder, you aren't thinking about the thousands of lines of code it stands for. As far as you're concerned, the icon *is* the app.

Smith also explained what was wrong with the terminal. In a command-line world, nothing stays on the screen, so everything has to live in your head. His example was a rocket simulation, where you had to remember that there was something called ROCKET and that you could tell it to THRUST, probably with a manual open next to you. Nothing on screen reminded you what existed or what you could do with it.

That's still how chat works. The conversation scrolls away, and anything you want to change you have to name again from memory, in words, and hope the model figures out which "it" you meant.

This sounds like a small UI detail, but changes in notation have changed what people could think before. Roman numerals made long division miserable, and place value made arithmetic something ordinary people could do. Descartes' coordinate plane let you *see* an equation as a curve, and most of modern physics and engineering came out of that. The ideas underneath didn't change. The medium for working with them did.

*(I wrote a much longer version of this history in [A Visual Interface for Thought](/pygmalion).)*

I think chat is our terminal. Somebody has to do that work again for AI.


## What Doesn't Count

People have already tried a few ways out of the chat box. I don't think any of them are there yet.

**Voice.** Talking is more natural than typing, but it's the same interface with a different input device: one long line of language going into a model. It's actually worse for thinking. You can't scroll back through what you said, you can't edit the middle of a sentence, and "actually, change the first part" leaves the model guessing which part you meant. *(Also, one does not simply talk to Siri on the subway.)*

**The sidebar.** ChatGPT's Canvas, Claude's side panel and the like keep the chat on the left and put the result on the right. That's a real improvement, because the result stays put. But you still change it by going back to the chat box and describing what you want: "make the title bigger," "fix the second paragraph." You can see it, but you can't touch it. We're back to the rocket.

**The artifact.** This is the closest anyone has gotten. The model writes a small working program, and you can click its buttons and drag its sliders. But the conversation is still the source of truth. Move something inside an artifact, and the next time the model regenerates it, your change is gone.

**Node graphs.** Tools like n8n, Zapier and OpenAI's Agent Builder let you wire boxes together. They're great for automation, and I use them myself. But the boxes and arrows are the program's plumbing, not the thing you came to think about, and past a dozen steps they turn into spaghetti. Smith complained about exactly this in 1975.

In every one of these, the picture is something the AI hands you, and words are still the only way to answer it. You end up thinking in words *about* pictures, never in pictures.


## Sketchdreamer

That's what I want to do with **Sketchdreamer**, an interactive canvas UI for AI.

![Sketchdreamer: Interactive Canvas UI for AI](/blog/inflection/sketchdreamer.jpg "Sketchdreamer")

The underlying engine is built, and we're starting to get our first beta users and the first demos up.

Here's how it works. Along the side of the canvas are *intents*, which are basically what you want to do. Based on that, Sketchdreamer tries to predict what kind of interface you'd actually want: sticky notes, a word processor, research notes, and so on. It takes text input and translates it into a more visual medium.

![A Sketchdreamer canvas generating a piece of UI from an intent](/blog/inflection/demo-canvas.jpg "An intent turning into a piece of interface on the canvas")

A couple more examples. I told it to make a World Cup spreadsheet. It thought for a minute, and then it made an actual spreadsheet, sitting on an open canvas, instead of handing me a wall of text.

<Pair ratio="16 / 9" caption="Two of the demos: a spreadsheet and a calculator, built on the canvas">
  <img src="/blog/inflection/demo-spreadsheet.jpg" alt="A World Cup spreadsheet generated on the Sketchdreamer canvas" title="&quot;Make a World Cup spreadsheet&quot;" />
  <img src="/blog/inflection/demo-calculator.jpg" alt="A working calculator generated on the Sketchdreamer canvas, with its code beside it" title="&quot;Make a calculator&quot;, coded from scratch in HTML" />
</Pair>

Then I told it to make a calculator, and it coded one up from scratch, in plain HTML. And it actually worked! It didn't work at the previous demo day, so that's a slight improvement from last week.

What I'm reaching for is the thing Smith described fifty years ago. He wanted the computer to be a laboratory for ideas, where you try something and watch what happens. It shouldn't tell you "You did that incorrectly." Something consistent should happen instead, and you figure out why.

For AI, I think that means a canvas you can act on, not just look at. The model lays out the pieces, you rearrange them by hand, and the model reads what you did and builds the next layer. Ask about Edge Esmeralda, and instead of three paragraphs you'd get people you can drag into groups, events you can put on a timeline and places pinned to a map. Drag a person next to an event, and the model fills in how they're connected. No wires to draw. The model keeps track of the logic, and you're left with the picture.


## For the Kids

So, what does all this really come down to?

I want to make interfaces that work for kids, and really for anyone, by working with the visual side of our brains: the 80 to 90%, not the leftover 10 to 20%.

The chat box doesn't have to go away for that to happen. It can shrink back to what it's good at, one tool among many on a canvas you can actually touch. After fifty years of describing what we want to computers in words, I'd like us to be able to draw it again.

Mostly, I want to make that little guy in my Sunday school class happy. And, by extension, my younger self too.

If you're interested, you can join the waitlist at [sketchdreamer.com](https://sketchdreamer.com).

And here's the original talk:

<iframe src="https://www.youtube.com/embed/0kI-Q1683nI" title="The Future of UI in the AI Era (Inflection Fellowship 2026)" style="width: 100%; aspect-ratio: 16 / 9; border: 0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
