---
series: Essay
type: blog
title: I Hate AI Chatbots
subtitle: The Future of UI in the AI Era
description: Why the next interface for AI should be something you can see
blurb: "Most of what we understand, we understand visually. So why are we still typing at AI?"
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
published: true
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


## Our Co-Haters

My chatbot grudge isn't coming out of nowhere, either. There's a growing sentiment in the AI industry that we need a new interface, and I'm happy to report that I have co-haters.

![Our Co-Haters: posts from Andrej Karpathy, Ilya Sutskever and Paul Graham](/blog/inflection/cohaters.jpg "Our co-haters. Karpathy on the 80s terminal, Ilya Sutskever on ideas being the bottleneck, and Paul Graham on nobody knowing the next form factor yet")

The most notable is Andrej Karpathy, who said that talking to an LLM today reminds him of using an 80s computer terminal.

If you've ever used one, you know what he means. Back in the day, that's what computers *were*: a black screen and a blinking cursor, and every single thing you wanted had to be typed as a text command. Now we have graphical interfaces, browsers and apps.

So how did we get from that to this?


## How We Got the GUI

The answer is pretty simple. Crazy groups of researchers and inventors, at places like Xerox PARC and Apple, came together over the span of a generation and honed in on one problem: taking the text paradigm of computers and making it visual.

![From terminals, to crazy groups of researchers and builders, to graphical apps](/blog/inflection/researchers.jpg "Terminal, then a generation of very stubborn people, then MacPaint, Safari and Photoshop")

The terminal didn't turn into the desktop on its own. People had to sit down and invent icons, windows, folders and the mouse. *(I wrote a much longer version of this history, starting from David Canfield Smith's 1975 Pygmalion thesis, in [A Visual Interface for Thought](/pygmalion).)*

I think chat is our terminal. Somebody has to do that work again for AI.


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


## For the Kids

So, what does all this really come down to?

I want to make interfaces that work for kids, and really for anyone, by working with the visual side of our brains: the 80 to 90%, not the leftover 10 to 20%.

Mostly, I want to make that little guy in my Sunday school class happy. And, by extension, my younger self too.

If you're interested, you can join the waitlist at [sketchdreamer.com](https://sketchdreamer.com).

And here's the original talk:

<iframe src="https://www.youtube.com/embed/0kI-Q1683nI" title="The Future of UI in the AI Era (Inflection Fellowship 2026)" style="width: 100%; aspect-ratio: 16 / 9; border: 0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
