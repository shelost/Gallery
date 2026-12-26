---
type: blog
topic: world
title: Is Europe Falling Like the Qing Dynasty?
description: Qing China and the European Union, side by side, from golden age to decline, with three predictions for Europe's next 25 years.
blurb: "As always, history offers us a few lessons."
card: null
preview: null
date: '2024-08-24'
author: 'Kassandra'
wide: true
categories:
  - essay
  - history
published: true
---

<script>
	import Statues from '$lib/essay/Statues.svelte'
	import Comparison from '$lib/europe/Comparison.svelte'
	import Panels from '$lib/essay/Panels.svelte'
	import Prediction from '$lib/essay/Prediction.svelte'

	const rebellions = [
		{"src": "/blog/europe/panel-1.webp", "alt": "A painting of the Taiping Rebellion, beside a Taiping banner", "title": "☦️ Taiping Rebellion <i> (1850 - 1864) </i>", "href": "https://en.wikipedia.org/wiki/Taiping_Rebellion", "kind": "Utopian cult", "text": "<b>Hong Xiuquan <i>(洪秀全)</i></b>, proclaiming to be the brother of Jesus Christ, led his <b>God Worshipping Society <i>(拜上帝會)</i></b> into a violent revolution with the goal of establishing the <b>Taiping Heavenly Kingdom.</b>"},
		{"src": "/blog/europe/panel-2.webp", "alt": "A Qing scroll painting of the Nian war, beside the Nian character 捻", "title": "⚔️ Nian Rebellion <i> (1851 - 1868) </i>", "href": "https://en.wikipedia.org/wiki/Nian_Rebellion", "kind": "Populist / Left-wing uprising", "text": "With the slogan <b>\"kill the rich and aid the poor\"</b>, the Nian troops allied with the <b>Taiping Heavenly Kingdom</b> rebels in order to overthrow the Qing establishment."},
		{"src": "/blog/europe/panel-3.webp", "alt": "Boxer rebels in a period photograph, beside the Boxer emblem", "title": "🐉 Boxer Rebellion <i> (1899 - 1901) </i>", "href": "https://en.wikipedia.org/wiki/Nian_Rebellion", "kind": "Nationalist / Right-wing uprising", "text": "The <b>Society of Righteous and Harmonious Fists <i>(義和拳)</i></b> (\"Boxers\") violently attacked foreigners, believing that their Chinese martial arts made them invulnerable to Western bullets."}
	];

	const movements = [
		{"src": "/blog/europe/panel-4.webp", "alt": "A protester at the Mona Lisa, beside the Just Stop Oil logo", "title": "🌍 Environmentalism", "kind": "Utopian cult", "text": "<b>Just Stop Oil</b>, <b>Greta Thunberg</b>, and other environmentalists may well become the face of a new utopian, pseudo-religious movement."},
		{"src": "/blog/europe/panel-5.webp", "alt": "Burning cars at night during the Nahel riots", "title": "💵 Left-Wing Radicalism", "kind": "Populist / Left-wing uprising", "text": "With the slogan <b>\"tax the rich\"</b>, politicans such as <b>Jean-Luc Mélenchon</b> will continue to ally with the <b>Greens / Environmentalists</b> in order to redistribute wealth."},
		{"src": "/blog/europe/panel-6.webp", "alt": "A burning street beside the flag of England", "title": "🏰 Right-Wing Nationalism", "kind": "Nationalist / Right-wing uprising", "text": "The <b>English Defence League <i>(EDL)</i></b>, <b>Les Natifs <i>(\"The Natives\")</i></b>,and other far-right organizations will keep violently attacking foreigners & attempt to restore their white-majority nations."}
	];

	const revolutions = [
		{"src": "/blog/europe/panel-7.webp", "alt": "A portrait of Isaac Newton", "title": "🧪 Scientific Revolution <i> (17 <sup>th</sup> Century) </i>", "href": "https://en.wikipedia.org/wiki/Scientific_Revolution", "kind": "Fundamental science", "text": "Europe saw an explosion of scientific thought and discovery, led by thinkers such as <b>Galileo Galilei, René Descartes,</b> and <b>Isaac Newton.</b>", "sub": "<i>ex) </i> ‎ Atomic Theory, ‎ Laws of Physics, ‎ Elements"},
		{"src": "/blog/europe/panel-8.webp", "alt": "A painting of a salon of the Enlightenment", "title": "💡 The Enlightenment <i> (18 <sup>th</sup> Century) </i>", "href": "https://en.wikipedia.org/wiki/Age_of_Enlightenment", "kind": "Intellectual philosophy", "text": "As the Scientific Revolution unveiled the laws of nature, thinkers began to apply these laws to create <b>new ideological and moral frameworks.</b>", "sub": "<i>ex) </i> ‎ Democracy, ‎ Individual Rights, ‎ Social Contract"},
		{"src": "/blog/europe/panel-9.webp", "alt": "An engraving of a steam locomotive", "title": "🏭 Industrial Revolution <i> (19 <sup>th</sup> Century) </i>", "href": "https://en.wikipedia.org/wiki/Industrial_Revolution", "kind": "Real-world applications", "text": "Finally, they were able to use this new knowledge to gain an <b>overwhelming technological advantage</b> over rival nations.", "sub": "<i>ex) </i> ‎ Steam Engine, ‎ Automatic Weapons, ‎ Automotives"}
	];

	const renaissance = [
		{"src": "/blog/europe/panel-10.webp", "alt": "The OpenAI logo", "title": "🧠 AI Revolution", "kind": "Fundamental science", "text": "America & China saw an explosion of scientific thought and discovery, led by companies such as <b>OpenAI, Baidu,</b> and <b>Microsoft.</b>", "sub": "<i>ex) </i> ‎ ChatGPT, ‎ Language Models, ‎ Computer Vision"},
		{"src": "/blog/europe/panel-11.webp", "alt": "A girl touching the hand of a service robot", "title": "🙍‍♂️ Human-AI Ethics", "kind": "Intellectual philosophy", "text": "As the AI Revolution unveils new levels of intelligence, thinkers will begin applying these laws to create <b>new ideological and moral frameworks.</b>", "sub": "<i>ex) </i> ‎ AI Robotics, ‎ Automatic Weapons, ‎ Automotives"},
		{"src": "/blog/europe/panel-12.webp", "alt": "A humanoid robot", "title": "🤖 Robotics Revolution", "kind": "Real-world applications", "text": "Finally, they will use this new knowledge to gain an <b>overwhelming technological advantage</b> over rival nations.", "sub": "<i>ex) </i> ‎ Military Drones, ‎ AI Swarms, ‎ Humanoid Robots"}
	];
