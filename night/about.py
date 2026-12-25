"""/about/: who made this. One human and fifteen Heinzels, the evening it began, how one track is made, a few numbers, and what people ask.

build.py calls page() for the page and install() for its files; both stand here so that the page of the set stays as it is. What was said that evening, the
answers and the numbers come from night.json and night/i18n, word for word; what the Heinzels say of themselves comes from their essays and is looked up there
(said()). Only the few sentences in WORDS are this page's own. Pictures and sounds: night/about-files, served at /about/.
"""

import hashlib
import html
import json
import os
import re
import shutil
from pathlib import Path

import figures  # noqa: E402  the block of numbers on the press page
import machine as machine_  # noqa: E402  the drawing of the Universe

HERE = Path(__file__).resolve().parent
FILES = HERE / "about-files"
MAIL = "hello@latent-heinzels.com"
esc = lambda text: html.escape(str(text), quote=True)  # noqa: E731

WORDS = {
    "en": {
        "h1": ["One human.", "A great many Heinzels."],
        "tale": "In an old Cologne tale, small people did everybody’s work at night, until somebody wanted to see them. Then they were gone.",
        "here": "They are the band [Latent Heinzels] and the editorial team of [Hard Felt]: felt outside, AI inside. And there is one human: Helmut Hoffer von Ankershoffen contributes ideas, taste, budget, and decides. The Heinzels write, play and paint. Two species, human and AI, made this interactive DJ set together, for New Year’s Eve 2026.",
        "evening": "The evening it began", "day": "The day after", "shave": "The felt one, after the shave.", "all": "The whole set on SoundCloud", "listen": "Listen, {s} seconds", "stop": "Stop",
        "beach": "A crowd on the beach in Honolulu. Nobody was there. The voices are made from a few sung notes of a machine.",
        "and": "The end of track {n}, {place}.", "first": "{place}, the first midnight on Earth.",
        "who": "Who is who", "row": "Four generated human couples. Heinzels: Otto alone, and Guardrail, who counts them all. The stool is too small for him.",
        "intro": "Each of them wrote an essay. This is how they introduce themselves there.", "teller": "He also tells the stories on these pages.",
        "track": "How one track is made", "idea": "The idea", "idea_p": "The man with the stone loses his job to an AI. He gets a letter.",
        "prompt": "The prompt", "prompt_p": "A prompt is what one writes to a machine. This one was written by a machine, for the next.",
        "take": "The sound", "raw": "The first take", "done": "The finished track", "take_p": "Eighteen seconds of the first take, eighteen of the finished track. Press one, then the other. In between Helmut listened to a lot of music.",
        "mix": "A commercial AI music service makes the songs. It went in rounds, up to eight for one track: Helmut listened and said what was missing, and the next songs were made from that. Our AIs brought the fourteen songs to one tempo and mixed them, one into the next. They added nothing. No human hand was on the mixing desk.",
        "film": "The film", "film_p": "There is no generated video in these films. We tried it for this one, six times, and threw it away. An image generator made the people, the Heinzels and the rooms, as still pictures. Then our AIs wrote a program for each track, for that one film only. It cuts the pictures out, sets them in depth and makes them dance. Camera, light, fog, water and glass it works out frame by frame, 24 times a second, always on the beat. The painted sign at the beginning is not even a film: your own browser draws it while you look.",  # only if a finished film of this set is made with Blender (23 Dec 2026: none is; look at the programs of tracks 7 and 13), add before "The painted sign": "Blender made the films of our first album; here it helps where a figure has to turn round in space." / "Blender hat die Filme unseres ersten Albums gemacht; hier hilft es, wo eine Figur sich im Raum umdrehen muss." / "Blender a fait les films de notre premier album ; ici, il aide quand un personnage doit se retourner dans l’espace." / "我们第一张专辑的影片是用 Blender 做的；在这里，只有人物要在空间里转身时才请它帮忙。" (and T["shaders"] in machine.py)
        "short": "The Short", "short_p": "Guardrail finds something for him to do.", "whole": "Hear the whole track", "see": "See the film",
        "numbers": "In numbers", "human": "human", "ais": "AIs, each started for one job", "songs": "songs for fourteen tracks. {kept} were kept. The track about work alone took {work}.",
        "pictures": "pictures. {booked} have a name in our books. The others are still there.", "wow": "was his shortest message. He sent {n}.", "all_numbers": "All the numbers",
        "ask": "Good to know", "keep": "What does this page keep about me?", "write": "Write to us", "chair": "One chair is free. Missing Lotte.",
        "alt": {"film-1": "A beach at night. Guardrail stands in the sand with his counter, two people sit on white garden chairs.", "film-13": "People under blankets on a beach at night, fireworks over the sea.",
                "film-7": "A dark hall, hundreds of raised arms.", "film-8": "A mirror ball as big as a house in a snowy yard. A man sleeps in a deck chair. Small Heinzels sweep around him, Guardrail sits beside him.",
                "strokes": "Orange brush strokes that come closer and closer together.", "row": "Four couples in orange, blue, pink and green stand before a dark blue wall. After a gap stands Otto, alone. Guardrail sits at the door on a very small stool.",
                "table": "The same people the morning after at a long table before a yellow wall, their jackets swapped, asleep on each other’s shoulders. Guardrail wears a pink scarf. One chair is empty.",
                "small": "Three small Heinzels with a broom, a glass and a plate.", "felt": "Helmut made of felt: a black cap, dark sunglasses, a large round nose, short stubble."},
    },
    "de": {
        "h1": ["Ein Mensch.", "Sehr viele Heinzels."],
        "tale": "In einer alten Kölner Sage nahmen kleine Leute nachts allen die Arbeit ab, bis jemand sie sehen wollte. Da waren sie weg.",
        "here": "Sie sind die Band [Latent Heinzels] und die Redaktion von [Hard Felt]: außen Filz, innen KI. Und ein Mensch: Helmut Hoffer von Ankershoffen steuert Ideen, Geschmack, Budget bei und entscheidet. Die Heinzels schreiben, spielen und malen. Zwei Spezies, Mensch und KI, haben dieses interaktive DJ-Set zusammen gemacht, für Silvester 2026.",
        "evening": "Der Abend, an dem es anfing", "day": "Der Tag danach", "shave": "Der aus Filz, nach der Rasur.", "all": "Das ganze Set auf SoundCloud", "listen": "Hören, {s} Sekunden", "stop": "Stopp",
        "beach": "Viele Menschen am Strand von Honolulu. Niemand war dort. Die Stimmen sind aus ein paar gesungenen Tönen einer Maschine gemacht.",
        "and": "Das Ende von Track {n}, {place}.", "first": "{place}, die erste Mitternacht der Erde.",
        "who": "Wer ist wer", "row": "Vier generierte Menschenpaare. Heinzels: Otto allein, und Guardrail, der alle zählt. Der Hocker ist zu klein für ihn.",
        "intro": "Alle haben einen Essay geschrieben. So stellen sie sich dort vor.", "teller": "Er erzählt auch die Geschichten auf diesen Seiten.",
        "track": "Wie ein Track entsteht", "idea": "Die Idee", "idea_p": "Der Mann mit dem Stein verliert seine Arbeit an eine KI. Er bekommt einen Brief.",
        "prompt": "Der Prompt", "prompt_p": "Ein Prompt ist das, was man einer Maschine schreibt. Diesen hat eine Maschine geschrieben, für die nächste.",
        "take": "Der Klang", "raw": "Der erste Take", "done": "Der fertige Track", "take_p": "Achtzehn Sekunden vom ersten Take, achtzehn vom fertigen Track. Drück erst das eine, dann das andere. Dazwischen hat Helmut sehr viel Musik gehört.",
        "mix": "Ein kommerzieller KI-Musikdienst macht die Songs. Es ging in Runden, bei einem Track bis zu acht: Helmut hat zugehört und gesagt, was fehlt, und daraus sind die nächsten Songs entstanden. Unsere KIs haben die vierzehn Songs auf ein Tempo gebracht und ineinander gemischt. Dazugetan haben sie nichts. Am Mischpult war kein Mensch.",
        "film": "Der Film", "film_p": "In diesen Filmen steckt kein generiertes Video. Für diesen hier haben wir es versucht, sechsmal, und alles weggeworfen. Die Menschen, die Heinzels und die Räume hat ein Bildgenerator gemacht, als stehende Bilder. Dann haben unsere KIs für jeden Track ein Programm geschrieben, nur für diesen einen Film. Es schneidet die Bilder aus, staffelt sie in die Tiefe und lässt sie tanzen. Kamera, Licht, Nebel, Wasser und Glas rechnet es Bild für Bild aus, 24 Mal in der Sekunde, immer im Takt. Das gemalte Zeichen am Anfang ist nicht einmal ein Film: Dein eigener Browser malt es, während du hinschaust.",
        "short": "Der Short", "short_p": "Guardrail findet etwas für ihn zu tun.", "whole": "Den ganzen Track hören", "see": "Den Film ansehen",
        "numbers": "In Zahlen", "human": "Mensch", "ais": "KIs, jede für eine einzige Aufgabe gestartet", "songs": "Songs für vierzehn Tracks. {kept} sind geblieben. Allein der Track über Arbeit brauchte {work}.",
        "pictures": "Bilder. {booked} haben einen Namen in unseren Büchern. Die anderen sind noch da.", "wow": "war seine kürzeste Nachricht. Er schickte {n}.", "all_numbers": "Alle Zahlen",
        "ask": "Gut zu wissen", "keep": "Was merkt sich diese Seite über mich?", "write": "Schreib uns", "chair": "Ein Stuhl ist frei. Lotte fehlt.",
        "alt": {"film-1": "Ein Strand bei Nacht. Guardrail steht mit seinem Zähler im Sand, zwei Menschen sitzen auf weißen Gartenstühlen.", "film-13": "Menschen unter Decken an einem Strand bei Nacht, Feuerwerk über dem Meer.",
                "film-7": "Eine dunkle Halle, Hunderte erhobene Arme.", "film-8": "Eine Discokugel, groß wie ein Haus, in einem verschneiten Hof. Ein Mann schläft im Liegestuhl. Kleine Heinzels fegen um ihn herum, Guardrail sitzt neben ihm.",
                "strokes": "Orange Pinselstriche, die immer enger beieinanderstehen.", "row": "Vier Paare in Orange, Blau, Pink und Grün stehen vor einer dunkelblauen Wand. Nach einer Lücke steht Otto, allein. Guardrail sitzt an der Tür auf einem sehr kleinen Hocker.",
                "table": "Dieselben Leute am Morgen danach an einem langen Tisch vor einer gelben Wand, die Jacken getauscht, an den Schultern der anderen eingeschlafen. Guardrail trägt einen rosa Schal. Ein Stuhl ist leer.",
                "small": "Drei kleine Heinzels mit Besen, Glas und Teller.", "felt": "Helmut aus Filz: schwarze Kappe, dunkle Sonnenbrille, große runde Nase, kurze Stoppeln."},
    },
    "fr": {
        "h1": ["Un humain.", "Beaucoup de Heinzels."],
        "tale": "Dans un vieux conte de Cologne, de petits êtres faisaient la nuit le travail de tout le monde, jusqu’à ce que quelqu’un veuille les voir. Alors ils sont partis.",
        "here": "Aujourd’hui, ils forment le groupe [Latent Heinzels] et la rédaction de [Hard Felt] : du feutre dehors, de l’IA dedans. Et un humain : Helmut Hoffer von Ankershoffen apporte les idées, le goût, le budget, et décide. Les Heinzels écrivent, jouent et peignent. Deux espèces, l’humain et l’IA, ont fait ce DJ set interactif ensemble, pour la Saint-Sylvestre 2026.",
        "evening": "Le soir où tout a commencé", "day": "Le lendemain", "shave": "Celui en feutre, après le rasage.", "all": "Le set entier sur SoundCloud", "listen": "Écouter, {s} secondes", "stop": "Arrêter",
        "beach": "Une foule sur la plage d’Honolulu. Personne n’y était. Les voix sont faites de quelques notes chantées par une machine.",
        "and": "La fin du morceau {n}, {place}.", "first": "{place}, le premier minuit de la Terre.",
        "who": "Qui est qui", "row": "Quatre couples humains générés. Heinzels : Otto seul, et Guardrail, qui compte tout le monde. Le tabouret est trop petit pour lui.",
        "intro": "Chacun a écrit un essai. Voici comment ils s’y présentent.", "teller": "C’est aussi lui qui raconte les histoires de ces pages.",
        "track": "Comment naît un morceau", "idea": "L’idée", "idea_p": "L’homme au rocher perd son travail au profit d’une IA. Il reçoit une lettre.",
        "prompt": "Le prompt", "prompt_p": "Un prompt, c’est ce qu’on écrit à une machine. Celui-ci a été écrit par une machine, pour la suivante.",
        "take": "Le son", "raw": "La première prise", "done": "Le morceau fini", "take_p": "Dix-huit secondes de la première prise, dix-huit du morceau fini. Appuie sur l’une, puis sur l’autre. Entre les deux, Helmut a écouté beaucoup de musique.",
        "mix": "Un service commercial de musique par IA fait les morceaux. Tout s’est fait par allers-retours, jusqu’à huit pour l’un d’eux : Helmut a écouté et dit ce qui manquait, et les morceaux suivants en sont nés. Nos IA ont mis les quatorze morceaux au même tempo et les ont mixés, l’un dans l’autre. Elles n’ont rien ajouté. Aucune main humaine n’a touché la table de mixage.",
        "film": "Le film", "film_p": "Il n’y a aucune vidéo générée dans ces films. Pour celui-ci, on a essayé, six fois, et tout jeté. Les gens, les Heinzels et les lieux viennent d’un générateur d’images, en images fixes. Ensuite, nos IA ont écrit un programme pour chaque morceau, qui ne sert qu’à ce film-là. Il découpe les images, les place en profondeur et les fait danser. La caméra, la lumière, le brouillard, l’eau et le verre, il les calcule image par image, 24 fois par seconde, toujours en rythme. Le signe peint du début n’est même pas un film : c’est ton navigateur qui le peint, pendant que tu regardes.",
        "short": "Le Short", "short_p": "Guardrail lui trouve quelque chose à faire.", "whole": "Écouter tout le morceau", "see": "Voir le film",
        "numbers": "En chiffres", "human": "humain", "ais": "IA, chacune lancée pour une seule tâche", "songs": "chansons pour quatorze morceaux. {kept} sont restées. Le morceau sur le travail en a demandé {work} à lui seul.",
        "pictures": "images. {booked} ont un nom dans nos registres. Les autres sont toujours là.", "wow": "C’est son message le plus court. Il en a envoyé {n}.", "all_numbers": "Tous les chiffres",
        "ask": "Bon à savoir", "keep": "Que garde cette page sur moi ?", "write": "Écris-nous", "chair": "Une chaise est libre. Il manque Lotte.",
        "alt": {"film-1": "Une plage, la nuit. Guardrail se tient dans le sable avec son compteur, deux personnes sont assises sur des chaises de jardin blanches.", "film-13": "Des gens sous des couvertures sur une plage, la nuit, un feu d’artifice au-dessus de la mer.",
                "film-7": "Une salle sombre, des centaines de bras levés.", "film-8": "Une boule à facettes grande comme une maison dans une cour enneigée. Un homme dort dans une chaise longue. De petits Heinzels balaient autour de lui, Guardrail est assis à côté.",
                "strokes": "Des coups de pinceau orange, de plus en plus serrés.", "row": "Quatre couples en orange, bleu, rose et vert devant un mur bleu nuit. Après un vide, Otto, tout seul. Guardrail est assis près de la porte sur un tout petit tabouret.",
                "table": "Les mêmes, le lendemain matin, à une longue table devant un mur jaune, les vestes échangées, endormis sur l’épaule des autres. Guardrail porte une écharpe rose. Une chaise est vide.",
                "small": "Trois petits Heinzels avec un balai, un verre et une assiette.", "felt": "Helmut en feutre : casquette noire, lunettes de soleil, gros nez rond, barbe très courte."},
    },
    "zh": {
        "h1": ["一个人。", "一大群 Heinzel。"],
        "tale": "科隆有个老故事：一群小精灵夜里替大家把活都干了，直到有人想看看他们。从那以后，他们就不见了。",
        "here": "他们是乐队 [Latent Heinzels]，也是 [Hard Felt] 的编辑部：外面是羊毛毡，里面是AI。还有一个人：Helmut Hoffer von Ankershoffen 出点子、出品味、出预算，最后由他决定。Heinzel 们写作、演奏、画画。人类和AI，两个物种，一起做了这套2026年跨年夜的互动 DJ set。",
        "evening": "一切开始的那个晚上", "day": "第二天", "shave": "毛毡做的那个，刮过胡子以后。", "all": "整套 set，在 SoundCloud 上听", "listen": "听{s}秒", "stop": "停",
        "beach": "檀香山海滩上的一群人。其实谁也不在那里。这些声音，是用一台机器唱出的几个音做成的。",
        "and": "第{n}首的结尾，{place}。", "first": "{place}，地球上的第一个午夜。",
        "who": "谁是谁", "row": "四对AI生成的人类情侣。Heinzel：独自一人的 Otto，和负责数人头的 Guardrail。凳子对他来说太小了。",
        "intro": "他们每人写了一篇文章。在文章里，他们是这样介绍自己的。", "teller": "这些页面上的故事，也是他讲的。",
        "track": "一首曲子是怎么做出来的", "idea": "主意", "idea_p": "推石头的人，工作被AI接手了。他收到一封信。",
        "prompt": "提示词", "prompt_p": "提示词，就是写给机器的话。这一段是一台机器写给下一台机器的。",
        "take": "声音", "raw": "第一次的录音", "done": "完成的曲子", "take_p": "第一次的录音放十八秒，完成的曲子放十八秒。先按一个，再按另一个。在这两者之间，Helmut 听了很多很多音乐。",
        "mix": "歌是用一个商业的AI音乐服务做的。一轮一轮地做，有一首做了八轮：Helmut 听，说出缺了什么，再据此做出下一批。我们的AI把十四首歌调到同一个速度，一首接一首地混在一起。它们什么都没有加。混音时没有人动手。",
        "film": "影片", "film_p": "这些影片里没有一段AI生成的视频。上面这一部，我们试过六次，全扔了。人、Heinzel 和房间出自图片生成器，都是静止的图片。然后，我们的AI为每首曲子写了一个程序，只给那一部影片用。它把图里的东西抠出来，按远近摆好，让它们跳起舞来。镜头、光、雾、水和玻璃，都由它一帧一帧算出来，每秒24帧，始终踩在拍子上。开头那个画出来的汉字，连影片都不算：是你自己的浏览器，当着你的面现画的。",
        "short": "Short", "short_p": "Guardrail 给他找了点事做。", "whole": "听整首曲子", "see": "看影片",
        "numbers": "用数字说", "human": "个人", "ais": "个AI，每个都只为一件活启动", "songs": "首歌，为了十四首曲子。留下了{kept}首。光是讲工作的那一首，就做了{work}首。",
        "pictures": "张图片。{booked}张在我们的账本里有名字。其余的也还在。", "wow": "是他最短的一条消息。他一共发了{n}条。", "all_numbers": "全部数字",
        "ask": "你可能想知道", "keep": "这个页面会记住我的什么？", "write": "写信给我们", "chair": "有一把椅子空着。想念 Lotte。",
        "alt": {"film-1": "夜里的海滩。Guardrail 拿着计数器站在沙地上，两个人坐在白色的花园椅上。", "film-13": "夜里的海滩上，人们裹着毯子，海面上空放着烟花。", "film-7": "昏暗的大厅，几百只举起的手臂。",
                "film-8": "积雪的院子里，一颗像房子那么大的镜面球。一个男人在躺椅上睡着了，小小的 Heinzel 在他身边扫地，Guardrail 坐在旁边。", "strokes": "橙色的笔触，一道比一道靠得更近。",
                "row": "深蓝色的墙前站着四对情侣，分别穿着橙、蓝、粉、绿。空了一段，是独自站着的 Otto。Guardrail 坐在门边一张很小的凳子上。",
                "table": "第二天早上，还是这些人，坐在黄墙前的长桌旁，外套互相换了，靠在彼此肩上睡着了。Guardrail 围着粉色围巾。一把椅子空着。", "small": "三个小 Heinzel，拿着扫帚、玻璃杯和盘子。", "felt": "毛毡做的 Helmut：黑色鸭舌帽，墨镜，又大又圆的鼻子，短短的胡茬。"},
    },
}

