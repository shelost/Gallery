---
type: blog
topic: world
title: Xi Jinping, the Chinese Bismarck
description: Xi Jinping and Otto von Bismarck, side by side, from ambition to expansion, with three predictions for China.
blurb: "Iron, Blood, and Nationalism"
card: null
preview: null
date: '2024-10-03'
author: 'Heewon Ahn'
wide: true
categories:
  - essay
  - history
published: true
---

<script>
	import Statues from '$lib/essay/Statues.svelte'
	import Portrait from '$lib/essay/Portrait.svelte'
	import Comparison from '$lib/xi/Comparison.svelte'
	import Panels from '$lib/essay/Panels.svelte'
	import Prediction from '$lib/essay/Prediction.svelte'

	const germanEmpire = [
		{"src": "/blog/xi/panel-1.webp", "alt": "The flag of the German Empire", "title": "🌍 German Colonial Empire <i> (1884 - 1920) </i>", "href": "https://en.wikipedia.org/wiki/German_colonial_empire", "kind": "Political expansion", "text": "<p>Starting with the <a href='https://en.wikipedia.org/wiki/Berlin_Conference' target='_blank' rel='noopener'>🌍 Berlin Conference <i>(1884)</i></a>, Germany began to establish formal colonial outposts overseas.</p><p>The German Colonial Empire eventually grew to include territories such as modern-day <a href='https://en.wikipedia.org/wiki/Qingdao' target='_blank' rel='noopener'>🇨🇳 Qingdao</a>, <a href='https://en.wikipedia.org/wiki/Kiautschou_Bay_Leased_Territory' target='_blank' rel='noopener'>🇨🇳 Jiaozhou</a>, <a href='https://en.wikipedia.org/wiki/German_South_West_Africa' target='_blank' rel='noopener'>🇳🇦 Namibia</a>, and <a href='https://en.wikipedia.org/wiki/German_East_Africa' target='_blank' rel='noopener'>🇹🇿 Tanzania</a>.</p>"},
		{"src": "/blog/xi/panel-2.webp", "alt": "The coat of arms of German East Africa", "title": "🏦 Colonial Companies", "kind": "Economic expansion", "text": "<p>Private colonial corporations such as the <a href='https://en.wikipedia.org/wiki/German_East_Africa_Company' target='_blank' rel='noopener'>🏦 German East Africa Company</a>, the <a href='https://en.wikipedia.org/wiki/German_New_Guinea_Company' target='_blank' rel='noopener'>🏦 German New Guinea Company</a>, and the <a href='https://en.wikipedia.org/wiki/Jaluit_Company' target='_blank' rel='noopener'>🏦 Jaluit Company</a> were established in order to manage the new colonial holdings & keep them reliant on Germany.</p>"},
		{"src": "/blog/xi/panel-3.webp", "alt": "A Protestant missionary holding a Bible", "title": "✝️ Christian Missionaries", "kind": "Cultural expansion", "text": "<p>Protestant missionary societies such as the <a href='https://en.wikipedia.org/wiki/Berlin_Missionary_Society' target='_blank' rel='noopener'>✝️ Berlin Missionary Society</a>, the <a href='https://en.wikipedia.org/wiki/Rhenish_Missionary_Society' target='_blank' rel='noopener'>✝️ Rhenish Missionary Society</a>, and the <a href='https://en.wikipedia.org/wiki/North_German_Missionary_Society' target='_blank' rel='noopener'>✝️ North German Missionary Society</a> spread European Christian ideals all over Africa and Asia.</p>"}
	];

	const chineseExpansion = [
		{"src": "/blog/xi/panel-4.webp", "alt": "A map of China with the words One Belt One Road", "title": "🌍 Belt and Road Initiative", "href": "https://en.wikipedia.org/wiki/Belt_and_Road_Initiative", "kind": "Political expansion", "text": "<p>Countries that sign up to the BRI will inextricably link themselves to Chinese credit and policies, allowing China to secure <b>new markets</b> for its finished goods.</p><p>The host countries won't be able to enact high tariffs in response, since they're too dependent on China for new loans and bailouts.</p>"},
		{"src": "/blog/xi/panel-5.webp", "alt": "The Huawei logo", "title": "🏦 Go Out policy", "href": "https://en.wikipedia.org/wiki/Go_Out_policy", "kind": "Economic expansion", "text": "<p>As competition heats up in the Chinese market, many private corporations will be \"pushed\" to international markets in order to survive.</p><p>We're already seeing the early phases of this, as companies such as <a href='https://en.wikipedia.org/wiki/BYD_Company' target='_blank' rel='noopener'>🏦 BYD</a>, <a href='https://en.wikipedia.org/wiki/LONGi_Green_Energy_Technology' target='_blank' rel='noopener'>🏦 LONGi</a>, and <a href='https://en.wikipedia.org/wiki/Huawei' target='_blank' rel='noopener'>🏦 Huawei</a> are already expanding around the world.</p>"},
		{"src": "/blog/xi/panel-6.webp", "alt": "The Confucius Institute emblem", "title": "🏯 Chinese Wave?", "kind": "Cultural expansion", "text": "<p>Similar to the <a href='https://en.wikipedia.org/wiki/Korean_Wave' target='_blank' rel='noopener'>🇰🇷 Korean Wave</a> and <a href='https://en.wikipedia.org/wiki/Japanophilia' target='_blank' rel='noopener'>🇯🇵 Japanophilia</a>, it's reasonable to expect a similar spread of Chinese popular culture as its economic status grows as well.</p><p>However, this may be mostly limited to non-Western audiences due to the political tensions between China and the West.</p>"}
	];

	const germanInvention = [
		{"src": "/blog/xi/panel-7.webp", "alt": "A portrait engraving of Friedrich Bayer beside the Bayer logo", "title": "🧪 Chemistry", "kind": "Science", "text": "<p><a href='https://en.wikipedia.org/wiki/Fritz_Haber' target='_blank' rel='noopener'>👨🏻 Fritz Haber <i>(1868 - 1934)</i></a> and his invention of the <a href='https://en.wikipedia.org/wiki/Haber_process' target='_blank' rel='noopener'>🧪 Haber-Bosch Process <i>(1909)</i></a> pioneered modern fertilizers.</p><p><a href='https://en.wikipedia.org/wiki/Friedrich_Bayer' target='_blank' rel='noopener'>👨🏻 Friedrich Bayer <i>(1825 - 1880)</i></a>'s company went on to invent <a href='https://en.wikipedia.org/wiki/Aspirin' target='_blank' rel='noopener'>🧪 Aspirin <i>(1899)</i></a>.</p><div class='br'></div><p>German companies such as <a href='https://en.wikipedia.org/wiki/BASF' target='_blank' rel='noopener'>🏦 BASF</a> and <a href='https://en.wikipedia.org/wiki/Bayer' target='_blank' rel='noopener'>🏦 Bayer</a> still dominate the chemical / biomedical industries, making Germany a world leader in synthetic chemistry.</p>"},
		{"src": "/blog/xi/panel-8.webp", "alt": "A portrait of Werner von Siemens beside the Siemens logo", "title": "💡 Electrical Engineering", "kind": "Engineering", "text": "<p><a href='https://en.wikipedia.org/wiki/Werner_von_Siemens' target='_blank' rel='noopener'>👨🏻 Werner von Siemens <i>(1816 - 1892)</i></a> was an early electrical engineer, generating important new inventions such as the <a href='https://en.wikipedia.org/wiki/Trolleybus' target='_blank' rel='noopener'>⚡️ trolley bus <i>(1882)</i></a>, <a href='https://en.wikipedia.org/wiki/Electric_locomotive' target='_blank' rel='noopener'>⚡️ electric locomotive <i>(1879)</i></a>, and <a href='https://en.wikipedia.org/wiki/Elevator#Industrial_era' target='_blank' rel='noopener'>⚡️ electric elevator <i>(1880)</i></a>.</p><div class='br'></div><p>His company, <a href='https://en.wikipedia.org/wiki/Siemens' target='_blank' rel='noopener'>🏦 Siemens AG</a>, remains one of the world's leading industrial automation & transport companies.</p>"},
		{"src": "/blog/xi/panel-9.webp", "alt": "A portrait of Karl Benz beside the Mercedes-Benz star", "title": "🚗 Automobiles", "kind": "Manufacturing", "text": "<p><a href='https://en.wikipedia.org/wiki/Carl_Benz' target='_blank' rel='noopener'>👨🏻 Karl Benz <i>(1844 - 1929)</i></a> and his invention of the <a href='https://en.wikipedia.org/wiki/Benz_Patent-Motorwagen' target='_blank' rel='noopener'>🚗 gasoline car <i>(1885)</i></a> kickstarted the German auto industry.</p><p><a href='https://en.wikipedia.org/wiki/Gottlieb_Daimler' target='_blank' rel='noopener'>👨🏻 Gottlieb Daimler <i>(1834 - 1900)</i></a> invented the world's first <a href='https://en.wikipedia.org/wiki/Daimler_Reitwagen' target='_blank' rel='noopener'>🛵 motorcycle <i>(1885)</i></a>.</p><div class='br'></div><p>Their companies would eventually merge to form the <a href='https://en.wikipedia.org/wiki/Mercedes-Benz_Group' target='_blank' rel='noopener'>🏦 Mercedes-Benz Group</a>, which still remains one of the world's largest car manufacturers.</p>"}
	];

	const chineseInvention = [
		{"src": "/blog/xi/panel-10.webp", "alt": "A man beside the Baidu logo", "title": "🧠 Generative AI", "kind": "Science", "text": "<p><a href='https://en.wikipedia.org/wiki/Robin_Li' target='_blank' rel='noopener'>👨🏻 Robin Li <i>(1968 - )</i></a>, the founder of <a href='https://en.wikipedia.org/wiki/Baidu' target='_blank' rel='noopener'>🏦 Baidu </a>, has been at the forefront of pioneering China's native AI industry.</p><p><a href='https://en.wikipedia.org/wiki/Kai-Fu_Lee' target='_blank' rel='noopener'>👨🏻 Kai-Fu Lee <i>(1961 - )</i></a>, in his book <a href='https://en.wikipedia.org/wiki/AI_Superpowers' target='_blank' rel='noopener'>📕 AI Superpowers <i>(2018)</i></a>, outlined his belief that China's data advantage will ultimately help it win the AI competition with the US.</p><div class='br'></div><p>Big tech companies such as <a href='https://en.wikipedia.org/wiki/Baidu' target='_blank' rel='noopener'>🏦 Baidu</a>, <a href='https://en.wikipedia.org/wiki/Huawei' target='_blank' rel='noopener'>🏦 Huawei</a>, and <a href='https://en.wikipedia.org/wiki/Tencent' target='_blank' rel='noopener'>🏦 Tencent</a> will undoubtedly continue to make big advances in AI technology.</p>"},
		{"src": "/blog/xi/panel-11.webp", "alt": "A man in a cap beside the DJI logo", "title": "🙍‍♂️ Drones", "kind": "Engineering", "text": "<p><a href='https://en.wikipedia.org/wiki/Frank_Wang' target='_blank' rel='noopener'>👨🏻 Frank Wang <i>(1980 - )</i></a> is a Chinese aerospace engineer, whose team has produced cutting-edge drones such as the <a href='https://en.wikipedia.org/wiki/DJI_Phantom' target='_blank' rel='noopener'>🛸 Phantom <i>(2013)</i></a>, <a href='https://en.wikipedia.org/wiki/DJI_Mavic' target='_blank' rel='noopener'>🛸 Mavic <i>(2016)</i></a>, and the <a href='https://en.wikipedia.org/wiki/DJI#Spark' target='_blank' rel='noopener'>🛸 Spark <i>(2017)</i></a>.</p><p>His company <a href='https://en.wikipedia.org/wiki/DJI' target='_blank' rel='noopener'>🏦 DJI</a> is the world's largest manufacturer of commercial drones.</p>"},
		{"src": "/blog/xi/panel-12.webp", "alt": "A man speaking, beside the Unitree logo", "title": "🤖 Humanoid Robots", "kind": "Manufacturing", "text": "<p>This is still a new industry, but China is the most serious country when it comes to manufacturing humanoid robots.</p><p>Companies such as <a href='https://en.wikipedia.org/wiki/Unitree_Robotics' target='_blank' rel='noopener'>🏦 Unitree </a>, <a href='https://en.wikipedia.org/wiki/UBtech_Robotics' target='_blank' rel='noopener'>🏦 UBTech </a>, and <a href='https://en.wikipedia.org/wiki/Siasun_Robotics' target='_blank' rel='noopener'>🏦 Siasun </a> are already starting to produce new robot models at a rapid scale, and I think it's reasonable to expect a massive explosion in 2025.</p>"}
	];