</script>

<Statues
	left={{ src: '/blog/europe/terracotta.webp', alt: 'A terracotta warrior', width: 560, height: 672 }}
	mark={{ src: '/blog/europe/qing-calligraphy.svg', alt: '清, the character for Qing', width: 200, height: 200 }}
	right={{ src: '/blog/europe/voltaire.webp', alt: 'A bust of Voltaire', width: 780, height: 669 }}
	caption="유럽의 몰락, 청나라의 선례"
/>

## Introduction

I am writing this in **August 2024** — right after the UK’s recent wave of far-right, anti-immigrant riots. Such events will only start to become more common in the future, as European populations continue to be riled up against their nations’ liberal immigration policies over the past 30 years.

Many news outlets have already voiced their opinions, with Elon Musk warning of a “civil war” while others dramatically proclaimed the “death of Europe.” Even most ordinary people are aware of this at this point.

As for myself – I want to take a step back, and offer an Eastern perspective to this entire saga. Watching the UK news, I could not help but compare recent European events with the slow decline (and eventual collapse) of the [🐲 Qing Dynasty *(1644 - 1911)*](https://en.wikipedia.org/wiki/Qing_dynasty) — the end of the Chinese imperial system.

More specifically, these riot scenes reminded me of the [🐉 Boxer Rebellion *(1899 - 1901)*](https://en.wikipedia.org/wiki/Boxer_Rebellion), a violent anti-foreign and populist uprising. I actually don't think this is a Boxer-level movement yet, just to be clear, but there's certainly the possibility that it will eventually lead to something larger.

I’m going to break down the similarities in the following categories, and end up with a list of **predictions** based on these common patterns.

1. 🧠 Ideology
2. 📈 Prosperity
3. 😤 Arrogance
4. 📕 Policy
5. 📉 Stagnation
6. 🚬 Addiction
7. 🙏 Reform
8. ⚔️ Backlash
9. 🪦 Collapse

*FYI: For the sake of simplicity, I'll be using the term "European Union (EU)" to describe post-WWII Europe in general, starting from around 1950.*

*I am aware that the EU officially began with the Maastrict Threaty in 1992, but European integration had already been underway since the creation of the European Coal and Steel Community (ECSC) in 1952.*

## Comparison

<Comparison />

## The Decline, in 2 Charts

To make this easier to digest, let's put these developments on a chart.

The slow decline and collapse of the Qing Dynasty, as with any other empire, took place in 3 primary stages. For the Qing specifically, most scholars agree that these stages mostly took place in the final **150 years.** For the EU, I predict that it will take roughly **100 years** in total.

1. 👑 Golden Age
2. 📉 Decline
3. 🪦 Collapse

Obviously, these are not exact numerical charts — it's difficult to put a real number on the prosperity of a nation. However, I believe they accurately represent the slow 3-stage transition from golden age to collapse.

### 🐲 Qing China *(1750 - 1900)*

> "The old institutions have become nothing but shackles. The Qing government clings to these shackles, unable to move forward, dragging the whole nation down with it."
>
> — *Liang Qichao*

![A curve of Qing China from 1750 to 1900: level through the Canton System (1757) and the Macartney Embassy (1793), then falling through the Opium War (1839), the Taiping and Nian rebellions (1850, 1851) and the Boxer Rebellion (1899)](/blog/europe/chart-1.webp)

### 🇪🇺 European Union *(1950 - 2050\*)*

> "Europe is sleepwalking toward oblivion. Without a renewed commitment to unity and democracy, the continent faces the specter of political and economic irrelevance."
>
> — *Jürgen Habermas*

![A curve of the European Union from 1950 to 2050: level through the ECSC (1952), May 68, the Schengen Agreement (1985) and the Maastricht Treaty (1992), then falling through the Migrant Crisis (2015), Brexit (2016) and the Far-Right Riots (2024), with the years after marked TBD](/blog/europe/chart-2.webp)

If my predictions are correct, this means that we are looking at the final 2-3 decades of a recognizable Europe. The EU itself may still exist by then, but it would be so deeply changed and bruised that it will no longer command the type of authority that it does today.

In other words, this may be the start of a few "decades of humiliation" for the European continent as a whole — although it won't be nearly as bad as China was, since Europe will continue to be vibrant in terms of culture and history.

## My Predictions

Of course, one of the benefits of historical literacy is that it allows us to see *parallels* to our present-day lives.

So with all of that being said, I would like to make **<u>3 predictions</u>** about the future of Europe over the next 25 years. Some of these events are already starting to materialize, but I've taken the liberty to weave them together into a grand narrative for us to follow.

### 1) *Foreign Intervention in Europe*

![Soldiers of the Eight-Nation Alliance in period prints and photographs, and their troops in the Forbidden City](/blog/europe/gallery-1.webp)

> "The fall of the Chinese capital to the combined forces of Europe and America marks the end of an era in China. The days of Chinese impunity in the face of Western power are over."
>
> — *The New York Times, August 1900*

When the Boxer Rebellion arose, the [🇬🇧🇫🇷🇷🇺🇯🇵 Eight-Nation Alliance](https://en.wikipedia.org/wiki/Eight-Nation_Alliance) *(British, French, Japanese, etc.)* sent its armies into China to protect its own citizens & reassert their authority. This was the moment when China really reached its lowest point, with Western & Japanese troops marching into the capital of Beijing.

<Prediction><b>🔮 I predict</b> that with the rise of the far-right in Europe, 🇮🇳🇵🇰🇸🇦🇨🇳 foreign governments <i>(Indian, Pakistani, Arab, Chinese, etc.)</i> will try to protect its own citizens by supporting immigrant activist organizations.</Prediction>

Let's emphasize how significant this would be. This means that foreign states would be able to establish semi-colonial stakes in **Europe** — in the former capitals of colonial empires. This is a massive paradigm shift in terms of how we think about the West's place in the world.

### 2) *Cults and Religious Turmoil*

When China was declining, many strange cults tried to restore China to its glory days.

Hungry, impoverished peasants were drawn to many strange ideologies, and the Qing court's pathetic incompetence left a vacuum that was filled by radical social & political movements.

These upheavals largely fell into 3 categories:

1. 🙏 Utopian cults
2. 💵 Left-wing uprisings
3. ⚔️ Right-wing uprisings

<Panels items={rebellions} />

As Europe declines, we're going to see similar radical movements, albeit in a uniquely European cultural context.

We're already starting to see glimpses of this throughout the continent — personally, I would keep an eye out for countries like 🇮🇹 Italy and 🇦🇹 Austria for this kind of right-wing violence. These are nations with large immigrant populations (20%+), but with a strong ethno-nationalist culture and history. It may explode all at once.

Meanwhile, countries like 🇩🇪 Germany or 🇬🇧 Britain are usually stronger footholds for left-wing radicalism, since they tend to have large wealthy elite classes and generally place a heavy cultural taboo against ethnic nationalism.

<Prediction><b>🔮 I predict</b> that we’re going to see the rise of strange ideologies & movements in Europe, as various groups all claim to be able to restore Europe to its glory days.</Prediction>

<Panels items={movements} />

It won't be a fun time, but it'll definitely be an interesting one to watch.

### 3) *East Asian / American Robot Race*

![Humanoid robots from China, Korea and America, each with its country's flag](/blog/europe/gallery-2.webp)

When China was declining, the Europeans & Americans enjoyed an unprecedented **300-year golden age** of invention and discovery.

There were definitely major crises during this era — including the **French Revolution**, the **Napoleonic Wars,** and the **American Civil War** — but it was clear that Europe was massively pulling away from all other civilizations on Earth. Such crises ended up being **"growing pains"** that actually helped to elevate Europe's status in the world in the long-term.

These revolutions can be summarized in 3 categories:

1. 🧬 Fundamental science
2. 🧠 Intellectual philosophy
3. ⚙️ Real-world applications

<Panels items={revolutions} />

We're seeing similar developments now, mostly with the rise of advanced Artificial Intelligence systems.

🇺🇸 America and 🇨🇳 China will obviously be the major players in this race, but I don't think we should discount the potential roles of countries like 🇰🇷 South Korea, 🇹🇼 Taiwan, or 🇸🇬 Singapore either. All of these nations are facing demographic crises and low birthrates, which may force innovation on the robotics / AI side in order to replenish the shrinking labor force.

<Prediction><b>🔮 I predict</b> that the East Asians / Americans will lead a new renaissance of technological invention & discovery, primarily led by the US-China competition.</Prediction>

<Panels items={renaissance} />

## Final Words

The great decline of Europe will be one of the greatest events of the 21st century, just like the decline of China was in the 19th century.

As we all know, the collapse of the Qing Dynasty eventually led to the [🏯 Century of Humiliation *(1840 - 1950)*](https://en.wikipedia.org/wiki/Century_of_humiliation) — a roughly 110-year period in which China was relegated to an impoverished backwater. This period still haunts the Chinese mind, as evidenced by the countless films and series made about the exploitation of China by Western powers.

This period has also fascinated the Western mind, inspiring classics such as [🎬 55 Days at Peking *(1963)*](https://en.wikipedia.org/wiki/55_Days_at_Peking) and [🎬 The Last Emperor *(1987)*](https://en.wikipedia.org/wiki/The_Last_Emperor). Although clearly viewed from a Western lens, these films capture just how powerless China really was during the turn of the last century.

Europe will remain relatively prosperous and free, but its upcoming "Century of Humiliation" may still be quite a sight to behold for the average young European today. The US-China rivalry will continue to dominate the news, with the formerly powerful Europe being relegated to a secondary player in the global landscape. One caveat is, this "Century" probably will not last an actual century — only a few decades, at most. The modern world simply moves faster than it did in the 1800's.

However, this may also give us a glimpse into the future.

China did not stay weak forever. After decades of political turmoil, the modern-day <a href="">🇨🇳 People's Republic of China</a> arose and eventually lifted China back up into superpower status. The PRC represents a **resurgent, angry China** determined to take revenge on the West for its humiliation, scarred by memories of the past.

Could Europe eventually follow a similar path?

Now that's a scary thought: a **resurgent, angry Europe** determined to take revenge.

Let's hope we don't live to see that far.