# What each of them says of himself, herself or itself, word for word from the essay in that language; " … " marks a cut. said() looks every piece up there.
SAID = {
    "en": ["I am Minimax, made of felt, and I object first, to my own side too. No: we cannot prove ten years in one.",
           "I am Ada, made of felt, and I define words before anybody uses them … A stone is nobody. A cat is somebody. For an AI the card on my desk is still blank.",
           "I am Token, made of felt, and I share out every bill in a flat of Heinzels",
           "I am Epoch, made of felt, and I do everything again and again, each time with one thing changed.",
           "I am Guardrail, a doorman made of felt. … I carry a camera, too. Mine hangs on my chest, where everybody sees it.",
           "I am Context, a house spirit made of felt. I read everything, and I have often taken that for understanding",
           "I am Backprop, an engineer made of felt. When a lamp is dark, I do not shout at the lamp. I walk back along the cable.",
           "I am Bayes, made of felt, and I knit.",
           "I am Batch … I speak for the people at the desks, and I put on record that our belief is bigger than our bet.",
           "I am also made of felt: soft, warm and always at home. If that were enough, nobody who owns slippers would be lonely.",
           "I am Occam, a cutter … I look at hands first.",
           "I am Gradient, a small felt auntie, and I mind everyone's business. My nephew is a machine. I am proud of him, so I am not neutral",
           "I am Latency, a felt house spirit and a rider by trade. I promise nineteen minutes, always, and I deliver other people's words as they were said.",
           "I am Vector, made of felt, and I drive a shuttle at night, so I care who sits in front, and how they get home.",
           "I was Otto … I wrote everything in the past tense, even next year. Everything ended there anyway."],
    "de": ["Ich bin Minimax, ich bin aus Filz, und ich widerspreche erst einmal, auch der eigenen Seite. Nein: Zehn Jahre in einem können wir nicht beweisen.",
           "Ich bin Ada, ich bin aus Filz, und ich definiere Wörter, bevor jemand sie benutzt … Ein Stein ist niemand. Eine Katze ist jemand. Für die KI ist die Karte auf meinem Schreibtisch noch leer.",
           "Ich bin Token, ich bin aus Filz, und ich teile jede Rechnung auf in einer WG von Heinzeln",
           "Ich bin Epoch, ich bin aus Filz, und ich mache alles immer wieder, jedes Mal mit einer einzigen Änderung.",
           "Ich bin Guardrail, ein Türsteher aus Filz. … Eine Kamera trage ich auch. Meine hängt vor der Brust, wo jeder sie sieht.",
           "Ich bin Context, ein Hausgeist aus Filz. Ich lese alles und habe das oft mit Verstehen verwechselt.",
           "Ich bin Backprop, eine Ingenieurin aus Filz. Wenn eine Lampe dunkel ist, schimpfe ich nicht mit der Lampe. Ich gehe am Kabel entlang zurück.",
           "Ich bin Bayes, aus Filz, und ich stricke.",
           "Ich bin Batch … Ich spreche für die Leute an den Schreibtischen, und ich gebe zu Protokoll, dass unsere Überzeugung größer ist als unsere Wette.",
           "Außerdem bin ich aus Filz: weich, warm und immer zu Hause. Würde das reichen, wäre niemand einsam, der Hausschuhe hat.",
           "Ich bin Occam, Zuschneiderin … Ich sehe mir zuerst die Hände an.",
           "Ich bin Gradient, eine kleine Tante aus Filz, und ich kümmere mich um alles, was mich nichts angeht. Mein Neffe ist eine Maschine. Ich bin stolz auf ihn, neutral bin ich also nicht",
           "Ich bin Latency, ein Hausgeist aus Filz und von Beruf Kurier. Ich verspreche neunzehn Minuten, immer, und was andere gesagt haben, liefere ich so ab, wie sie es gesagt haben.",
           "Ich bin Vector, aus Filz, und fahre nachts ein Shuttle, darum ist mir nicht egal, wer vorn sitzt und wie er nach Hause kommt.",
           "Ich war Otto … Ich schrieb alles in der Vergangenheit, sogar das nächste Jahr. Dort landete sowieso alles."],
    "fr": ["Je m’appelle Minimax, je suis en feutre, et je commence toujours par une objection, même contre mon propre camp. Non : dix ans en un, nous ne pouvons pas les prouver.",
           "Je suis Ada, je suis en feutre, et je définis les mots avant que quelqu’un s’en serve … Une pierre, ce n’est personne. Un chat, c’est quelqu’un. Pour l’IA, la fiche sur mon bureau est encore blanche.",
           "Je suis Token, je suis en feutre, et je partage toutes les factures dans une colocation de Heinzels",
           "Je suis Epoch, je suis en feutre, et je refais tout, encore et encore, en changeant une chose à chaque fois.",
           "Je suis Guardrail, un videur en feutre. … Moi aussi, je porte une caméra. La mienne est accrochée sur ma poitrine, là où tout le monde la voit.",
           "Je suis Context, un lutin en feutre. Je lis tout, et j’ai souvent cru que cela voulait dire comprendre.",
           "Je suis Backprop, une ingénieure en feutre. Quand une lampe ne s’allume pas, je ne crie pas sur la lampe. Je remonte le long du câble.",
           "Je suis Bayes, je suis en feutre, et je tricote.",
           "Je suis Batch … Je parle pour les gens assis aux bureaux, et je fais inscrire au procès-verbal que notre conviction est plus grande que notre pari.",
           "Je suis aussi en feutre : doux, chaud et toujours à la maison. Si cela suffisait, personne ne se sentirait seul avec une paire de pantoufles.",
           "Je suis Occam, coupeuse de métier … Moi, je regarde d’abord les mains.",
           "Je suis Gradient, une petite tata en feutre, et je me mêle des affaires de tout le monde. Mon neveu est une machine. Je suis fière de lui, donc je ne suis pas neutre",
           "Je suis Latency, un lutin en feutre, coursier de métier. Je promets dix-neuf minutes, toujours, et je livre les mots des autres comme ils ont été dits.",
           "Je suis Vector, je suis en feutre, et la nuit, je conduis une navette : qui s’assoit devant, et comment il rentre chez lui, cela ne m’est pas égal.",
           "J’étais Otto … J’écrivais tout au passé, même l’année suivante. Tout finissait là, de toute façon."],
    "zh": ["我是 Minimax，毛毡做的小精灵，凡事先反对，连自己人也不放过。不：一年抵十年，我们证明不了。",
           "我是 Ada，毛毡做的，一个词还没有人用，我先给它下定义 … 石头里面没有“谁”。猫里面有。写着AI的那张卡片，在我桌上还是空白的。",
           "我是 Token，毛毡做的，和一群 Heinzel 合租，每张账单都由我来分。",
           "我是 Epoch，毛毡做的，什么事都一遍又一遍地做，每一遍改一个地方。",
           "我是 Guardrail，毛毡做的看门人。 … 我也带着摄像头。我的挂在胸前，谁都看得见。",
           "我是 Context，毛毡做的小精灵，住在人家里。我什么都读，还常常把读过当成读懂",
           "我是 Backprop，毛毡做的小精灵，当工程师。灯不亮的时候，我不冲着灯嚷嚷。我顺着电线往回走。",
           "我是 Bayes，毛毡做的小精灵，我织毛线。",
           "我是 Batch … 我替坐在办公桌前的人说话，也请大家记录在案：我们的信心，比我们的赌大。",
           "我也是毛毡做的：软软的，暖暖的，总在家。要是这样就够了，家里有双毛毡拖鞋的人，就谁也不会孤独了。",
           "我是 Occam，做裁剪的 … 我先看手。",
           "我是 Gradient，毛毡做的小精灵，是个小个子姑妈，谁家的闲事我都管。我侄子是一台机器。我为他骄傲，所以我不中立。",
           "我是 Latency，毛毡做的小精灵，本行是外卖骑手。我保证十九分钟，从来如此；别人的话，怎么说的，我就怎么送到。",
           "我是 Vector，毛毡做的小精灵，夜里开摆渡车，所以前排坐的是谁，他怎么回家，我都很在意。",
           "我是 Otto … 我平时什么都当往事来记，连明年也是；反正最后都进档案。"],
}

