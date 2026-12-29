---
series: History
type: blog
topic: history
title: The Second Persia
description: The People's Republic is a Sasanian empire, and the Qing were its Achaemenids.
blurb: "Two old empires rebuilt on their own ruins, both measuring themselves against a lost map, and both angry at an invader they never got to punish. Persia did it in 224. China did it in 1949."
card: null
preview: null
date: '2026-12-26'
author: 'Heewon Ahn'
ai: true
theme: dark
wide: true
categories:
  - essay
  - history
  - politics
published: false
---

<script>
  import Timeline from '$lib/atlas/Timeline.svelte'
  import Excerpt from '$lib/atlas/Excerpt.svelte'
  import Pair from '$lib/atlas/Pair.svelte'
  import { iran, iranLost } from '$lib/atlas/iran/index.js'
  import { china, chinaLost } from '$lib/atlas/china/index.js'

  const stages = [
    {
      name: 'The height',
      left: { year: -500, text: 'Darius I rules from Thrace to the Indus, and from the Aral Sea to Upper Egypt.' },
      right: { year: 1820, text: 'The Qing at their largest, from Lake Balkhash to the Sea of Japan.' }
    },
    {
      name: 'The invader',
      left: { year: -330, text: 'Alexander wins at Gaugamela, and Persepolis burns the next year.' },
      right: { year: 1860, text: 'British and French troops burn the Summer Palace. Russia takes the coast east of the Ussuri.' }
    },
    {
      name: 'Foreign rule',
      left: { year: -280, text: 'Macedonian kings rule Persia from Babylon and Antioch. Persis keeps local kings of its own.' },
      right: { year: 1942, text: 'Japan holds Manchuria, the coast and the great river valleys.' }
    },
    {
      name: 'In between',
      left: { year: 50, text: 'The Parthians, Iranians from the northeast, rule for about 470 years. The Sasanians would remember them as half that.' },
      right: { year: 1930, text: 'The Republic of China: warlords, a government in Nanjing, and Mongolia gone.' }
    },
    {
      name: 'The revival',
      left: { year: 226, text: 'Ardashir of Persis kills the last Parthian king and takes Ctesiphon.' },
      right: { year: 1951, text: 'The People’s Republic, two years old, takes Tibet.' }
    },
    {
      name: 'The new enemy',
      left: { year: 260, text: 'Shapur I captures the Roman emperor Valerian at Edessa.' },
      right: { year: 1953, text: 'Chinese and American armies fight each other to a standstill in Korea.' }
    },
    {
      name: 'Lost lands, retaken',
      left: { year: 620, text: 'Khosrow II holds Egypt, Syria and Jerusalem for the first time since Darius III.' },
      right: { year: 2026, text: 'Tibet, Xinjiang, Hong Kong and Macau are back. Mongolia, Outer Manchuria and Taiwan are not.' }
    }
  ]
</script>

In [the Kaliphate](/caliphate) I cast China as Persia, and I gave the reason in one line: "So the Achaemenids line up with the Qing, and the Sasanians line up with the People's Republic." That line was there so the joke could work. I've since come to think it's the most serious thing in that piece, so this essay is about that line.

The [Roman-Persian essay](/persia) was about the rivalry: two empires, each sure of its own way of life, trading hits for seven centuries until "they simply cannot defeat each other." This one is about the Persian side of it, and why it looks so much like China's.

Two older posts gave me the Chinese half. In [Is Europe Falling Like the Qing Dynasty?](/europe) I described the Qing at their height, "commanding an empire of tributary states," and the Boxer year as "the moment when China really reached its lowest point." In [Xi Jinping, the Chinese Bismarck](/xi) I said where Xi was heading from there: "One by one, Xi began to subjugate minorities and neighboring countries in his quest for the complete unification of China." Those posts set out the height, the fall and the push to get it back. Persia went through all three, eighteen centuries earlier, and we know how its story ended.

Here's my thesis, in three parts.

1. **Both are revivals.** The Sasanians rebuilt a Persian empire about five and a half centuries after Alexander destroyed the first one. The People's Republic rebuilt the Qing empire about a century after the Opium Wars began taking it apart. Both measure themselves against the old empire's largest map.
2. **Both run on resentment of an invader.** For Persia that was Alexander and the Macedonians. For China it was Britain, the opium trade, and above all Imperial Japan.
3. **Both moved that resentment onto the next great power of the West.** Persia's grudge ended up pointed at Rome, and China's at America, even though neither Rome nor America did most of the damage.