</script>

<Statues
	left={{ src: '/blog/xi/xi.webp', alt: 'Xi Jinping', width: 720, height: 617 }}
	mark={{ src: '/blog/xi/xi.svg', alt: 'Calligraphy of Xi Jinping’s name', width: 277, height: 200 }}
	right={{ src: '/blog/xi/bismarck.webp', alt: 'Otto von Bismarck', width: 720, height: 617 }}
	caption="시진핑, 중화(中華)의 비스마르크"
/>

## Introduction

*<b>Note:</b> This is Part I of my Future of East Asia series. You can read Part II (Korea) and Part III (Japan) here.*

I am writing this in **September 2024**, as the US-China competition is really starting to heat up into dangerous waters. The [🇺🇸 2024 US Election](https://en.wikipedia.org/wiki/2024_United_States_presidential_election) is coming up in a few weeks now, and Chinese President [🇨🇳 Xi Jinping](https://en.wikipedia.org/wiki/Xi_Jinping) is well into his unprecedented third term in office. It seems like the upcoming 4 years *(2025 - 2029)* are going to be the decisive period to determine who will claim global hegemony in the decades to come.

Xi is often compared to historical Chinese leaders such as [🇨🇳 Mao Zedong](https://en.wikipedia.org/wiki/Mao_Zedong), [🇨🇳 Deng Xiaoping](https://en.wikipedia.org/wiki/Deng_Xiaoping), or even ironically with the [🐲 Qianlong Emperor](https://en.wikipedia.org/wiki/Qianlong_Emperor) for his nationalistic dictatorship. While such comparisons certainly make sense in one respect or another, none of them quite had all the ingredients that describe the Xi administration.

<Portrait src="/blog/xi/mao.webp" alt="Mao Zedong" width={480} height={650}><b>Mao</b> had a similar nationalistic vision, but his hardline Communist version of China was a weak and poor country that could never play a major role on the world stage.</Portrait>

<Portrait src="/blog/xi/deng.webp" alt="Deng Xiaoping" width={440} height={619}><b>Deng</b> led China to prosperity, but his motto was <i>韬光养晦 (tāo guāng yǎng huì) </i> — "hide your strength and bide your time" — a timid and pacifist policy that Xi would never dream of returning to.</Portrait>

<Portrait src="/blog/xi/qianlong.webp" alt="The Qianlong Emperor on his throne" width={480} height={648}><b>Even the emperors of old </b> never had such global ambitions, content as they were with leading an isolated and (in their minds) eternally superior Chinese civilization.</Portrait>

They simply did not have the will to lead the Chinese nation on a grand mission, despite the fact that they did actually have the capacity to do so (see: the [👑 Ming treasure voyages](https://en.wikipedia.org/wiki/Ming_treasure_voyages)).

No, to best understand Xi Jinping's China in 2024, we need to look to another country and period altogether. One in which the forces of militant nationalism, rapid economic growth, and a hunger for expansion all coalesced under a powerful leader.

I believe that the best forerunner to Xi is in fact <a href="https://en.wikipedia.org/wiki/Otto_von_Bismarck">🇩🇪 Otto von Bismarck <i>(r. 1862 - 1890)</i></a>, the Iron Chancellor of Germany (formerly Prussia).

Let's take a look at these two men, under a few categories:

1. 🏆 Ambition
2. 🧠 Ideology
3. 📈 Development
4. ⚔️ Unification
5. 👑 Nationalism
6. 💵 Crisis
7. 📕 Reform
8. 🎯 Expansion

In the meantime, here's a **timeline** to keep track of events:

![A timeline of Bismarck's Prussia from 1855 to 1890 above Xi's China from 2005 to 2045, lined up stage for stage: Blood & Iron Speech (1862) with Belt & Road Speech (2013), the Austro-Prussian and Franco-Prussian wars with Uyghur internment (2017) and the Hong Kong National Security Law (2020), the Panic of 1873 with the Chinese Economic Crisis (2024), marked We are here, then State Socialism, the Triple Alliance and the Berlin Conference ahead](/blog/xi/timeline-2.webp)

## Comparison

<Comparison />

## Timeline

That was a lot of information to digest — to make things easier, let's bring back that **timeline** we saw at the beginning of the article.

One thing to notice is just how **precisely** the years line up with each other, to the point in which I feel confident in making very specific predictions about what's to come.

![The same timeline: Bismarck's Prussia from 1855 to 1890 above Xi's China from 2005 to 2045, with 2024 marked We are here](/blog/xi/timeline-2.webp)

## My Predictions

Of course, one of the benefits of historical literacy is that it allows us to see *parallels* to our present-day lives.

So with all of that being said, I would like to make **<u>3 predictions</u>** about the future of Europe over the next 25 years. Some of these events are already starting to materialize, but I've taken the liberty to weave them together into a grand narrative for us to follow.

### 1) *💴 ‎ XiJinpingCare<sup>TM</sup>*

![Xi Jinping waving on a red stage](/blog/xi/gallery-1.webp)

When the Panic of 1873 hit Germany, the [🌹 Social Democratic Party](https://en.wikipedia.org/wiki/Social_Democratic_Party_of_Germany) was formed to push for workers' rights and compensation.

Bismarck initially suppressed the SPD with the [🇩🇪 Anti-Socialist Laws](https://en.wikipedia.org/wiki/Anti-Socialist_Laws) — only to eventually realize that the German people's frustration could not be contained, and shifted to actually introduce [🇩🇪 State Socialism](https://en.wikipedia.org/wiki/State_Socialism_(Germany)) policies in order to protect his authority.

<Prediction><b>🔮 I predict</b> that the Chinese Communist Party (CCP) will introduce a series of welfare reforms & social safety nets in order to stabilize society.</Prediction>

Xi Jinping has previously denounced what he calls "welfarism" which breeds laziness among the people. While an ironic statement to say the least, coming from the leader of a supposed "Communist" party, this matches Bismarck's initial reluctance to introduce serious reforms.

However, as the Chinese people's frustrations begin to mount, some kind of state-sponsored relief would greatly aid the CCP's grip on authority.

### 2) *🇨🇳 ‎ Chinese Expansionism*

![Xi Jinping speaking at a lectern before Chinese flags](/blog/xi/gallery-2.webp)

When the Panic of 1873 hit Germany, Bismarck finally decided that Germany had to expand outwards in search of new markets & political influence.

The German people were filled with nationalistic fervor, and the new government was hungry to flex its newfound strength overseas. Although existing European powers had already taken most of the "easy" targets, Germany still managed to form the third-largest empire during that time (after Britain and France).

German expansion followed a common 3-pronged strategy:

1. 🌍 Political expansion
2. 🏦 Economic expansion
3. 💃 Cultural expansion

<Panels items={germanEmpire} />

As China rises, we're going to see the CCP pushing for more overseas activity.

We're already starting to see glimpses of this, with the recent China-Africa summit highlighting just how much economic & political influence China has over virtually the entire African continent.

Underdeveloped nations such as those in 👩🏾 Sub-Saharan Africa or 👩🏽 South Asia will be where China exercises the most overt power, while middle-power regions such as 👩🏽 Latin America or the 👩🏻 Middle East / North Africa area will also see more Chinese influence albeit on a lesser scale.

<Prediction><b>🔮 I predict</b> that we're going to see a sudden & rapid rise of Chinese influence globally in the political, economic, and cultural spheres.</Prediction>

<Panels items={chineseExpansion} />

Let's see what the future holds.

### 3) *🤖 ‎ Chinese Technological Renaissance*

![A computer chip marked with the Chinese flag](/blog/xi/gallery-3.webp)

Immediately after unification, Germany began an incredible **50-year run** of producing the world's best scientists, engineers, and inventors.

Although the "German-dominated world" that doomsayers prophesied ultimately did not come true in the end, the period following [🇩🇪 unification *(1871)*](https://en.wikipedia.org/wiki/Unification_of_Germany) to the outbreak of [💣 World War I *(1914)*](https://en.wikipedia.org/wiki/World_War_I) firmly cemented Germany's place as a major player in Europe in a way that it had simply not been before.

Many of these new industries still form the foundation of Germany's economy, and are why **"Made in Germany"** has such a premium and high-quality connotation as it does around the world.

1. 🧬 Science
2. 🧠 Engineering
3. ⚙️ Manufacturing

<Panels items={germanInvention} />

We're seeing similar developments now, mostly with the rise of advanced Artificial Intelligence systems.

🇺🇸 America and 🇨🇳 China will obviously be the major players in this race, but I don't think we should discount the potential roles of countries like 🇰🇷 South Korea, 🇹🇼 Taiwan, or 🇸🇬 Singapore either. All of these nations are facing demographic crises and low birthrates, which may force innovation on the robotics / AI side in order to replenish the shrinking labor force.

<Prediction><b>🔮 I predict</b> that the East Asians / Americans will lead a new renaissance of technological invention & discovery, primarily led by the US-China competition.</Prediction>

<Panels items={chineseInvention} />

## Final Words

China is still the future for now, even though it's facing big problems at the moment.

As we all know, Germany never quite achieved its 20<sup>th</sup>-century dream of displacing Anglo-American hegemony to become the world's dominant power. The grand world-conquering visions of [🤴🏻 Wilhelm II *(r. 1888 - 1918)*](https://en.wikipedia.org/wiki/Wilhelm_II) and [👨🏻 Adolf Hitler *(r. 1933 - 1945)*](https://en.wikipedia.org/wiki/Adolf_Hitler) both ultimately failed, leaving Germany relegated to being a continental land nation, rather than a world superpower.

However, Bismarck's greatest achievement — the [unification](https://en.wikipedia.org/wiki/Unification_of_Germany) and [industrialization](https://en.wikipedia.org/wiki/Industrialization_in_Germany) of the modern German state — still goes down in history as one of the most significant events of the 19<sup>th</sup> century.

Germany is still the most powerful nation in the EU, the *de facto* leader of the European continent, and the 3<sup>rd</sup> or 4<sup>th</sup> largest economy in the world. Bismarck's dream of a powerful Germany continues to live on, even though not quite in the form that he may have imagined.

**As of late 2024**, all signs indicate that Chairman Xi's China will follow a similar path.

China will likely never *completely* replace the United States in terms of global influence, nor is it obvious that this is what the CCP leadership even truly wants. America's overwhelming geographical advantage aside, I am not sure if any **"Old World"** power will be able to overtake the US anytime in the next few decades.

However, Xi's greatest achievement — the [unification](https://en.wikipedia.org/wiki/One_China) and [industrialization](https://en.wikipedia.org/wiki/Chinese_economic_reform) of the modern Chinese state — is bound to go down as perhaps the most significant event of the 21<sup>st</sup> century.

But that opens up another horrifying possibility — now that the stage is set, will we see a [World War I](https://en.wikipedia.org/wiki/World_War_I)-level catastrophic event in East Asia?

Once again, let's pray we don't live to see that far.