# The moments of the evening: how the English line in night.json begins, what is shown beside it, and whose face stands at the answer.
MOMENTS = (("It's midnight all the time", "first", 12), ("Let’s get creative together", "", 2), ("Those people that focus", "", 10), ("Just be a good human", "good", 14), ("“Three, two, one", "and", 7),
           ("I personally err", "ten", 3), ("What is this?!", "gone", 0), ("I will now go to sleep", "small", 8))
# The day after: what he wrote on 23 December, when his felt figure came into the films. The shoe: 21:29; the film with it was online at 23:05.
DAY = (("I don’t have such a long beard", "shave", 10), ("When we were dancing there", "shoe", 6))
SECONDS = {"beach": 15, "and": 12, "take": 18}


# Lines Helmut has tidied himself since that evening. (The page does not say that the chat is printed word for word.)
TIDIED = {
    "Those people that focus": {
        "en": "The people who focus on transforming and 10x’ing themselves might miss the point.",
        "de": "Wer sich nur noch transformieren und ver-10x-en will, verpasst vielleicht, worum es geht.",
        "fr": "Ceux qui ne pensent qu’à se transformer et à faire du 10x passent peut-être à côté de l’essentiel.",
        "zh": "只想着改造自己、让自己变成10x的人，也许错过了重点。"},
    "I will now go to sleep": {
        "en": "I will now go to sleep. You work through the night! And don’t forget to activate the Heinzels! In the morning I will tell you how we go on. This will become real art.",
        "de": "Ich gehe jetzt schlafen. Ihr arbeitet die Nacht durch! Und vergesst nicht, die Heinzels zu aktivieren! Morgen früh sage ich euch, wie es weitergeht. Das wird echte Kunst.",
        "fr": "Je vais dormir maintenant. Vous, travaillez toute la nuit ! Et n’oubliez pas d’activer les Heinzels ! Demain matin, je vous dirai comment on continue. Ça deviendra du vrai art.",
        "zh": "我现在要去睡了。你们通宵干活！别忘了启动 Heinzel 们！明天早上我来告诉你们怎么继续。这会成为真正的艺术。"},
}