I'll keep two kinds of statement apart all the way through. **On the record** means it's in the sources and I've checked it. **My reading** means it's me. There's a full section of objections near the end, and a list of things I couldn't confirm at the very end.


## The two old maps

Start with the maps, because both revivals start with them.

<Timeline atlas={iran} title="Iran, 550 BC to AD 651" caption="Gold is Persia: the Achaemenids, then the local kings of Persis under foreign overlords (paler), then the Sasanians. Brown is the Parthians, blue is Alexander and the Greek kingdoms after him, and red is Rome. Paler colour means a client, a vassal, or a hold that never settled." />

Press play and watch the gold. It covers everything from Thrace to the Indus under Darius, disappears after Alexander except for a pale patch in Persis, comes back in 224, and at its very end, under Khosrow II, nearly reaches the old outline again.

<Timeline atlas={china} title="China, 1644 to today" caption="Gold is China: the Qing, then the Republic, then the People's Republic. Paler gold is a protectorate (Tibet under the Qing) or an occupation. Blue is Japan, slate is Russia, light red is the European colonies and leases, and dark red is the United States. Stripes mark ground one state holds and another claims. The dashed line in the South China Sea is drawn from approximate positions." />

The gold does the same thing in China, only faster. It peaks around 1820, loses ground to Russia in the 1850s and 1860s, then to Japan, breaks up under the Republic, and comes back after 1949. The People's Republic holds most of the Qing map, but not all of it.