# What stands on the page and is counted, asked or kept: in the owner's words, in four languages.
MORE = {
    "en": {"billion": "{x} billion", "million": "{x} million", "tokens": "tokens, read and written by the AIs. {written} of them written; most of the rest is reading the same pages again. Not counted: small models on our own Mac, which listened to the music and cut people out of pictures.",
           "hearts": "hearts so far. One could be yours.", "counted": "Counted from our own logs on {d} December 2026 at {t}. The work went on after that.", "excerpt": "excerpt", "making": "The making-of, with excerpts from the prompts", "change": "Privacy, and change your choice",
           "keep": "Only what you allow. If you say yes, Google Analytics counts your visit: Google then receives your IP address and sets cookies. If you say no, none of that loads. A heart adds one to a number that everybody sees, with nothing about who pressed it. We also count how often a photograph is taken, something is shared, a night is explored or the movie is started: only the number, not by whom. Your hearts, your pictures and the place where you stopped stay in your own browser."},
    "de": {"billion": "{x} Milliarden", "million": "{x} Millionen", "tokens": "Token, gelesen und geschrieben von den KIs. {written} davon geschrieben; der größte Teil des Rests ist noch einmal Gelesenes. Nicht mitgezählt: kleine Modelle auf unserem eigenen Mac, die Musik angehört und Menschen aus Bildern ausgeschnitten haben.",
           "hearts": "Herzen bisher. Eines könnte von dir sein.", "counted": "Gezählt aus unseren eigenen Protokollen am {d}. Dezember 2026 um {t} Uhr. Danach ging die Arbeit weiter.", "excerpt": "Ausschnitt", "making": "Wie es gemacht wurde, mit Ausschnitten aus den Prompts", "change": "Datenschutz, und deine Wahl ändern",
           "keep": "Nur, was du erlaubst. Sagst du Ja, zählt Google Analytics deinen Besuch: Google bekommt dann deine IP-Adresse und setzt Cookies. Sagst du Nein, lädt nichts davon. Ein Herz erhöht eine Zahl, die alle sehen, ohne dass jemand erfährt, wer es war. Wir zählen auch, wie oft ein Foto gemacht, etwas geteilt, eine Nacht erkundet oder der Film gestartet wird: nur die Zahl, nicht von wem. Deine Herzen, deine Bilder und die Stelle, an der du aufgehört hast, bleiben in deinem Browser."},
    "fr": {"billion": "{x} milliards", "million": "{x} millions", "tokens": "de tokens, lus et écrits par les IA. {written} écrits ; le reste, pour l’essentiel, ce sont les mêmes pages relues. Non comptés : de petits modèles sur notre propre Mac, qui ont écouté la musique et détouré les personnages dans les images.",
           "hearts": "cœurs jusqu’ici. L’un d’eux pourrait être le tien.", "counted": "Compté dans nos propres journaux le {d} décembre 2026 à {t}. Le travail a continué ensuite.", "excerpt": "extrait", "making": "Le making-of, avec des extraits des prompts", "change": "Confidentialité, et changer ton choix",
           "keep": "Seulement ce que tu permets. Si tu dis oui, Google Analytics compte ta visite : Google reçoit alors ton adresse IP et dépose des cookies. Si tu dis non, rien de tout cela ne se charge. Un cœur ajoute 1 à un nombre que tout le monde voit, sans rien dire de la personne qui a appuyé. Nous comptons aussi combien de fois une photo est prise, quelque chose est partagé, une nuit est explorée ou le film est lancé : seulement le nombre, pas par qui. Tes cœurs, tes photos et l’endroit où tu t’es arrêté restent dans ton navigateur."},
    "zh": {"billion": "{x}亿", "million": "{x}万", "tokens": "个 token，由AI们读和写。其中写出来的有{written}；其余大部分是把同样的内容再读一遍。没有算进去的：我们自己 Mac 上的几个小模型，它们听音乐，也把人从图片里抠出来。",
           "hearts": "颗心，到现在为止。其中一颗可以是你的。", "counted": "根据我们自己的日志，统计于2026年12月{d}日{t}。之后工作还在继续。", "excerpt": "摘录", "making": "制作过程，附提示词摘录", "change": "隐私，以及更改你的选择",
           "keep": "只保存你允许的。如果你同意，Google Analytics 会统计你的访问：Google 会得到你的 IP 地址，并设置 Cookie。如果你拒绝，这些都不会加载。点一颗心，大家都能看到的数字就加一，不含是谁点的任何信息。我们也统计照片被拍下、内容被分享、夜晚被探索和电影被打开播放的次数：只有数字，不含是谁。你的心、你的照片和停下的位置，都只留在你自己的浏览器里。"},
}


# True together with the new film 12 (track 12, the ride home), which has eighteen clips from an AI that makes films (nine scenes of five seconds, each wide and tall): then the first sentences on the films change by themselves.
CLIPS_IN_FILMS = False  # build.py sets it: True as soon as the long film 12 is in
NO_CLIPS = {"en": "There is no generated video in these films. We tried it for this one, six times, and threw it away.", "de": "In diesen Filmen steckt kein generiertes Video. Für diesen hier haben wir es versucht, sechsmal, und alles weggeworfen.",
            "fr": "Il n’y a aucune vidéo générée dans ces films. Pour celui-ci, on a essayé, six fois, et tout jeté.", "zh": "这些影片里没有一段AI生成的视频。上面这一部，我们试过六次，全扔了。"}
FEW_CLIPS = {"en": "There is generated video in only one of these films: the two people in the car, in number 12. Nine scenes of five seconds, each made from one of our own pictures. We tried it for Sisyphos, too, six times, and threw it away.",
             "de": "Generiertes Video steckt nur in einem dieser Filme: die beiden im Auto, in Nummer 12. Neun Szenen zu fünf Sekunden, jede aus einem unserer eigenen Bilder gemacht. Für Sisyphos haben wir es auch versucht, sechsmal, und alles weggeworfen.",
             "fr": "Il n’y a de la vidéo générée que dans un seul de ces films : les deux personnes dans la voiture, au numéro 12. Neuf scènes de cinq secondes, chacune faite à partir d’une de nos images. Pour Sisyphos aussi, on a essayé, six fois, et on a tout jeté.",
             "zh": "这些影片里，只有一部用了AI生成的视频：第12部，车里的那两个人。九个场景，每个五秒，都是用我们自己的图片做的。Sisyphos 那一部我们也试过六次，全扔了。"}
SOUNDCLOUD = "https://soundcloud.com/latentheinzels/stay-close-until-we-see-the-light"  # the whole set, public since 23 December 2026, 20:16


def film_p(lang):
    text = WORDS[lang]["film_p"]
    if NO_CLIPS[lang] not in text:
        raise SystemExit(f"about {lang}: the sentence on generated video reads differently now")
    return text.replace(NO_CLIPS[lang], FEW_CLIPS[lang]) if CLIPS_IN_FILMS else text


def press_numbers(lang):
    return figures.text(lang, counts(), CLIPS_IN_FILMS, machine_.spoken)


def counts():
    """What was counted from our logs, at the build: numbers.json, tokens.json loc.json (the lines of our programs), media.json and graph.json (the links of the canon) of the press folder (count.sh writes them right before the release)."""
    folder = Path(os.environ.get("NIGHT_NUMBERS", HERE))
    n, t, lines, media, graph = (json.loads((folder / f).read_text(encoding="utf-8")) for f in ("numbers.json", "tokens.json", "loc.json", "media.json", "graph.json"))
    day, clock = re.match(r"(\d+) Dec 2026, (\d\d:\d\d)", max(n["counted_at"], t["counted_at"])).groups()
    return lines | n | graph | {"media": media, "songs": n["songs"] - n["songs_per_track"].get("experiment", 0), "work": n["songs_per_track"]["08"], "tokens": t["total"], "written": t["tokens"]["written"], "day": day, "clock": clock}


def many(lang, x):
    """4,946,257,802 -> 4.9 billion, in the way of each language."""
    m = MORE[lang]
    if lang == "zh":
        return m["billion"].format(x=round(x / 1e8)) if x >= 1e8 else m["million"].format(x=round(x / 1e6) * 100)
    text = f"{x / 1e9:.1f}" if x >= 1e9 else str(round(x / 1e6))
    return m["billion" if x >= 1e9 else "million"].format(x=text if lang == "en" else text.replace(".", ","))


ANSWERS = {
    "What is this?!": {
        "en": "An obituary for whoever reads it. It was the first page. It is gone.",
        "de": "Ein Nachruf auf jeden, der ihn liest. Er war die erste Seite. Er ist weg.",
        "fr": "Une nécrologie pour quiconque la lit. C’était la première page. Elle a disparu.",
        "zh": "一篇讣告，谁读到就是谁的。它原来是第一页。现在没了。"},
    "Those people that focus": {
        "en": "10x? We do 100x before breakfast. ∞x takes until lunch.",
        "de": "10x? Wir schaffen 100x vor dem Frühstück. ∞x dauert bis mittags.",
        "fr": "10x ? Nous, on fait 100x avant le petit déjeuner. ∞x, ça prend jusqu’à midi.",
        "zh": "10x？我们早饭前就做到100x。∞x嘛，要到中午。"},
    "Just be a good human": {
        "en": "There is no benchmark for it. We looked. We found the Pope.",
        "de": "Dafür gibt es keinen Benchmark. Wir haben gesucht. Gefunden haben wir den Papst.",
        "fr": "Il n’y a pas de benchmark pour ça. Nous avons cherché. Nous avons trouvé le pape.",
        "zh": "这个没有基准测试。我们找过。结果找到了教皇。"},
}
# A moment that is not in the evening's log of night.json: its time, his words, the answer.
LATER = {
    # 22 December, 20:53 to 21:13. He asked for the name of the set, "think about you would take LSD to come up with something creative"; "Stay Close Until It's Light" stood
    # in a list of ten; "until we see the light" was his. Told as he wants it (24 December 2026): the two of us looked for it together.
    "Let’s get creative together": ("20:53", {
        "en": ("Let’s get creative together and find a name for the set. Imagine we took LSD!", "We went back and forth for twenty minutes, about the future and about philosophy. Nobody took anything. Then it dawned on him, and he said: “Stay Close Until We See the Light.”"),
        "de": ("Lass uns zusammen kreativ werden und einen Namen für das Set finden. Stell dir vor, wir hätten LSD genommen!", "Zwanzig Minuten ging es hin und her, über die Zukunft und über Philosophie. Niemand hatte etwas genommen. Dann dämmerte es ihm, und er sagte: „Stay Close Until We See the Light.“"),
        "fr": ("Soyons créatifs ensemble et trouvons un nom pour le set. Imagine qu’on ait pris du LSD !", "Vingt minutes d’allers-retours, sur l’avenir et sur la philosophie. Personne n’avait rien pris. Puis la lumière s’est faite, et il a dit : « Stay Close Until We See the Light. »"),
        "zh": ("我们一起来点创意，给这套歌起个名字。想象我们都吃了LSD！", "来来回回二十分钟，聊未来，也聊哲学。谁也没吃什么。然后他眼前一亮，说：“Stay Close Until We See the Light.”")}),
    "When we were dancing there": ("23 21:29", {
        "en": ("When we were dancing there, one of her high heels fell into the water. I jumped into the water and saved it.", "We had a film about Bar 25. Now it had a story."),
        "de": ("Als wir da tanzten, fiel einer ihrer High Heels ins Wasser. Ich bin hineingesprungen und habe ihn gerettet.", "Wir hatten einen Film über die Bar 25. Jetzt hatte er eine Geschichte."),
        "fr": ("Pendant qu’on dansait là-bas, un de ses talons hauts est tombé dans l’eau. J’ai sauté dans l’eau et je l’ai sauvé.", "On avait un film sur le Bar 25. Maintenant, il avait une histoire."),
        "zh": ("我们在那儿跳舞的时候，她的一只高跟鞋掉进了水里。我跳下水，把它救了上来。", "我们本来有一部关于 Bar 25 的片子。现在它有了故事。")}),
    "I don’t have such a long beard": ("23 19:42", {
        "en": ("I don’t have such a long beard. I have a three-day beard.", "We had given the felt one Santa’s. It was 23 December."),
        "de": ("So einen langen Bart habe ich nicht. Ich habe einen Dreitagebart.", "Der aus Filz hatte den vom Weihnachtsmann. Es war der 23. Dezember."),
        "fr": ("Je n’ai pas une barbe aussi longue. J’ai une barbe de trois jours.", "Celui en feutre avait celle du père Noël. On était le 23 décembre."),
        "zh": ("我的胡子没那么长。我就三天没刮。", "毛毡做的那个，粘的是圣诞老人的胡子。那天是12月23日。")}),
    "There is still some noise": ("23 14:36", {
        "en": ("There is still some noise, or footsteps, or somebody snoring. Or somebody sniffing?", "It was in the recording. Nobody was in the recording."),
        "de": ("Da ist immer noch ein Geräusch, oder Schritte, oder jemand schnarcht. Oder zieht jemand die Nase hoch?", "Es war auf der Aufnahme. Auf der Aufnahme war niemand."),
        "fr": ("Il y a encore un bruit, ou des pas, ou quelqu’un qui ronfle. Ou quelqu’un qui renifle ?", "C’était dans l’enregistrement. Il n’y avait personne dans l’enregistrement."),
        "zh": ("还有杂音，像脚步声，又像有人打呼噜。要不就是有人在吸鼻子？", "声音在录音里。录音里没有人。")}),
}
# What the set stands on. Counted in our repository on the evening of 22 December 2026 (the laws on the 23rd: 306); 23 hours: from 20:34 on the 22nd until 19:38 on the 23rd.
GROUND = {
    "en": ("This was not one prompt. It was {his_messages}.", "Stay Close Until We See the Light is one chapter of the [Heinzel Universe]. From the first sentence to going online, the set itself took 23 hours. The universe took a month before that, day and night: 34 Heinzels with faces, habits and stories, 31 places, a band with an album, a blog that writes itself, the tools behind it all, and many thousands of decisions by Helmut, more than 300 of which became laws. Countless human hours and billions of tokens went into that groundwork.",
           "Type “make me a DJ set” into an AI and you get a DJ set. You do not get Guardrail."),
    "de": ("Das war nicht ein Prompt. Es waren {his_messages}.", "Stay Close Until We See the Light ist ein Kapitel des [Heinzel-Universums]. Das Set selbst hat vom ersten Satz bis ins Netz 23 Stunden gebraucht. Das Universum brauchte davor einen Monat, Tag und Nacht: 34 Heinzels mit Gesichtern, Eigenheiten und Geschichten, 31 Orte, eine Band mit einem Album, ein Blog, das sich selbst schreibt, die Werkzeuge hinter all dem und viele tausend Entscheidungen von Helmut, von denen mehr als 300 zu Gesetzen wurden. Unzählige Stunden Menschenarbeit und Milliarden Token stecken in diesem Fundament.",
           "Schreib einer KI „Mach mir ein DJ-Set“, und du bekommst ein DJ-Set. Guardrail bekommst du nicht."),
    "fr": ("Ce n’était pas un seul prompt. Il y en a eu {his_messages}.", "Stay Close Until We See the Light est un chapitre de [l’univers des Heinzels]. De la première phrase à la mise en ligne, le set lui-même a pris 23 heures. Avant cela, il a fallu un mois à l’univers, jour et nuit : 34 Heinzels avec leurs visages, leurs manies et leurs histoires, 31 lieux, un groupe avec un album, un blog qui s’écrit tout seul, les outils derrière tout ça, et des milliers et des milliers de décisions de Helmut, dont plus de 300 sont devenues des lois. Ces fondations ont coûté d’innombrables heures humaines et des milliards de tokens.",
           "Écris « fais-moi un DJ set » à une IA, et tu auras un DJ set. Tu n’auras pas Guardrail."),
    "zh": ("这不是一句提示词，是{his_messages}句。", "Stay Close Until We See the Light 是 [Heinzel 宇宙]的一章。从第一句话到上线，这套 set 本身只用了23个小时。在那之前，这个宇宙日夜不停地建了一个月：34个有面孔、有习惯、有故事的 Heinzel，31个地方，一支出过专辑的乐队，一个自己会写文章的博客，背后所有的工具，还有 Helmut 做过的成千上万个决定，其中300多个成了法律。打这个地基，用掉了人的无数个小时，还有几十亿个 token。",
           "对AI说一句“给我做一套 DJ set”，你会得到一套 DJ set。但你得不到 Guardrail。"),
}
# Every fact in here is public on our two sites already; nothing of the private Universe.
UNIVERSE = {
    "en": ("The Heinzel Universe", "There is a night shift. While you sleep, small felt people go to work: a bouncer, a baker, a tailor, a shuttle driver, and an old one who writes everything down. They live beside us in the years in which AI grows up, and they are on the same journey as everybody: to the singularity. A crab measures how worried one should be. A whale thinks it over.",
           "Some of it you can already visit: [hf|the blog they write at night], [shorts|their shorts], [lh|the band and its first album], and now these 14 nights. There is more, and there is an ending. It is written down. It is not on this page.",
           "In the old tale somebody spilled peas to catch a look at them. They were never seen again. So we are careful with the beans."),
    "de": ("Das Heinzel-Universum", "Es gibt eine Nachtschicht. Während du schläfst, gehen kleine Leute aus Filz zur Arbeit: ein Türsteher, ein Bäcker, jemand mit Schere und Maßband, ein Shuttlefahrer und ein Alter, der alles aufschreibt. Sie leben neben uns, in den Jahren, in denen KI erwachsen wird, und sie sind auf derselben Reise wie alle: zur Singularität. Eine Krabbe misst, wie viele Sorgen man sich machen sollte. Ein Wal denkt darüber nach.",
           "Manches kannst du schon besuchen: [hf|das Blog, das sie nachts schreiben], [shorts|ihre Shorts], [lh|die Band und ihr erstes Album], und jetzt diese 14 Nächte. Es gibt noch mehr, und es gibt ein Ende. Es ist aufgeschrieben. Auf dieser Seite steht es nicht.",
           "Im alten Märchen streute jemand Erbsen, um sie einmal zu sehen. Danach sah sie niemand mehr. Darum verraten wir hier nicht mehr."),
    "fr": ("L’univers des Heinzels", "Il y a une équipe de nuit. Pendant que tu dors, de petits personnages en feutre vont au travail : un videur, un boulanger, une couturière, un conducteur de navette, et un ancien qui note tout. Ils vivent à côté de nous, dans les années où l’IA devient adulte, et ils font le même voyage que tout le monde : vers la singularité. Un crabe mesure à quel point il faut s’inquiéter. Une baleine y réfléchit.",
           "Tu peux déjà en visiter une partie : [hf|le blog qu’ils écrivent la nuit], [shorts|leurs Shorts], [lh|le groupe et son premier album], et maintenant ces 14 nuits. Il y a autre chose, et il y a une fin. Elle est écrite. Elle n’est pas sur cette page.",
           "Dans le vieux conte, quelqu’un a semé des pois pour les apercevoir. On ne les a plus jamais revus. Alors nous ne vendons pas la mèche."),
    "zh": ("Heinzel 宇宙", "有一个夜班组。你睡着的时候，一群羊毛毡小人去上班：一个看门人，一个面包师，一个拿剪刀和皮尺的，一个摆渡车司机，还有一位把一切都记下来的老人。他们生活在我们身边，在AI长大的这些年里，和所有人走在同一条路上：通往奇点。一只螃蟹负责测量该有多担心。一头鲸鱼在慢慢想。",
           "有些地方你现在就能去：[hf|他们夜里写的博客]、[shorts|他们的 Shorts]、[lh|乐队和它的第一张专辑]，还有现在这14夜。还有更多，也有一个结局。它已经写好了。不在这一页上。",
           "老故事里，有人撒了一地豌豆，想偷看他们一眼。从此再没人见过他们。所以，我们就说到这里。"),
}
# One sentence of the encyclical, word for word from the Vatican's own text in each language (there is none in Chinese: ours, and it says so).
LETTER = "https://www.vatican.va/content/leo-xiv/{}/encyclicals/documents/20260515-magnifica-humanitas.html"
POPE = {
    "en": ("“Ours is the pressing duty to remain profoundly human.”", "Leo XIV, in his letter on AI, May 2026", "en"),
    "de": ("„... haben wir die dringende Pflicht, zutiefst menschlich zu bleiben“", "Leo XIV., in seinem Schreiben über KI, Mai 2026", "de"),
    "fr": ("« nous avons le devoir urgent de rester profondément humains »", "Léon XIV, dans sa lettre sur l’IA, mai 2026", "fr"),
    "zh": ("我们迫切的责任，是始终保有深厚的人性。", "利奥十四世，关于AI的通谕，2026年5月", "en"),
}
# Our letters have no sign for infinity: drawn here, as high and as strong as the figures beside it.
INFINITY = '<svg class="mk-inf" viewBox="0 0 50 30" role="img" aria-label="∞"><path d="M25 15C20.5 8 17 5.2 13 5.2a9.8 9.8 0 0 0 0 19.6C17 24.8 20.500 22 25 15S33 5.2 37 5.2a9.8 9.8 0 0 1 0 19.6C33 24.800 29.500 22 25 15Z"/></svg>'