**On the record.** It's hard to overstate how new the Achaemenid Empire was. Before Cyrus, the largest states the world had seen were the Median kingdom, at about 2.8 million square kilometres, the Neo-Assyrian empire at about 1.4 million, and Egypt's New Kingdom at about 1 million (Rein Taagepera's estimates). Around 500 BC, Darius ruled about 5.5 million: roughly twice the Median kingdom, if Media even counts as one state (historians doubt it), and nearly four times Assyria. Nothing else on earth was close. China was split among the warring Zhou states, and Carthage, the Greek cities and the kingdoms of the Ganges were a fraction of its size. You can see it on [my globe at 435 BC](/world?year=-435), where it dwarfs everything else on the map. It was the first world empire, and for about two centuries it had no peer.

**My reading.** That's what the Sasanians were measuring themselves against. They weren't remembering one empire among several. They were remembering the time Persia was the only empire. The Qing were never quite that alone, since Russia was about as large and Britain later larger, but inside the Chinese world they had the same standing: the centre, with tributaries around it.

**On the record.** The Qing empire at its height, around 1790, covered about 14.7 million square kilometres (again Taagepera's estimate). Russia took the north bank of the Amur at Aigun in 1858, the coast east of the Ussuri in 1860, and the lands around Lake Balkhash in 1864. Japan took Taiwan in 1895. Outer Mongolia declared independence in 1911, and the Republic of China recognised it in 1946 after a plebiscite. The People's Republic took Tibet in 1950–51 and got Hong Kong and Macau back in 1997 and 1999.

For Persia: the Sasanian empire held Mesopotamia, the plateau, much of the Caucasus, and for a time Bactria and the Indus, but never Anatolia, Egypt or the Levant for long. The exception was the war of 602–628, when Khosrow II took Syria, Jerusalem and Egypt and camped across the water from Constantinople.


## What each one lost

Here's the same comparison with the years taken out. Each map puts the old empire at its height next to the revival at its steadiest.

<Excerpt atlas={iranLost} year={560} stamp="500 BC vs AD 560" title="What the Sasanians never got back" caption="Darius I's empire in 500 BC against Khosrow I's in AD 560. Gold is ground both held. Grey is Achaemenid ground the Sasanians never held. Purple is what Khosrow II took back between 613 and 628, and lost again. Paler colour is ground held through a client king." />

<Excerpt atlas={chinaLost} year={2026} stamp="1820 vs 2026" title="What the People's Republic never got back" caption="The Qing in 1820 against the People's Republic today. Gold is ground both held. Grey is Qing ground now in Mongolia, Russia and Kazakhstan. Stripes are claimed but not held: Taiwan, and Arunachal Pradesh, which China calls South Tibet. Aksai Chin is held by China and claimed by India." />

**My reading.** The two maps have the same shape. The core comes back: Mesopotamia and the plateau for Persia, China proper with Tibet and Xinjiang for China. The far west stays lost: Anatolia, Egypt and the Levant for Persia, the Kazakh steppe and Mongolia for China. And each has one piece it can't stop reaching for. For Persia that was Syria and Egypt, which Khosrow II grabbed in the 610s and lost in the 620s. For China it's Taiwan, and the sea around it.


## The invader

**On the record.** The Persian memory of Alexander is bitter. The Zoroastrian book of Arda Wiraz calls him "the accursed Alexander, the Roman" and blames him for burning the holy books at Istakhr. Other Middle Persian texts say the same: he burned the Avesta and split Iran among ninety petty kings. These texts were finished after the Sasanians fell, but scholars think the picture comes from the Sasanian court and priesthood.

The Chinese memory of the "century of humiliation" is official. Schools teach it, museums display it, and leaders cite it. In his 2021 centenary speech, Xi Jinping said the country "endured intense humiliation" and that "we will never allow any foreign force to bully, oppress, or subjugate us."

**My reading.** Both revivals need the invader. A revival is only a revival if something was taken. Alexander makes the Sasanians the restorers of what he destroyed. The Opium Wars and Japan make the Communist Party the end of a hundred years of humiliation. Neither state could easily tell its own story without its villain.

Notice that the Persian text calls Alexander *Hrōmāyīg*, "the Roman." He wasn't Roman. He was Macedonian, and he died about two centuries before Rome reached the east. But by the time the story was written down, the enemy in the west was Rome, and the name moved with it. That's the transfer, inside a single word.


## The transfer

This is the part of the thesis I care about most.

<Excerpt atlas={iran} year={216} from={113} places={['ctesiphon', 'nisibis', 'arbela', 'edessa', 'charax']} routes={['trajan', 'cassius', 'severus', 'caracalla']} title="What Rome did first, 115–216" caption="Four Roman invasions of Parthian Mesopotamia in a hundred years. Trajan reached the Gulf, Avidius Cassius burned Seleucia, Severus sacked Ctesiphon, and Caracalla dug up the royal tombs at Arbela." />

**On the record.** Rome was not an innocent bystander. Trajan took Ctesiphon in 116. Avidius Cassius burned Seleucia and the royal palace at Ctesiphon in 165. Septimius Severus let his soldiers sack Ctesiphon in 198, and Cassius Dio says they took about a hundred thousand captives. Caracalla invaded in 216 and, again according to Dio, dug open the Parthian royal tombs at Arbela. Ardashir rose eight years later. Some historians think the Roman blows helped bring down the Parthian state, but I couldn't find one who argues it outright, so treat that as my reading.

**On the record.** America's part in China's humiliation was real but small. The 1844 Treaty of Wangxia gave the United States the same privileges Britain had won by war, including extraterritoriality, but the United States agreed that Americans caught smuggling opium would be tried under Chinese law. American merchants did trade opium; one study puts their trade at about a tenth of Britain's. In 1858 the United States again got by treaty what Britain and France won by fighting. In 1900 about 2,500 American troops joined an allied relief force of roughly 18,000 that marched on Beijing. America's share of the Boxer indemnity was 7.32 percent, and it gave much of it back, in 1908 and 1924. The money went toward scholarships for Chinese students in America and toward what became Tsinghua University. And America took no Chinese territory at all. It's not on the China map above except in the Philippines and Okinawa.

Russia took the most land. Britain started the opium wars. Japan did the most killing. So why does today's China treat the United States as the main enemy?

**My reading.** Because the resentment outlives the people who earned it. Macedon was gone and the Seleucids were gone, so the grudge went to whoever stood in the west now, and that was Rome. Britain shrank and Japan became an American ally, so China's grudge went to the power that took over their place in Asia: the navy in the Taiwan Strait, the bases in Japan and Okinawa, the army that met China in Korea in 1950. In both cases the new enemy did enough to make the transfer stick. Rome sacked Ctesiphon three times. America bombed the Chinese embassy in Belgrade in 1999, by mistake according to NATO, and the political scientist Zheng Wang notes that about 100,000 protesters converged on the US embassy in Beijing.

The new enemy also does something the old one never did: it stands in the way of the map. Rome held Syria, Egypt and Anatolia, the Achaemenid lands Persia wanted back. America guarantees Taiwan's security in practice and sails through the waters inside the nine-dash line. The grudge and the map end up pointing at the same opponent.


## Side by side

Here are both stories on one rail. Pick a stage and both maps go to that moment.

<Pair left={{ atlas: iran, name: 'Iran', places: ['persepolis', 'ctesiphon', 'babylon', 'sardis', 'memphis', 'jerusalem', 'bactra', 'edessa'] }} right={{ atlas: china, name: 'China', places: ['beijing', 'nanjing', 'hongkong', 'vladivostok', 'urga', 'lhasa', 'taipei', 'seoul'] }} {stages} title="Invasion, humiliation, revival, and a new enemy" caption="Seven matching stages, about 750 years apart on the left and 200 on the right. The order isn't identical: in Iran, foreign rule came before the Parthian interval, but in China the Republic and the Japanese invasion overlapped." />


## The revival

**On the record.** The Sasanians put their monuments right next to the Achaemenid ones. At Naqsh-e Rostam, Ardashir and Shapur carved their victory reliefs into the cliff directly below the tombs of Darius and Xerxes. One of them shows Shapur on horseback over two Roman emperors. The art historian Matthew Canepa argues that this Achaemenid heritage in Pars mattered to how the early Sasanians presented themselves, through places, rituals and images more than through written texts. Shapur I's own inscription calls him "king of kings of Iran and non-Iran."

The People's Republic's slogan is the "great rejuvenation of the Chinese nation." In 2021 Xi said it had become "a historical inevitability," and he called resolving the Taiwan question "a historic mission."

**My reading.** Both revivals mostly look back to a feeling, not to a list of provinces. Neither state needs every square kilometre back. What they need is to be, again, the kind of state that held all of it. That explains why the claims are fierce at the core, flexible at the edges, and fiercest about the one piece that's close enough to take.


## The objections

The strongest objections are good ones, and some of them land.

**The Sasanian claim to the Achaemenid map may be mostly Roman.** This is the biggest one. The famous demands come from Roman and Greek writers. Herodian says Ardashir claimed everything as far as Ionia and Caria. Cassius Dio says he boasted he would "win back everything that the ancient Persians had once held." Ammianus has Shapur II write that his forefathers' empire reached "as far as the river Strymon and the boundaries of Macedonia," and Shapur adds that Roman records prove it. But Shapur I's own inscription lists his lands without naming any Achaemenid or claiming Ionia. What Shapur II actually demanded was Armenia and Mesopotamia. The historian Jan Willem Drijvers, reviewing a 2023 book on the early Sasanians, calls the idea that they set out to restore the Achaemenid empire a Roman interpretation, and so a myth.

I accept most of this. The revival I'm describing is real at Naqsh-e Rostam and in the hatred of Alexander. The grand territorial program may be Rome's way of reading its enemy. The honest version of my thesis is narrower: the Sasanians behaved like heirs and their enemies heard them as heirs. That's still a parallel with China, where outsiders often read more of a plan into the map than Chinese documents spell out.

**Rome said the same about the Parthians.** Tacitus has the Parthian king Artabanus, in AD 35, threatening to take what Cyrus and then Alexander had held. If the Roman writers gave the same speech to the Parthians, it tells us more about Roman fears than about Sasanian aims.

**The Parthians spoil the clean break.** Between Alexander and Ardashir the Parthians ruled Iran for about 470 years. They were Iranian too. They fought Rome, beat Crassus at Carrhae, and also claimed Cyrus's legacy. Sasanian tradition cut their reign down to about 266 years. Al-Biruni and al-Mas'udi report that, and scholars still argue about why. A "revival" story needs a dark age, and the Sasanians may have made one. In China the Republic plays a similar part: a weaker, divided state the new regime calls a failure. But the Republic lasted 37 years on the mainland, not 470, and it still governs Taiwan.

**The Qing were Manchu.** The Achaemenids were Persians from Persis, and so were the Sasanians. The Qing were a Manchu conquest dynasty, and the revolutionaries who overthrew them swore in 1905 to "expel the Tartars, restore China" (驅除韃虜，恢復中華). Then they changed their minds and claimed the whole Qing map anyway, Tibet and Mongolia included, under the slogan of five peoples in one republic. Historians of the "New Qing History" school, such as Evelyn Rawski and Mark Elliott, argue that the Qing ran Inner Asia as a Manchu empire, not a Chinese one. Ping-ti Ho argued back. Either way, the People's Republic is reviving a map that a foreign dynasty drew. That's a real break. The Sasanians were reclaiming their own ancestors' land, while China is claiming its conquerors' land.

**China's official story blames Japan, not America.** The speeches I checked name Japan, or name no one at all. The 2015 victory day speech talks about defeats "at the hands of foreign aggressors" and is about Japan. If the grudge has moved to America, it moved in popular nationalism and in strategy, not in the official history. The Persian transfer has the same limit: what we have is one telling word, *Hrōmāyīg*, in a text written down after the Sasanians fell.

**Nuclear weapons, trade, and time.** Shapur could march to Antioch, but Xi can't march to Taipei without risking a nuclear war, and China's economy is woven into America's in a way Persia's never was with Rome. A parallel can describe a mood and still fail as a forecast.


## What I still think

Take away everything the objections take away, and three things remain.

Both states describe themselves as restorations. Both keep a vivid, official memory of a foreign invader who humbled them. And both ended up in a long, grinding rivalry with a western power that wasn't the original invader but stood where the invader had stood and held land they wanted.

**On the record.** The Persian story ended badly for everyone. Khosrow II took Jerusalem in 614 and Egypt by 619, and for a few years held most of the Achaemenid map west of the Euphrates. Heraclius counterattacked from 622 and reached the heart of Persia by 627. Khosrow was overthrown and killed in 628, and the peace put the border back where it had been. Five years later the Arabs invaded. Ctesiphon fell in 637, and the last Sasanian king, Yazdegerd III, was murdered near Merv in 651. Iran was then ruled from Medina, Damascus and Baghdad for about two centuries before native Iranian dynasties came back, and the Iranian historian Abdolhossein Zarrinkub called that time "two centuries of silence."

**My reading.** I think China will follow the same arc. It will briefly succeed: it will take back some of what it counts as lost, Taiwan most of all, and for a while it will look as if the old map has returned. Then it will be pushed back, the way Heraclius pushed Persia back, and the borders will end up about where they started. And then, worn out by that war, it will fall into a longer period of subjugation than the one it's still angry about, the way Persia's two centuries under the Caliphate were far longer and deeper than anything Alexander did. The [Roman-Persian essay](/persia) said the two superpowers would end up "exhausting each other until new powers take their place." [The Kaliphate](/caliphate) drew who those powers might be. This is the same forecast, from the Persian side: the war that gets the lost provinces back is the one that ruins the empire. It's a prediction, not a record, and I could be wrong about every step of it.

I'm just a random guy on the internet, so take all of this with a grain of salt.


## Things I couldn't confirm

- The empire areas are Rein Taagepera's estimates: about 5.5 million square kilometres for the Achaemenids in 500 BC, 1.4 for Assyria around 670 BC, 1 for New Kingdom Egypt around 1450 BC, and 14.7 for the Qing in 1790. I checked them against his figures as summarised in Wikipedia's list of largest empires, not against his original tables. The Median figure is the weakest: 2.8 million at 585 BC in one source, 3.0 at 600 BC in another, and it isn't clear Media was a unified state at all. I left out the often-quoted claim that the Achaemenids ruled 44 percent of the world's population, because the population estimates behind it are disputed.
- How long Iran's "subjugation" after 651 lasted depends on where you end it: the first native dynasties (the Tahirids and Saffarids) in the 820s–860s, or the Safavids in 1501.
- The full text of the Encyclopaedia Iranica entries on Alexander in Zoroastrian and Persian tradition, on Ardashir I, and on Arsacid chronology. I worked from summaries.
- Exactly what the Middle Persian inscriptions left at Persepolis in Shapur II's time say.
- A scholar arguing outright that Roman wars caused the Sasanian rise.
- The total number of foreign troops in the whole Boxer campaign. I give only the relief force of about 18,000.
- Russell & Company's share of the opium trade.
- The exact areas lost at Peking in 1860 and at Tarbagatai in 1864. The published figures disagree.
- Who first coined "five peoples in one republic."
- Any official text of Xi's that uses the exact phrase "never forget national humiliation," or any official PRC text that singles out the United States within the century of humiliation.
- The positions of the nine-dash line on the map are approximate, and the site-by-site borders are simplified to the year a region changed hands.

<p style="font-size: 0.8em; opacity: 0.7">Sources: Herodian 6.2 and 6.4; Cassius Dio 68, 71, 76, 79 and 80.4; Ammianus Marcellinus 17.5; Tacitus, Annals 6.31; Shapur I's inscription at the Ka'ba-ye Zartosht; the Arda Wiraz Namag; M. Canepa, American Journal of Archaeology 114 (2010); T. Daryaee, Iranian Studies 28 (1995); J. W. Drijvers, Plekos 26 (2024); U.S. Office of the Historian on the treaties of Wangxia and Tianjin, the Open Door notes and the Boxer indemnity; the National Archives on the Boxer relief expedition; Zheng Wang, International Studies Quarterly 52 (2008); Xi Jinping's speech of 1 July 2021 in the official English. Coastlines and rivers are from Natural Earth.</p>