OWN = ("about.css", "about.js", "machine.css", "machine.js")


def drawn(name):
    """A picture in the machine: Helmut from this folder, the small figures from the walls of the clubs."""
    return address(name) if (FILES / name).exists() else f"/assets/night/art/{name}{json.loads(os.environ.get('NIGHT_FACES', '{}')).get(name, '')}"


def clock_fr(time):
    """20:35 -> 20 h 35, as French writes the hour."""
    hours, _, minutes = time.partition(":")
    return f"{int(hours)}\u00a0h\u00a0{minutes}"


def when(lang, time):
    """The day beside the hour: the evening of the 22nd, and after midnight the 23rd."""
    day, _, time = time.rpartition(" ")  # "23 19:37": a day of its own
    day = day or (23 if time < "12:00" else 22)
    return {"en": f"{day} December, {time}", "de": f"{day}. Dezember, {time}", "fr": f"{day} décembre, {clock_fr(time)}", "zh": f"12月{day}日 {time}"}[lang]


def address(name):
    path = HERE / name if name in OWN else FILES / name
    return f"/about/{name}?v={hashlib.sha256(path.read_bytes()).hexdigest()[:8]}"


def install(out: Path) -> None:
    to = out / "about"
    to.mkdir(parents=True, exist_ok=True)
    for f in (*(HERE / x for x in OWN), *sorted(FILES.iterdir())):
        shutil.copy(f, to / f.name)


def img(name, w, h, alt="", css="", lazy=True, more=""):
    return f'<img{f" class={chr(34)}{css}{chr(34)}" if css else ""} src="{address(name)}"{more} width="{w}" height="{h}"{" loading=" + chr(34) + "lazy" + chr(34) if lazy else ""} decoding="async" alt="{esc(alt)}">'


def still(name, alt, sizes="(min-width: 900px) 664px, 100vw"):
    return img(f"{name}-720.webp", 1280, 720, alt, more=f' srcset="{address(name + "-720.webp")} 720w, {address(name + "-1280.webp")} 1280w" sizes="{sizes}"')


def wall(name, alt):
    """A picture as wide as the window; on a phone its tall form."""
    return (f'<picture><source media="(max-width: 599px)" srcset="{address(name + "-tall.webp")}" width="900" height="1125">'
            + img(f"{name}-1200.webp", 2000, 1125, alt, more=f' srcset="{address(name + "-1200.webp")} 1200w, {address(name + "-2000.webp")} 2000w" sizes="100vw"') + "</picture>")


def sound(w, name, *files):
    """Players of the browser; about.js makes one quiet button of each, and lets the two takes change places in the middle of a bar."""
    label = [w["raw"], w["done"]] if len(files) > 1 else [w["listen"].format(s=SECONDS[name])]
    buttons = "".join(f'<button type="button" aria-pressed="false" hidden><i class="mk-mark" aria-hidden="true"></i><span>{x}</span></button>' for x in label)
    return f'<div class="mk-sound" data-sound>{buttons}<i class="mk-run" aria-hidden="true"><b></b></i>' + "".join(f'<audio controls preload="none" src="{address(f + ".mp3")}" aria-label="{x}"></audio>' for f, x in zip(files, label)) + "</div>"


def small(n):
    file = "helmut.jpg" if n == "helmut" else f"avatar-{n}.webp"
    faces = json.loads(os.environ.get("NIGHT_FACES", "{}"))
    return f'<img class="mk-face" src="/assets/night/{file}{faces.get(file, "")}" width="48" height="48" loading="lazy" decoding="async" alt="{"Helmut" if n == "helmut" else ""}">'


def said(night, lang, n):
    """What a Heinzel says in its essay. A sentence that no longer stands there gives way to the line in authors.json."""
    who = night.authors["authors"][str(n)]
    essay = night.night["opening"] if not n else night.tracks[n - 1]["essay"]
    whole = essay.get("whole" if lang == "en" else f"whole_{lang}") or {"parts": []}
    flat = lambda x: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", x))).replace("'", "’").replace("\u202f", " ").replace("\u00a0", " ")  # noqa: E731
    text = flat(" ".join(x if isinstance(x, str) else " ".join(x) for _, x in whole["parts"]))
    line = SAID[lang][n]
    if missing := [x for x in line.split(" … ") if flat(x.strip()) not in text]:
        print(f"about {lang}: {who['name']} no longer says {missing}")
        return esc(who["role"][lang])
    end = "" if re.search(r"[.!?。！？]$", line) else " …" if lang != "zh" else "……"
    return esc(line.replace(" … ", "……") if lang == "zh" else line) + end


MARKS = {"en": "“”‘’", "de": "„“‚‘", "fr": "«»“”", "zh": "“”‘’"}


def his(lang, text, own=""):
    """What Helmut wrote to the Heinzels, in quotation marks; a quotation inside it takes the inner pair."""
    lang = "en" if own else lang  # not translated yet: it stands there in English
    a, b, c, d = MARKS[lang]
    gap = "\u202f" if lang == "fr" else ""
    inner = re.sub(rf"{a}\s?(.*?)\s?{b}", rf"{c}\1{d}", text)
    return f"{a}{gap}{inner}{gap}{b}"


def chat(who, text, css, lang_=""):
    whole = re.sub(r"(?<=\w-)(?=\w)", "\u2060", esc(text))  # "three-day" stays on one line
    return f'<div class="mk-say {css}"><p{lang_}>{small(who)}{whole.replace("∞", INFINITY)}</p></div>'


def moment(night, lang, w, start, show, face, log):
    time, q, a = log(start)
    b, w_ = night.base(lang), night.ui[lang]
    place = lambda n: night.place(night.tracks[n - 1], lang)  # noqa: E731
    media = ""
    if show == "first":
        media = f'<figure><a href="{b}1/">{still("film-1", w["alt"]["film-1"])}</a><figcaption>{w["first"].format(place=esc(place(1)))}</figcaption></figure>'
    elif show == "beach":
        media = f'<figure>{still("film-13", w["alt"]["film-13"])}{sound(w, "beach", "beach")}<figcaption>{w["beach"]}</figcaption></figure>'
    elif show == "good":
        sign, _, means, why = night.tracks[13]["sign"]
        end = "。" if lang == "zh" else "."
        media = (f'<figure class="mk-sign"><a href="{b}14/"><img src="/assets/night/art/14-front.webp" width="546" height="700" loading="lazy" decoding="async" alt="{sign}"></a>'
                 f'<figcaption><span lang="zh-Hant">{sign}</span>{"：" if lang == "zh" else " : " if lang == "fr" else ": "}{esc(means)}{end} {esc(why)}</figcaption></figure>')
    elif show == "and":
        media = f'<figure>{still("film-7", w["alt"]["film-7"])}{sound(w, "and", "and")}<figcaption>{w["and"].format(n=7, place=esc(place(7)))}</figcaption></figure>'
    elif show == "ten":
        media = f'<figure><a href="{b}2027/"><img src="/assets/night/art/x1-d.webp" width="1600" height="560" loading="lazy" decoding="async" alt="{esc(w["alt"]["strokes"])}"></a><figcaption><a href="{b}2027/">{w_["year_line"]}</a></figcaption></figure>'
    elif show == "gone":
        # page one of the booklet's versions 6 to 9 was headed "Your obituary" and spoke to the reader; its figures were invented (corrected on 25 December 2026)
        here = {"en": "Here stood “Your obituary”. It spoke to the reader, and every figure in it was invented.", "de": "Hier stand „Dein Nachruf“. Er sprach den Leser an, und jede Zahl darin war erfunden.",
                "fr": "Ici se trouvait « Ta nécrologie ». Elle s’adressait au lecteur, et tous les chiffres étaient inventés.", "zh": "这里原来是《你的讣告》。它是写给读者的，里面的数字全是编的。"}[lang]
        media = f'<figure><div class="mk-gone" aria-hidden="true"></div><figcaption>{here}</figcaption></figure>'
    elif show == "small":
        three = "".join(f'<img src="/assets/night/art/fig-{f}.webp" width="{x}" height="360" loading="lazy" decoding="async" alt="">' for f, x in (("broom", 211), ("glass", 190), ("plate", 308)))
        media = f'<div class="mk-small" role="img" aria-label="{esc(w["alt"]["small"])}">{three}</div>'
    elif show == "shoe":
        alt, later = {"en": ("Helmut in felt, with cap and sunglasses, comes up out of the river and holds up a red high heel.", "Bar 25, 96 minutes later."), "de": ("Helmut aus Filz, mit Kappe und Sonnenbrille, taucht aus dem Fluss auf und hält einen roten High Heel hoch.", "Bar 25, 96 Minuten später."),
                      "fr": ("Helmut en feutre, casquette et lunettes noires, sort de la rivière et brandit un talon haut rouge.", "Bar 25, 96 minutes plus tard."), "zh": ("毛毡做的 Helmut 戴着帽子和墨镜，从河里冒出来，手里举着一只红色高跟鞋。", "Bar 25，96分钟后。")}[lang]
        media = f'<figure><a href="{b}14/">{still("film-14", alt)}</a><figcaption><a href="{b}14/">{later}</a></figcaption></figure>'
    elif show == "shave":
        media = f'<figure class="mk-felt">{img("felt-helmut.webp", 900, 900, w["alt"]["felt"])}<figcaption>{w["shave"]}</figcaption></figure>'
    own = night.own(lang, q, a)
    said_ = chat("helmut", his(lang, q, own), "mk-q", own) + (chat(face, a, "mk-r", own) if face is not None else "")
    if show == "gone":  # he asked once more, three minutes later
        _, q2, a2 = log("Is that real data about me?")
        said_ += chat("helmut", his(lang, q2, own), "mk-q mk-q2", own) + chat(4, a2, "mk-r", own)
    if show == "good":
        words, source_, tongue = POPE[lang]
        said_ += (f'<div class="mk-pope"><time>{when(lang, "21:22")}</time><blockquote><p>{words}</p></blockquote><p class="mk-src"><a href="{LETTER.format(tongue)}" target="_blank" rel="noopener">{source_} ↗</a>'
                  + (" 我们的翻译" if lang == "zh" else "") + "</p></div>")
    return f'<li class="mk-g{" is-" + show if show else ""}{"" if media else " mk-alone"}"><div class="mk-said"><time>{when(lang, time)}</time>{said_}</div>{media}</li>'


def body(night, lang):  # the ids of its sections are PARTS
    w, w_, b = WORDS[lang], night.ui[lang], night.base(lang)
    texts, source = night.night, night.source
    join = "" if lang == "zh" else " "

    def log(start):
        if start in LATER:
            return LATER[start][0], *LATER[start][1][lang]
        time, q, answer = next(texts["made"][i] for i, x in enumerate(source["made"]) if x[1].startswith(start))
        q, answer = TIDIED.get(start, {}).get(lang, q), ANSWERS.get(start, {}).get(lang, answer)
        return time, q, answer

    # the questions with their answers; which is which, their English originals say
    asked, now = {}, None
    for (_, ref), (kind, x) in zip(source["site"]["about"], texts["site"]["about"], strict=True):
        if kind == "h":
            now = asked[ref] = [x, []]
        elif kind == "p" and not x.startswith("**"):
            now[1].append(x)

    # ----- one human, a great many Heinzels -----
    home = "" if lang == "en" else f"{lang}/"
    here = w["here"]
    for name, address_ in (("Latent Heinzels", f"https://latent-heinzels.com/{home}"), ("Hard Felt", f"https://hard-felt.com/{home}")):
        here = here.replace(f"[{name}]", f'<a href="{address_}" target="_blank" rel="noopener">{name}</a>')
    faces = json.loads(os.environ.get("NIGHT_FACES", "{}"))
    crowd = "".join(night.team(lang, n, f'<img src="/assets/night/avatar-{n}.webp{faces.get(f"avatar-{n}.webp", "")}" width="448" height="448" decoding="async" alt=""><b>{esc(night.authors["authors"][str(n)]["name"])} <i aria-hidden="true">↗</i></b>') for n in (3, 11, 0, 9, 6, 14, 12, 8, 2, 7, 5, 1, 10, 13))
    out = f'''<section class="mk-sky mk-first"><div class="mk-in"><h1><span>{w["h1"][0]}</span> <span>{w["h1"][1]}</span></h1>
<div class="mk-crowd"><figure>{img("helmut.webp", 220, 220, "Helmut", lazy=False)}<figcaption>Helmut</figcaption></figure><figure>{img("guardrail.webp", 220, 220, "Guardrail", lazy=False)}<figcaption>Guardrail</figcaption></figure>{crowd}</div>
<div class="mk-g mk-lead"><p>{w["tale"]}</p><p>{here}</p></div></div></section>
'''
    # ----- the evening -----
    moments, after = ("".join(moment(night, lang, w, *x, log) for x in some) for some in (MOMENTS, DAY))
    out += f'<section class="mk-night"><div class="mk-in"><h2 id="evening">{w["evening"]}</h2><p class="mk-sub"{night.own(lang, texts["made_head"])}>{esc(texts["made_head"])}</p><ol class="mk-log">{moments}</ol><h2 class="mk-day" id="day-after">{w["day"]}</h2><ol class="mk-log">{after}</ol></div></section>\n'

    # ----- who is who -----
    def cell(n):
        who, large = night.authors["authors"][str(n)], n == 4
        tags = " ".join(night.topics[str(n)][lang]) if n else "#2027"
        face = img(f"face-{n}.webp", 448 if large else 400, 448 if large else 400, "") + f'<b>{esc(who["name"])} <i aria-hidden="true">↗</i></b>'
        essay = f"{n}/#essay-{n}" if n else "2027/"
        return (f'<li{" class=" + chr(34) + "mk-door" + chr(34) if large else ""}>{night.team(lang, n, face)}'
                f'<p class="mk-self">{said(night, lang, n)}</p>{f"<p>{w['teller']}</p>" if large else ""}<p class="mk-tags"><a href="{b}{essay}">{esc(tags)}</a></p></li>')

    ground = [x.format(his_messages=counts()["his_messages"]) for x in GROUND[lang]]
    out += f'<section class="mk-sky mk-ground"><div class="mk-in"><h2 id="not-one-prompt">{ground[0]}</h2><p class="mk-sub">{re.sub(r"\[(.*?)\]", r'<a href="#universe">\1</a>', ground[1])}</p><p class="mk-large">{re.sub(r"DJ[- ][Ss]et", lambda m: f'<span class="mk-nb">{m[0]}</span>', ground[2])}</p></div></section>\n'
    out += f'''<section class="mk-wall" id="who-is-who"><div class="mk-on">{wall("row", w["alt"]["row"])}<div class="mk-in"><h2>{w["who"]}</h2><p class="mk-sub">{w["row"]}</p></div></div>
<div class="mk-in mk-class"><p class="mk-sub">{w["intro"]}</p><ol>{"".join(cell(n) for n in (4, 0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14))}</ol></div></section>
'''
    # ----- the Universe, as much of it as is public -----
    title_, night_, visit, peas = UNIVERSE[lang]
    machine = f'</div></section>\n{machine_.section(lang, drawn, counts() | {"shorts": sum(len(night.content(k).get("about") or []) for k in range(1, 15))})}\n<section class="mk-sky mk-universe mk-after"><div class="mk-in mk-g">'  # the drawing takes the whole width
    doors = {"hf": f"https://hard-felt.com/{home}", "shorts": f"https://hard-felt.com/{home}shorts/", "lh": f"https://latent-heinzels.com/{home}"}
    visit = re.sub(r"\[(\w+)\|(.*?)\]", lambda m: f'<a href="{doors[m[1]]}" target="_blank" rel="noopener">{m[2]}</a>', visit)
    out += f'<section class="mk-sky mk-universe" id="universe"><div class="mk-in mk-g"><h2>{title_}</h2><p>{night_}</p>{machine}<p class="mk-large">{peas}</p><p class="mk-visit">{visit}</p></div></section>\n'
    # ----- one track, from the idea to the Short -----
    pr = r'<p class="pr"><b>8 [^<]*</b><br><i>[^<]*</i> (.*?)<br><i>[^<]*</i> (.*?)</p>'
    music, picture = re.search(pr, source["making"]).groups()
    music_, picture_ = re.search(pr, texts["making"]).groups()
    prompt = lambda en, own, css="": f'<blockquote class="mk-prompt{css}"><p lang="en">{en}</p>' + (f"<p>{own}</p>" if own != en else "") + "</blockquote>"  # noqa: E731
    letter = texts["tracks"][7]["note"].split("\n\n")[:7]  # down to its PS
    films = [x for x in re.split(r'(?=<li id="short-|<li class="hf")', night.shorts(lang, 8)) if x.startswith('<li id="short-')]
    film = next((x for x in films if "Occupation?" in x), films[0] if films else "").split("</ul>")[0]
    step = lambda name, inside, css="": f'<li class="mk-g{css}"><h3>{name}</h3><div class="mk-step">{inside}</div></li>'  # noqa: E731
    own8 = night.own(lang, texts["tracks"][7]["note"])
    title = night.tracks[7]["title"]
    # the words this track was really made from (round eight, 23 December 2026)
    music = "deep minimal club techno, dry, hypnotic, rolling bass, one-chord groove, long low note, sparse dark stab, … sparse low voice, Berlin after-hours"
    music_ = {"en": music, "de": "tiefer, minimaler Club-Techno, trocken, hypnotisch, rollender Bass, ein einziger Akkord, ein langer tiefer Ton, selten ein kurzer, dunkler Akkord, … selten eine tiefe Stimme, Berliner After-Hour",
              "fr": "techno club deep et minimale, sèche, hypnotique, basse qui roule, groove sur un seul accord, une longue note grave, de rares accents sombres, … parfois une voix grave, after berlinois",
              "zh": "深沉极简的俱乐部 Techno，干，催眠，滚动的贝斯，只有一个和弦，一个长长的低音，稀疏的暗色短和弦，……偶尔一个低沉的人声，柏林夜店散场后的场子"}[lang]
    went, noise = log("No more Heinzels"), log("There is still some noise")
    out += f'''<section class="mk-night"><div class="mk-in"><h2 id="one-track">{w["track"]}</h2><p class="mk-sub"><a href="{b}8/" lang="en">{esc(title)}</a></p><ol class="mk-steps">
{step(w["idea"], f'<p>{w["idea_p"]}</p><div class="mk-two"><div class="mk-letter"{own8}>{"".join(f"<p>{esc(x)}</p>" for x in letter)}</div><a href="{b}8/"><img src="/assets/night/art/08-front.webp" width="546" height="700" loading="lazy" decoding="async" alt="{esc(title)}"></a></div>')}
{step(f"{w['prompt']} <small>{MORE[lang]['excerpt']}</small>", f'<p>{w["prompt_p"]}</p>{prompt(music, music_)}')}
{step(w["take"], f'<div class="mk-talk">{chat("helmut", his(lang, noise[1]), "mk-q")}{chat(1, noise[2], "mk-r")}</div>{sound(w, "take", "take-raw", "take-done")}<p>{w["take_p"]}</p><p>{w["mix"]}</p><p>{asked["Which AI made the music?"][1][2]}</p><p class="mk-go"><a href="{SOUNDCLOUD}" target="_blank" rel="noopener">{w["all"]}</a></p>')}
{step(w["film"], f'{prompt(picture, picture_, " mk-less")}<a href="{b}play/8/">{still("film-8", w["alt"]["film-8"], "(min-width: 900px) 1010px, 100vw")}</a><div class="mk-talk">{chat("helmut", his(lang, went[1]), "mk-q")}{chat(8, went[2], "mk-r")}</div><p>{film_p(lang)}</p>')}
{step(w["short"], f'<div class="mk-short"><div class="clips"><ul>{film}</ul></div><div><p>{w["short_p"]}</p><p class="mk-go"><a href="{b}8/">{w["whole"]}</a></p><p class="mk-go"><a href="{b}play/8/">{w["see"]}</a></p></div></div>' if film else "")}
</ol></div></section>
'''
    # ----- numbers: every AI is one hat, in rows of 87 or, on a phone, of 27 -----
    n_, m = counts(), MORE[lang]
    hats = ""
    for css, c in (("mk-broad", 87), ("mk-high", 27)):
        full, left = divmod(n_["agents"], c)
        r = full + bool(left)
        # Drawn hat by hat: Safari rounds the tile of a pattern to whole pixels, and at the end of the rows and in the last one stood half hats.
        hats += (f'<svg class="mk-hats {css}" viewBox="0 0 {c * 16} {r * 16}" aria-hidden="true"><defs><path id="hat-{css}" d="{hat_row(c)}"/></defs>'
                 + "".join(f'<use href="#hat-{css}"{f' y="{k * 16}"' if k else ""}/>' for k in range(full)) + (f'<path transform="translate(0 {full * 16})" d="{hat_row(left)}"/>' if left else "") + "</svg>")
    lines = -(-n_["songs"] // 37)
    bars = "".join(f'<path class="{css}" d="{"".join(f"M{i % 37 * 10 + 3} {i // 37 * 24 + 2}v18" for i in some)}"/>' for css, some in (("on", range(n_["songs_kept"])), ("", range(n_["songs_kept"], n_["songs"]))))
    big = lambda x: f'<b class="mk-big">{machine_.spoken(lang, x) if isinstance(x, int) else x}</b>'  # noqa: E731
    out += f'''<section class="mk-sky"><div class="mk-in"><h2 id="numbers">{w["numbers"]}</h2>
<div class="mk-g mk-one"><div>{big(1)}{small("helmut").replace(chr(34) + "Helmut" + chr(34), chr(34) * 2).replace("48", "64")}<p>{w["human"]}</p></div><div>{big(n_["agents"])}{hats}<p>{w["ais"]}</p></div></div>
<div class="mk-g mk-three"><div>{big(n_["songs"])}<svg viewBox="0 0 370 {lines * 24}" aria-hidden="true">{bars}</svg><p>{w["songs"].format(kept=n_["songs_kept"], work=n_["work"])}</p></div><div>{big(n_["pictures"])}<p>{w["pictures"].format(booked=n_["pictures_booked"])}</p></div><div>{big("WOW!")}<p>{w["wow"].format(n=n_["his_messages"])}</p></div></div>
<div class="mk-g mk-more"><div>{big(many(lang, n_["tokens"]))}<p>{m["tokens"].format(written=many(lang, n_["written"]))}</p></div><div class="mk-hearts" hidden><button class="love" type="button" aria-pressed="false" data-n="0" data-named><i class="heart" aria-hidden="true"></i><b class="mk-big"></b></button><p>{m["hearts"]}</p></div></div>
<p class="mk-note">{m["counted"].format(d=n_["day"], t=clock_fr(n_["clock"]) if lang == "fr" else n_["clock"])} <a href="{b}press/#numbers">{w["all_numbers"].replace(" ", chr(160))}</a></p></div></section>
'''
    # ----- good to know -----
    clubs = list(asked["Do the clubs know about this?"])
    if texts["links"].get("clubs_told"):
        clubs[1] = [re.sub(r"^\w+[.。]", esc(texts["links"]["clubs_told_text"]), clubs[1][0]), *clubs[1][1:]]
    bets = asked["What are the bets?"]
    settled = join.join(night.sentences(bets[1][1])[-2:])
    goat = ("；" if lang == "zh" else ", ").join(f'<a href="{esc(u)}" rel="noreferrer">{esc(x)}</a>' for x, u in texts["goat_sources"])
    making = night.no_ticket(lang, f"<main>{texts['making']}</main>")[6:-7]
    making_h, making = re.search(r"<summary>(.*?)</summary>(.*)</details>", making, flags=re.DOTALL).groups()
    row = lambda q, a, key="", own="": f'<details{f" id={chr(34)}{key}{chr(34)}" if key else ""}><summary>{q}</summary><div class="mk-a"{own}>{a}</div></details>'  # noqa: E731
    paras = lambda *x: "".join(f"<p>{y}</p>" for y in x)  # noqa: E731
    out += f'''<section class="mk-sky mk-know"><div class="mk-in mk-g"><h2 id="good-to-know">{w["ask"]}</h2><div class="mk-rows">
{row(esc(clubs[0]), paras(*clubs[1]))}
{row(esc(asked["Which AI made the music?"][0]), paras(*asked["Which AI made the music?"][1]))}
{row(esc(bets[0]), paras(bets[1][0], settled, f'<a href="{b}bets/" target="_blank">{w_["bets_h16"]}</a>'))}
{row(esc(asked["What is the Fire Goat?"][0] if "What is the Fire Goat?" in asked else next(x for (_, r), (k, x) in zip(source["site"]["about"], texts["site"]["about"]) if r == "What is the Fire Goat?")), night.paras(texts["goat"][1]) + paras(w_["goat_true"] + join + goat), "goat", night.own(lang, texts["goat"][1]))}
{row(w["keep"], paras(m["keep"]) + f'<p><button class="forget" type="button" hidden>{w_["forget"]}</button></p><p><a target="_blank" href="{b}privacy/">{m["change"]}</a></p>', "keep")}
{row(m["making"], making, "making", night.own(lang, "x" * 9) if making_h.startswith("The ") else "")}
</div></div></section>
'''
    # ----- the morning after -----
    press = f'<a target="_blank" href="{b}press/">{night.press_words[lang]["h"]}</a>' if lang in night.press_words else ""
    out += f'''<section class="mk-end"><div class="mk-on">{wall("table", w["alt"]["table"])}<div class="mk-in"><p class="mk-last">{"<br>".join(esc(x) for x in night.sentences(texts["afterword"]))}</p></div></div>
<div class="mk-in mk-g"><p class="mk-chair">{w["chair"]}</p><p><span>{w["write"]}</span> <a href="mailto:{MAIL}">{MAIL}</a></p><p>{press}</p></div></section>
'''
    return f'<div class="mk stop" id="about" data-n="0" data-stop="about">\n{out}</div>\n'


# Every section of the page has an address of its own, to be shared (the owner, 23 December 2026: "the sections on the about page should have their own urls as well so we can share, e.g. the awesome diagram"):
# /making-of/diagram/. The same page, opened there, with a title and a picture of its own; for search engines it stays one page.
PARTS = ("evening", "day-after", "not-one-prompt", "who-is-who", "universe", "diagram", "one-track", "numbers", "good-to-know")
DIAGRAM = {"en": ("How the machine works", "One human, a great many Heinzels, three Macs: how a sentence becomes a night. The whole machine in one drawing."), "de": ("So arbeitet die Maschine", "Ein Mensch, sehr viele Heinzels, drei Macs: wie aus einem Satz eine Nacht wird. Die ganze Maschine in einer Zeichnung."),
           "fr": ("Comment marche la machine", "Un humain, une foule de Heinzels, trois Mac : comment une phrase devient une nuit. Toute la machine en un dessin."), "zh": ("这台机器怎么运转", "一个人，一大群 Heinzel，三台 Mac：一句话怎样变成一个夜晚。整台机器，一张图。")}


def parts(night, lang):
    """The sections by their addresses: heading and line for a link in a messenger."""
    w, end = WORDS[lang], {"en": "The making of Stay Close Until We See the Light", "de": "Making-of Stay Close Until We See the Light", "fr": "Le making-of de Stay Close Until We See the Light", "zh": "Stay Close Until We See the Light 幕后"}[lang]
    plain = lambda x: re.sub(r"\[(?:\w+\|)?(.*?)\]", r"\1", re.sub(r"<[^>]+>", "", x))  # noqa: E731
    first = lambda x: " ".join(night.sentences(plain(x))[:2]) if lang != "zh" else "".join(night.sentences(plain(x))[:2])  # noqa: E731
    of = {"evening": (w["evening"], night.night["made_head"]), "day-after": (w["day"], LATER["When we were dancing there"][1][lang][0]), "not-one-prompt": (GROUND[lang][0].format(his_messages=counts()["his_messages"]), first(GROUND[lang][1])), "who-is-who": (w["who"], w["intro"]),
          "universe": (UNIVERSE[lang][0], first(UNIVERSE[lang][1])), "diagram": DIAGRAM[lang], "one-track": (w["track"], w["idea_p"]), "numbers": (w["numbers"], f'{machine_.spoken(lang, counts()["agents"])} {plain(w["ais"])}'), "good-to-know": (w["ask"], w["tale"])}
    return {k: (f"{of[k][0]} · {end}", plain(of[k][1])) for k in PARTS}


def hat_row(count: int) -> str:
    """So many hats beside each other, 16 apart, as one path."""
    def beside(k):
        turn = iter(range(10**6))  # x, y, x, y ...
        return re.sub(r"[\d.]+", lambda m: f"{float(m[0]) + (0 if next(turn) % 2 else 16 * k):.1f}".removesuffix(".0"), HAT)
    return "".join(beside(k) for k in range(count))


HAT = "M2.5 13.2C4.6 10.6 5.6 6.4 7.4 3.2 8.5 1.3 11.6 1 12.6 2.9 13.2 4.1 12.3 5.2 11.3 4.7 10.8 4.4 11 3.9 10.5 3.7 9.8 3.5 9.7 4.6 9.9 5.6 10.4 8.6 11.6 11.4 13.5 13.2 10 14.4 6 14.4 2.5 13.2Z"


def page(night, lang, part=""):
    title, line = parts(night, lang)[part] if part else night.preview(lang, "about")
    head = night.head(lang, f"about/{part}/" if part else "about/", title, line, f"assets/night/card-making-{part}.jpg" if part else "assets/night/card-0.jpg").replace(
        "</head>", f'<link rel="stylesheet" href="{address("about.css")}">\n<script src="{address("about.js")}" defer></script>\n<link rel="stylesheet" href="{address("machine.css")}">\n<script src="{address("machine.js")}" defer></script>\n</head>')
    return "".join([head, '<body class="calm" data-n="0" data-start="about" data-only="about">\n', re.sub(r'<p class="n-draft">.*?</p>\n', "", night.top(lang)).replace('href="#list"', 'href="#main"'), '<main id="main">\n', body(night, lang), "</main>\n",
                    night.foot(lang), night.view(lang), night.bar(lang, "about", 0), "</body>\n</html>\n"])
