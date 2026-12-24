"""The Heinzel Universe as one machine in cross-section, for /about/. Drawn by hand on a grid: T holds the words, WIDE and TALL the pipes with their corners,
wide() and tall() the rooms. Every pipe names what it joins, so a part can light its whole way. Two layers: the drawing, which never moves, and above
it what turns and flows (machine.js moves it by the beat). What stands in {braces} is counted at the build (about.py: numbers.json, loc.json, media.json, graph.json); the numbers
of the canon were counted on 23 December 2026. NOTES says under the drawing what each part really is. What is sealed in the
story is sealed here: black bars, one shut door, no hint."""

import html
import math
import re

esc = lambda text: html.escape(str(text), quote=True)  # noqa: E731
LANG = ("en", "de", "fr", "zh")
HAT = "M2.5 13.2C4.6 10.6 5.6 6.4 7.4 3.2 8.5 1.3 11.6 1 12.6 2.9 13.2 4.1 12.3 5.2 11.3 4.7 10.8 4.4 11 3.9 10.5 3.7 9.8 3.5 9.7 4.6 9.9 5.6 10.4 8.6 11.6 11.4 13.5 13.2 10 14.4 6 14.4 2.5 13.2Z"

# The words on the machine: en, de, fr, zh. | begins a new line, # is a black bar.
T = {
    "fig": ("Fig. 1. The Heinzel Universe, cut open.", "Fig. 1. Das Heinzel-Universum, aufgeschnitten.", "Fig. 1. L’univers des Heinzels, en coupe.", "图1：Heinzel 宇宙剖面图"),
    "scale": ("Not to scale. Nothing is.", "Nicht maßstäblich. Wie alles.", "Pas à l’échelle. Rien ne l’est.", "比例不准。什么都不准。"),
    "ideas": ("Ideas, unsorted", "Ideen, unsortiert", "Idées, en vrac", "点子，没整理"),
    "sieve": ("Sieve, coarse", "Sieb, grob", "Tamis, large", "筛子，粗孔"),
    "helmut": ("Helmut",) * 4,
    "human": ("The only|human", "Der einzige|Mensch", "Le seul|humain", "唯一的|人类"),
    "human1": ("The only human", "Der einzige Mensch", "Le seul humain", "唯一的人类"),
    "yes": ("Yes", "Ja", "Oui", "行"),
    "no": ("No", "Nein", "Non", "不行"),
    "notyet": ("Not yet", "Noch nicht", "Pas encore", "再等等"),
    "likeso": ("Like so ...", "Eher so ...", "Plutôt comme ça…", "这样吧……"),
    "brain": ("Helmut’s brain (squishy)", "Helmuts Gehirn (matschig)", "Le cerveau de Helmut (mou)", "Helmut 的大脑（软乎乎）"),
    "racks": ("Data center (rented)", "Rechenzentrum (gemietet)", "Centre de données (loué)", "数据中心（租的）"),
    "doubt": ("Doubt (recirculating)", "Zweifel (im Umlauf)", "Doute (en circuit fermé)", "怀疑（循环使用）"),
    "bin": ("Bin (full)", "Tonne (voll)", "Poubelle (pleine)", "垃圾桶（满）"),
    "tool": ("The tool", "Das Werkzeug", "L’outil", "工具"),
    "lines": ("lines of code", "Zeilen Code", "lignes de code", "行代码"),
    "lines_n": ("{code} lines of code", "{code} Zeilen Code", "{code} lignes de code", "{code}行代码"),
    "files": ("{files} files", "{files} Dateien", "{files} fichiers", "{files}个文件"),
    "tests": ("{tests} tests", "{tests} Tests", "{tests} tests", "{tests}项测试"),
    "otto": ("Do not touch.|Otto.", "Finger weg.|Otto.", "Pas touche.|Otto.", "别碰。|Otto"),
    "canon": ("The canon", "Der Kanon", "Le canon", "正典"),
    "graph_s": ("a graph, growing fast", "Graph, wächst schnell", "graphe, il pousse vite", "图谱，长得很快"),
    "graph": ("a graph, growing fast", "ein Graph, wächst schnell", "un graphe, il pousse vite", "一张图谱，长得很快"),
    "heinzels": ("34 Heinzels", "34 Heinzels", "34 Heinzels", "34个 Heinzel"),
    "places": ("31 places", "31 Orte", "31 lieux", "31个地方"),
    "scenes": ("106 scenes", "106 Szenen", "106 scènes", "106个场景"),
    "events": ("224 events", "224 Ereignisse", "224 événements", "224个事件"),
    "threads": ("17 storylines", "17 Handlungsfäden", "17 fils d’intrigue", "17条故事线"),
    "tangled": ("(tangled)", "(verknotet)", "(emmêlés)", "（打结了）"),
    "tea": ("Tea", "Tee", "Thé", "茶"),
    "patience": ("Patience", "Geduld", "Patience", "耐心"),
    "clock": ("8 jobs, by the clock", "8 Aufträge, nach der Uhr", "8 tâches, à l’heure dite", "8项定时任务"),
    "agents": ("22 instructions for agents", "22 Anleitungen für Agenten", "22 consignes pour agents", "给智能体的22份说明"),
    "ending": ("The ending.|Not on this page.", "Das Ende.|Nicht auf dieser Seite.", "La fin.|Pas sur cette page.", "结局。|不在这一页。"),
    "knock": ("Knocking|does not help.", "Klopfen|hilft nicht.", "Frapper|ne sert à rien.", "敲门|没用。"),
    "decisions": ("{laws} laws", "{laws} Gesetze", "{laws} lois", "{laws}条法律"),
    "written": ("the ones that lasted", "was gehalten hat", "celles qui ont tenu", "活下来的决定"),
    "room": ("Room of ######", "Kammer der ####", "Chambre des ###", "######之室"),
    "ask": ("Ask about ####: no.", "Nach #### fragen: nein.", "Sur ##### ? Non.", "关于####：别问。"),
    "engines": ("8 engines for pictures,|music and films", "8 Maschinen für Bilder,|Musik und Filme", "8 moteurs : images,|musique et films", "8台引擎：|图片、音乐、影片"),
    "engines_s": ("8 engines", "8 Maschinen", "8 moteurs", "8台引擎"),
    "smoke": ("Burnt adjectives", "Verbrannte Adjektive", "Adjectifs brûlés", "烧掉的形容词"),
    "stories": ("Stories", "Geschichten", "Histoires", "故事"),
    "holes": ("Holes, mended", "Löcher, gestopft", "Trous, reprisés", "漏洞，补好了"),
    "essays": ("Essays", "Essays", "Essais", "文章"),
    "commas": ("Commas, loose", "Kommas, lose", "Virgules, en vrac", "逗号，散装"),
    "pictures": ("Pictures", "Bilder", "Images", "图片"),
    "fingers": ("Fingers: recount", "Finger: zählen!", "Doigts : recompte", "手指：再数数"),
    "films": ("Films", "Filme", "Films", "影片"),
    "again": ("Once more", "Noch einmal", "Encore une fois", "再来一遍"),
    "music": ("Music", "Musik", "Musique", "音乐"),
    "kick": ("Kick. Stand back.", "Kick. Abstand.", "Kick. Recule.", "底鼓。退后。"),
    "shorts": ("Shorts",) * 4,
    "cut": ("Cut here", "Hier schneiden", "Coupe ici", "从这里剪"),
    "translations": ("Translations", "Übersetzungen", "Traductions", "翻译"),
    "untrans": ("Untranslatable:", "Unübersetzbar:", "Intraduisible :", "译不了的："),
    "en": ("EN",) * 4, "de": ("DE",) * 4, "fr": ("FR",) * 4, "zh": ("中",) * 4,
    "judges": ("Two judges in a box", "Zwei Richter, eine Loge", "Deux juges, une loge", "包厢里的两位评委"),
    "precision": ("Precision",) * 4, "recall": ("Recall",) * 4,
    "applause": ("Applause (unused)", "Applaus (unbenutzt)", "Bravos (inutilisés)", "掌声（没用过）"),
    "checks": ("Checks", "Prüfungen", "Contrôles", "检查"),
    "worry": ("Worried?|Ask the crab.", "Sorgen?|Frag die Krabbe.", "Inquiet ?|Vois le crabe.", "担心？|问螃蟹。"),
    "whale": ("The whale, thinking", "Der Wal denkt nach", "La baleine réfléchit", "鲸鱼在想"),
    "guardrail": ("Guardrail",) * 4,
    "door": ("The only|door", "Die einzige|Tür", "La seule|porte", "唯一的|门"),
    "nights": ("14 nights", "14 Nächte", "14 nuits", "14个夜晚"),
    "you": ("You are here", "Du bist hier", "Tu es ici", "你在这里"),
    "band": ("A band", "Eine Band", "Un groupe", "一支乐队"),
    "farm": ("3 Macs", "3 Macs", "3 Mac", "3台 Mac"),
    "shaders": ("Shaders (homemade)", "Shader (Eigenbau)", "Shaders (maison)", "着色器（自制）"),  # if a finished film of this set is made with Blender: "Shaders, Blender" (see film_p in about.py)
    "perfilm": ("One program per film", "Ein Programm pro Film", "Un programme par film", "一部影片一个程序"),
    "signs": ("Signs", "Zeichen", "Signes", "汉字"),
    "browser": ("Your browser|paints them live.", "Dein Browser|malt sie live.", "Ton navigateur|les peint en direct.", "你的浏览器|当场画。"),
    "blog": ("A blog", "Ein Blog", "Un blog", "一个博客"),
}

NOT_PUBLIC = ("Not public.", "Nicht öffentlich.", "Pas public.", "不公开。")
# What a part really is: one sentence, its real figures (a number, or the name of one counted at the build), and whether anybody may see it.
NOTES = {
    "ideas": (("One sentence from a brain, many from a data center. Most of them do not get far.", "Ein Satz aus einem Gehirn, viele aus einem Rechenzentrum. Die meisten kommen nicht weit.", "Une phrase d’un cerveau, beaucoup d’un centre de données. La plupart ne vont pas loin.", "一句来自大脑，很多句来自数据中心。大多数走不了多远。"),
              [("his_words", ("words typed by Helmut for this set", "Wörter hat Helmut für dieses Set getippt", "mots tapés par Helmut pour ce set", "个词，是 Helmut 为这套 set 打的"))], 0),
    "lever": (("The only human in here. His four answers: yes, no, not yet and like so.", "Der einzige Mensch hier drin. Seine vier Antworten: ja, nein, noch nicht und eher so.", "Le seul humain là-dedans. Ses quatre réponses : oui, non, pas encore et plutôt comme ça.", "这里唯一的人类。他有四种回答：行，不行，再等等，这样吧。"),
              [("1", ("human", "Mensch", "humain", "个人类")), ("his_messages", ("messages from him for this set", "Nachrichten von ihm für dieses Set", "messages de lui pour ce set", "条消息，他为这套 set 发的")), ("his_questions", ("of them with a question mark", "davon mit Fragezeichen", "avec un point d’interrogation", "条带着问号"))], 0),
    "decisions": (("Helmut decides many times a minute. What is meant to last becomes a law, and it is read again before the work begins.", "Helmut entscheidet zigmal in der Minute. Was halten soll, wird Gesetz, und das wird jedes Mal wieder gelesen, bevor die Arbeit anfängt.", "Helmut décide plusieurs fois par minute. Ce qui doit durer devient une loi, et on la relit avant que le travail commence.", "Helmut 一分钟要做好多个决定。想让它一直算数的，就立成法律，每次开工前都要重读一遍。"),
                  [("laws", ("laws", "Gesetze", "lois", "条法律"))], 1),
    "canon": (("What is true about a Heinzel stands here. No story may contradict it.", "Was über einen Heinzel wahr ist, steht hier. Keine Geschichte darf dem widersprechen.", "Ce qui est vrai d’un Heinzel est écrit ici. Aucune histoire n’a le droit de le contredire.", "关于 Heinzel 的真事都写在这里。哪个故事都不许和它矛盾。"),
              [("34", ("Heinzels", "Heinzels", "Heinzels", "个 Heinzel")), ("31", ("places", "Orte", "lieux", "个地方")), ("106", ("scenes", "Szenen", "scènes", "个场景")), ("17", ("storylines", "Handlungsfäden", "fils d’intrigue", "条故事线")), ("224", ("events", "Ereignisse", "événements", "个事件")),
               ("links", ("links between them,", "Verbindungen dazwischen,", "liens entre eux,", "条连线，")), ("links_before", ("nine days earlier", "neun Tage davor", "neuf jours plus tôt", "是九天前的数"))], 1),
    "ending": (("It is written down. It is not on this page.", "Es ist aufgeschrieben. Es steht nicht auf dieser Seite.", "Elle est écrite. Elle n’est pas sur cette page.", "它已经写好了。不在这一页上。"),
               [("1", ("ending", "Ende", "fin", "个结局"))], 1),
    "tool": (("All of this is real: the programs that keep the whole thing running.", "Das alles ist echt: die Programme, die das Ganze am Laufen halten.", "Tout cela est réel : les programmes qui font tourner l’ensemble.", "这些全是真的：让这一切运转起来的程序。"), "table", 0),
    "clock": (("Eight jobs begin by themselves, day and night. Each reads its instructions first.", "Acht Aufträge fangen von selbst an, Tag und Nacht. Jeder liest zuerst seine Anleitung.", "Huit tâches démarrent toutes seules, jour et nuit. Chacune lit d’abord sa consigne.", "八项任务不分昼夜自己开始。每一项都先读自己的说明。"),
              [("8", ("jobs", "Aufträge", "tâches", "项任务")), ("22", ("instructions for agents", "Anleitungen für Agenten", "consignes pour agents", "份给智能体的说明"))], 1),
    "tea": (("The boiler is made up. So far the tool runs without tea.", "Der Kessel ist erfunden. Bis jetzt läuft das Werkzeug ohne Tee.", "La chaudière est inventée. Jusqu’ici, l’outil marche sans thé.", "锅炉是编的。到目前为止，工具不喝茶也能转。"), [("0", ("boilers", "Kessel", "chaudière", "个锅炉"))], 0),
    "engines": (("Pictures, sounds and films come out of here raw. The work starts after that.", "Bilder, Töne und Filme kommen hier roh heraus. Danach fängt die Arbeit an.", "Images, sons et films sortent d’ici bruts. Le travail commence après.", "图片、声音和影片从这里出来时都是毛坯。活儿从那以后才开始。"),
                [("8", ("engines", "Maschinen", "moteurs", "台引擎")), ("pictures", ("pictures for this set", "Bilder für dieses Set", "images pour ce set", "张图片，为这套 set 做的")), ("songs", ("songs for this set", "Songs für dieses Set", "chansons pour ce set", "首歌，为这套 set 做的"))], 1),
    "stories": (("One night, one story. If it has a hole, it is mended, not hidden.", "Eine Nacht, eine Geschichte. Hat sie ein Loch, wird es gestopft, nicht versteckt.", "Une nuit, une histoire. Si elle a un trou, on le reprise, on ne le cache pas.", "一个夜晚，一个故事。有漏洞就补上，不藏起来。"),
                [("14", ("stories in this set", "Geschichten in diesem Set", "histoires dans ce set", "个故事，在这套 set 里")), ("words_stories", ("words", "Wörter", "mots", "个词"))], 0),
    "essays": (("Every sentence of an essay is checked against its source here.", "Jeder Satz eines Essays wird hier an seiner Quelle geprüft.", "Chaque phrase d’un essai est vérifiée ici à sa source.", "文章里的每一句话，都在这里和出处核对。"),
               [("15", ("essays in this set", "Essays in diesem Set", "essais dans ce set", "篇文章，在这套 set 里")), ("words_essays", ("words", "Wörter", "mots", "个词"))], 0),
    "pictures": (("Most pictures are drawn many times. Somebody counts the fingers.", "Die meisten Bilder werden viele Male gezeichnet. Jemand zählt die Finger.", "La plupart des images sont dessinées bien des fois. Quelqu’un compte les doigts.", "大多数图片都要画很多次。总得有人数手指。"),
                 [("pictures", ("pictures for this set", "Bilder für dieses Set", "images pour ce set", "张图片，为这套 set 画的")), ("pictures_booked", ("have a name in our books", "haben einen Namen in unseren Büchern", "ont un nom dans nos registres", "张在我们的册子里有名字"))], 0),
    "films": (("Still pictures learn to dance here, always on the beat. If it is not right: once more.", "Hier lernen stehende Bilder tanzen, immer im Takt. Stimmt etwas nicht: noch einmal.", "Ici, des images fixes apprennent à danser, toujours en rythme. Si ça ne va pas : encore une fois.", "静止的图片在这里学跳舞，始终踩着拍子。不对，就再来一遍。"),
              [("films", ("films, one for each night", "Filme, einer für jede Nacht", "films, un pour chaque nuit", "部影片，每个夜晚一部"))], 0),
    "farm": (("Our AIs write a program for each film, for that one film only. 3 Macs work it out, frame by frame.", "Unsere KIs schreiben für jeden Film ein Programm, nur für diesen einen. 3 Macs rechnen den Film aus, Bild für Bild.", "Nos IA écrivent un programme par film, et il ne sert qu’à celui-là. 3 Mac calculent le film, image par image.", "我们的AI为每部影片写一个程序，只给那一部用。3台 Mac 把它一帧一帧算出来。"),
             [("3", ("Macs", "Macs", "Mac", "台 Mac")), ("films", ("programs, one per film", "Programme, eins pro Film", "programmes, un par film", "个程序，一部影片一个")), ("24", ("frames for every second", "Bilder pro Sekunde", "images par seconde", "帧，才够一秒"))], 1),
    "signs": (("The painted sign at the beginning is not a film. Your own browser draws it while you look.", "Das gemalte Zeichen am Anfang ist kein Film. Dein eigener Browser malt es, während du hinschaust.", "Le signe peint du début n’est pas un film. C’est ton navigateur qui le peint, pendant que tu regardes.", "开头那个画出来的汉字不是影片。是你自己的浏览器，当着你的面现画的。"),
              [("14", ("signs, one before each film", "Zeichen, eins vor jedem Film", "signes, un avant chaque film", "个汉字，每部影片前面一个")), ("0", ("of them are films", "davon sind Filme", "film dans le lot", "个是影片"))], 0),
    "music": (("A song is made many times over. Most takes end in the bin.", "Ein Song entsteht viele Male. Die meisten Takes landen in der Tonne.", "Une chanson est refaite bien des fois. La plupart des prises finissent à la poubelle.", "一首歌要做很多遍。大多数版本都进了垃圾桶。"),
              [("songs", ("songs made for this set", "Songs für dieses Set gemacht", "chansons faites pour ce set", "首歌，为这套 set 做的")), ("songs_kept", ("kept", "behalten", "gardées", "首留下了"))], 0),
    "shorts": (("Upright, short, and over before the tea is cold.", "Hochkant, kurz und vorbei, bevor der Tee kalt ist.", "À la verticale, brefs, et finis avant que le thé soit froid.", "竖着的，短短的，茶还没凉就放完了。"),
               [("shorts", ("shorts beside these nights", "Shorts neben diesen Nächten", "shorts à côté de ces nuits", "条 Shorts，陪着这些夜晚"))], 0),
    "translations": (("Everything is written once more in each language, not only swapped word for word.", "Alles wird in jeder Sprache noch einmal geschrieben, nicht nur Wort für Wort getauscht.", "Tout est réécrit dans chaque langue, pas seulement traduit mot à mot.", "每种语言都重新写一遍，不是一个词换一个词。"),
                     [("4", ("languages", "Sprachen", "langues", "种语言"))], 0),
    "judges": (("Every essay goes past two judges. If they are not content, it goes back.", "Jeder Essay muss an zwei Richtern vorbei. Sind sie nicht zufrieden, geht er zurück.", "Chaque essai passe devant deux juges. S’ils ne sont pas contents, il repart.", "每篇文章都要过两位评委这一关。他们不满意，就退回去。"),
               [("2", ("judges, both of them AIs", "Richter, beide KIs", "juges, tous deux des IA", "位评委，都是AI"))], 0),
    "checks": (("Whatever claims something has to prove it here. The crab only measures the worry.", "Was etwas behauptet, muss es hier beweisen. Die Krabbe misst nur die Sorge.", "Ce qui affirme quelque chose doit le prouver ici. Le crabe ne mesure que l’inquiétude.", "谁说了什么，都要在这里拿出证据。螃蟹只负责测量担心。"),
               [("claims_checked", ("claims checked in the essays of this set", "Behauptungen in den Essays dieses Sets geprüft", "affirmations vérifiées dans les essais de ce set", "条说法，在这套 set 的文章里核对过")), ("must_fixes", ("had to be mended", "mussten geflickt werden", "ont dû être reprises", "条必须修改"))], 0),
    "gate": (("First the checks, then Guardrail. There is no other way out.", "Erst die Prüfungen, dann Guardrail. Einen anderen Ausgang gibt es nicht.", "D’abord les contrôles, puis Guardrail. Il n’y a pas d’autre sortie.", "先过检查，再过 Guardrail。没有别的出口。"),
             [("1", ("door", "Tür", "porte", "扇门"))], 0),
    "bin": (("What was thrown away. It comes back as doubt, and doubt is useful.", "Was weggeworfen wurde. Es kommt als Zweifel zurück, und Zweifel ist nützlich.", "Ce qui a été jeté. Cela revient sous forme de doute, et le doute est utile.", "被扔掉的东西。它们会变成怀疑流回来，而怀疑是有用的。"),
            [("songs_binned", ("songs of this set are in it", "Songs dieses Sets liegen drin", "chansons de ce set sont dedans", "首这套 set 的歌在里面"))], 1),
    "whale": (("The whale is made up, like everybody in here except one.", "Der Wal ist erfunden, wie alle hier drin außer einem.", "La baleine est inventée, comme tout le monde ici sauf un.", "鲸鱼是编的，和这里所有人一样，只有一个例外。"), [("1", ("whale", "Wal", "baleine", "头鲸鱼"))], 0),
}
_GIT = "https://github.com/helmut-hoffer-von-ankershoffen/"
# The programs behind it: the name in loc.json, what it is called, what it is, where one can read it.
PROGRAMS = (
    ("hz", ("hz",) * 4, ("the helpers’ own software", "die eigene Software der Helfer", "le logiciel des assistants", "帮手们自己的软件"), _GIT + "heinzel"),
    ("hz plugins", ("hz plugins", "hz-Plugins", "plugins hz", "hz 插件"), ("what one can plug into it", "was man dazustecken kann", "ce qu’on peut y brancher", "可以加装在上面的部件"), _GIT + "heinzel-plugins"),
    ("sm", ("sm",) * 4, ("the helmsman that steers the agents", "der Steuermann, der die Agenten lenkt", "le timonier qui dirige les agents", "给智能体掌舵的舵手"), _GIT + "steuermaschine"),
    ("hm", ("hm",) * 4, ("the media workshop. Not public. It knows the ending.", "die Medienwerkstatt. Nicht öffentlich. Sie kennt das Ende.", "l’atelier des médias. Pas public. Il connaît la fin.", "媒体工坊。不公开。它知道结局。"), ""),
    ("Hard Felt", ("Hard Felt",) * 4, ("the blog", "das Blog", "le blog", "博客"), _GIT + "heinzel-hard-felt"),
    ("the set and the band site", ("Stay Close Until We See the Light",) * 4, ("this set and the band’s site", "dieses Set und die Seite der Band", "ce set et le site du groupe", "这套 set 和乐队的网站"), _GIT + "latentheinzels"),
    ("films and music", ("Films, music", "Filme, Musik", "Films, musique", "影片和音乐"), ("the programs that drew the films and mixed the music", "die Programme, die die Filme gezeichnet und die Musik gemischt haben", "les programmes qui ont dessiné les films et mixé la musique", "画影片、做混音的程序"), ""),
)
HEADS = (("lines of code", "Zeilen Code", "lignes de code", "代码行"), ("lines of tests", "Zeilen Tests", "lignes de tests", "测试行"), ("tests", "Tests", "tests", "测试"))
SUM = ("All together", "Alles zusammen", "Le tout", "合计")
COUNTED = ("Counted on {day} December 2026 in {files} files, without blank lines, generated code and code by others.", "Gezählt am {day}. Dezember 2026 in {files} Dateien, ohne Leerzeilen, erzeugten und fremden Code.", "Compté le {day} décembre 2026 dans {files} fichiers, sans lignes vides, code généré ni code d’autrui.", "统计于2026年12月{day}日，共{files}个文件，不含空行、自动生成的代码和别人的代码。")
MEDIA = (("Pictures, films, sounds", "{films} films, {sounds} sounds, {pictures} pictures and single frames", "{bytes} bytes"), ("Bilder, Filme, Töne", "{films} Filme, {sounds} Töne, {pictures} Bilder und Einzelbilder", "{bytes} Bytes"),
         ("Images, films, sons", "{films} films, {sounds} sons, {pictures} images et photogrammes", "{bytes} octets"), ("图片、影片、声音", "{films}部影片，{sounds}段声音，{pictures}张图片和单帧画面", "{bytes}字节"))  # media.json, rounded
COPIES = ("Media without copies.", "Medien ohne Kopien.", "Médias sans les copies.", "媒体文件不含副本。")
HOLD = ("Click to hold it, then the links are yours.", "Klick hält es fest, dann gehören die Links dir.", "Clique pour garder la fiche ouverte, et les liens sont à toi.", "点一下就能固定住，然后可以点链接。")
LIST = ("What is real in it", "Was daran echt ist", "Ce qui est réel là-dedans", "哪些是真的")
CLOSE = ("Let go", "Loslassen", "Lâcher", "放开")
NAME = {"lever": "helmut", "ending": "ending", "gate": "guardrail"}  # otherwise the label of the same name
SAY = ("From an idea to a song, a film, an essay, a short: follow the orange.", "Von der Idee zum Song, zum Film, zum Essay, zum Short: immer dem Orange nach.", "D’une idée à une chanson, un film, un essai, un short : suis le trait orange.", "从一个点子到一首歌、一部影片、一篇文章、一条 Shorts：跟着橙色走。")
POINT = ("Point at a part and its way lights up.", "Zeig auf ein Teil, und sein Weg leuchtet.", "Montre une pièce, et son chemin s’allume.", "指一个部件，它的整条路就会亮起来。")
TAP = ("Tap a part and its way lights up.", "Tipp auf ein Teil, und sein Weg leuchtet.", "Touche une pièce, et son chemin s’allume.", "点一个部件，它的整条路就会亮起来。")
ALT = ("The Heinzel Universe, drawn as one enormous machine in cross-section, half factory, half circuit diagram. At the top left sits one creature of two halves, a soft brain and a rented data center, grown together by cables; from both, ideas drip into a funnel. The only human, Helmut, stands small at one lever. Pipes run past {laws} laws to the canon with 34 Heinzels, 31 places, 106 scenes, 17 storylines and 224 events, on to the workshops for stories, essays, pictures, music, films and shorts, then through translations into four languages, two judges and the checks to the only door, where Guardrail stands. Under the factory roof 3 Macs draw the films, each with a program of its own. Outside wait a blog, a band, shorts, 14 nights and a browser that paints the signs itself. What was thrown away runs back to the beginning as doubt. In the middle is a sealed chamber with light in its small window. On its plate: The ending. Not on this page.",
       "Das Heinzel-Universum, gezeichnet als eine riesige Maschine im Querschnitt, halb Fabrik, halb Schaltplan. Oben links sitzt ein Wesen aus zwei Hälften, ein weiches Gehirn und ein gemietetes Rechenzentrum, mit Kabeln zusammengewachsen; aus beiden tropfen Ideen in einen Trichter. Der einzige Mensch, Helmut, steht klein an einem Hebel. Rohre führen vorbei an {laws} Gesetzen zum Kanon mit 34 Heinzels, 31 Orten, 106 Szenen, 17 Handlungsfäden und 224 Ereignissen, weiter zu den Werkstätten für Geschichten, Essays, Bilder, Musik, Filme und Shorts, dann durch Übersetzungen in vier Sprachen, zwei Richter und die Prüfungen zur einzigen Tür, an der Guardrail steht. Unter dem Fabrikdach zeichnen 3 Macs die Filme, jeden mit einem eigenen Programm. Draußen warten ein Blog, eine Band, Shorts, 14 Nächte und ein Browser, der die Zeichen selbst malt. Was weggeworfen wurde, läuft als Zweifel zurück an den Anfang. In der Mitte ist eine versiegelte Kammer, in ihrem kleinen Fenster brennt Licht. Auf dem Schild steht: Das Ende. Nicht auf dieser Seite.",
       "L’univers des Heinzels, dessiné comme une immense machine en coupe, moitié usine, moitié schéma électrique. En haut à gauche, une créature en deux moitiés, un cerveau mou et un centre de données loué, soudés par des câbles ; des deux, des idées gouttent dans un entonnoir. Le seul humain, Helmut, se tient tout petit à un levier. Des tuyaux passent devant {laws} lois, puis par le canon avec 34 Heinzels, 31 lieux, 106 scènes, 17 fils d’intrigue et 224 événements, vont aux ateliers des histoires, des essais, des images, de la musique, des films et des shorts, puis traversent les traductions en quatre langues, deux juges et les contrôles jusqu’à la seule porte, où se tient Guardrail. Sous le toit de l’usine, 3 Macs dessinent les films, chacun avec son propre programme. Dehors attendent un blog, un groupe, des shorts, 14 nuits et un navigateur qui peint lui-même les signes. Ce qui a été jeté revient au début sous forme de doute. Au milieu, une chambre scellée, avec de la lumière à sa petite fenêtre. Sur sa plaque : La fin. Pas sur cette page.",
       "Heinzel 宇宙，画成一台巨大机器的剖面图，一半是工厂，一半是电路图。左上角坐着一个由两半长成的家伙：一半是软软的大脑，一半是租来的数据中心，用电缆长在一起；点子从两边滴进漏斗。唯一的人类 Helmut 小小地站在一根拉杆旁。管道经过{laws}条法律，通到正典：34个 Heinzel、31个地方、106个场景、17条故事线、224个事件；再通到故事、文章、图片、音乐、影片和 Shorts 的工坊，然后经过四种语言的翻译、两位评委和检查，来到唯一的门，Guardrail 站在那里。工厂屋顶下，3台 Mac 在画影片，每部影片都有自己的程序。外面等着一个博客、一支乐队、Shorts、14个夜晚，还有一个自己画汉字的浏览器。被扔掉的东西变成怀疑，流回起点。正中间是一间封死的密室，小窗里亮着灯。牌子上写着：结局。不在这一页。")

# The pipes: name -> (from, to, corners). One is drawn over the next where they cross, like in a real cellar.
_story = [(712, 602), (907, 602), (907, 478), (1057, 478)]
_rise = [(1426, 834), (1433, 834)]
WIDE = {
    "drop": ("ideas", "lever", [(190, 238), (190, 300)]),
    "yes": ("lever", "decisions", [(254, 474), (277, 474), (277, 703), (624, 703)]),
    "file": ("decisions", "canon", [(624, 688), (540, 688), (540, 674)]),
    "sealed": ("canon", "ending", [(578, 416), (642, 416)]),
    "d_canon": ("tool", "canon", [(438, 292), (438, 322)]),
    "d_clock": ("clock", "tool", [(622, 160), (578, 160)]),
    "d_tool": ("tool", "engines", [(578, 256), (922, 256)]),
    "steam": ("tea", "engines", [(404, 754), (404, 731), (600, 731), (600, 853), (891, 853), (891, 275), (922, 275)]),
    "raw_pictures": ("engines", "pictures", [(1043, 282), (1043, 566), (1030, 566)]),
    "raw_films": ("engines", "films", [(1043, 282), (1043, 594), (1070, 594)]),
    "d_prog": ("clock", "farm", [(878, 94), (922, 94)]),
    "frames": ("farm", "films", [(1178, 40), (1191, 40), (1191, 176), (1205, 176), (1205, 473), (1150, 473), (1150, 498)]),
    "raw_music": ("engines", "music", [(1043, 282), (1043, 760), (1030, 760)]),
    "raw_shorts": ("engines", "shorts", [(1043, 282), (1043, 784), (1070, 784)]),
    "to_stories": ("canon", "stories", _story + [(1057, 388), (1030, 388)]),
    "to_essays": ("canon", "essays", _story + [(1057, 412), (1070, 412)]),
    "to_pictures": ("canon", "pictures", _story + [(1057, 542), (1030, 542)]),
    "to_films": ("canon", "films", _story + [(1057, 556), (1070, 556)]),
    "to_music": ("canon", "music", _story + [(1057, 736), (1030, 736)]),
    "to_shorts": ("canon", "shorts", _story + [(1057, 748), (1070, 748)]),
    "belt1": ("stories essays", "translations", [(1176, 453), (1192, 453), (1192, 227), (1220, 227)]),
    "belt2": ("pictures films", "translations", [(1176, 645), (1192, 645), (1192, 227), (1220, 227)]),
    "belt3": ("music shorts", "translations", [(1176, 835), (1192, 835), (1192, 227), (1220, 227)]),
    "t_en": ("translations", "judges", [(1238, 269), (1238, 318)]),
    "t_de": ("translations", "judges", [(1278, 269), (1278, 318)]),
    "t_fr": ("translations", "judges", [(1318, 269), (1318, 318)]),
    "t_zh": ("translations", "judges", [(1358, 269), (1358, 318)]),
    "verdict": ("judges", "checks", [(1357, 494), (1357, 534)]),
    "stamp": ("checks", "gate", [(1340, 662), (1236, 662), (1236, 712)]),
    "think": ("whale", "checks", [(1374, 104), (1409, 104), (1409, 604), (1376, 604)]),
    "back": ("judges", "bin", [(1220, 488), (1205, 488), (1205, 866), (172, 866), (172, 706), (112, 706), (112, 722)]),
    "stale": ("bin", "doubt", [(80, 742), (80, 606)]),
    "doubt": ("doubt", "ideas", [(100, 590), (116, 590), (116, 614), (136, 614), (136, 568), (156, 568), (156, 614), (176, 614), (176, 568), (196, 568), (196, 614), (216, 614), (216, 568), (236, 568),
                                 (236, 614), (252, 614), (252, 548), (50, 548), (50, 574), (14, 574), (14, 60), (79, 60)]),
    "out_signs": ("gate", "signs", _rise + [(1433, 232), (1462, 232)]),
    "out_nights": ("gate", "nights", _rise + [(1433, 372), (1462, 372)]),
    "out_band": ("gate", "band", _rise + [(1433, 500), (1462, 500)]),
    "out_blog": ("gate", "blog", _rise + [(1433, 634), (1462, 634)]),
    "out_shorts": ("gate", "out_s", _rise + [(1433, 774), (1462, 774)]),
}
_main = [(286, 340), (286, 651)]
TALL = {
    "drop": ("ideas", "lever", [(148, 120), (148, 154)]),
    "yes": ("lever", "decisions", [(166, 236), (166, 263)]),
    "file": ("decisions", "canon", [(174, 300), (194, 300)]),
    "sealed": ("canon", "ending", [(222, 340), (222, 352), (195, 352), (195, 386)]),
    "d_canon": ("tool", "canon", [(300, 140), (300, 164)]),
    "steam": ("tea", "farm", [(36, 528), (36, 554)]),
    "frames": ("farm", "films", [(212, 632), (212, 670)]),
    "raw": ("engines", "shorts", [(352, 622), (352, 670)]),
    "to_essays": ("canon", "essays", _main + [(62, 651), (62, 670)]),
    "to_music": ("canon", "music", _main + [(150, 651), (150, 670)]),
    "to_films": ("canon", "films", _main + [(239, 651), (239, 670)]),
    "to_shorts": ("canon", "shorts", _main + [(328, 651), (328, 670)]),
    "t_en": ("essays music films shorts", "judges", [(214, 780), (214, 822)]),
    "t_de": ("essays music films shorts", "judges", [(254, 780), (254, 822)]),
    "t_fr": ("essays music films shorts", "judges", [(294, 780), (294, 822)]),
    "t_zh": ("essays music films shorts", "judges", [(334, 780), (334, 822)]),
    "verdict": ("judges", "checks", [(194, 846), (151, 846), (151, 858)]),
    "stamp": ("checks", "gate", [(151, 922), (151, 952)]),
    "back": ("judges", "bin", [(226, 922), (226, 972)]),
    "doubt": ("bin", "ideas", [(358, 1000), (385, 1000), (385, 18), (144, 18), (144, 30)]),
    "out_blog": ("gate", "blog", [(56, 1050), (56, 1084)]),
    "out_band": ("gate", "band", [(56, 1050), (56, 1068), (149, 1068), (149, 1084)]),
    "out_shorts": ("gate", "out_s", [(56, 1050), (56, 1068), (241, 1068), (241, 1084)]),
    "out_nights": ("gate", "nights", [(56, 1050), (56, 1068), (334, 1068), (334, 1084)]),
    "out_signs": ("gate", "signs", [(56, 1050), (56, 1068), (6, 1068), (6, 1185), (20, 1185)]),
}
DRIVE = {"d_canon", "d_clock", "d_prog", "d_tool", "steam", "raw", "raw_pictures", "raw_films", "raw_music", "raw_shorts", "think"}  # what drives; the rest is what flows
VALVES = {"yes": ((277, 590, 0), (420, 703, 1)), "back": ((420, 866, 1), (1040, 866, 1)), "doubt": ((14, 330, 0),), "steam": ((891, 740, 0),), "d_tool": ((680, 256, 1), (830, 256, 1)), "think": ((1409, 330, 0),), "to_stories": ((820, 602, 1),)}
ENDS = {"stories": {"out_nights", "out_shorts"}, "pictures": {"out_nights", "out_shorts", "out_blog"}, "essays": {"out_blog"}, "music": {"out_band", "out_nights"}, "films": {"out_nights", "out_signs"}, "farm": {"out_nights"}, "shorts": {"out_shorts"}}
OPEN = {"back", "stale", "doubt"}  # the way of a good idea does not go through the bin


def way(pipes, part):
    """Up to the idea and down to the street, along what flows; a part that drives lights what it drives, down to the street."""
    if part == "bin":
        return {"back", "stale", "doubt", "verdict"} & set(pipes) - {"verdict"}
    if part in ("tea", "whale"):
        return {e for e, (a, _, _) in pipes.items() if a == part}
    if part == "ending":
        up = way(pipes, "canon")
        return {"sealed"} | {e for e in up if e in ("drop", "yes", "file")}
    if part == "signs":  # they come out of the films' workshop, but nobody has to work them out beforehand
        return way(pipes, "films") - {"out_nights", "frames"}
    starts_drive = part in ("tool", "engines", "clock")
    down, at, seen = set(), [part], set()
    while at:
        here = at.pop()
        for name, (a, b, _) in pipes.items():
            if here in a.split() and name not in OPEN and name != "sealed" and name not in seen and (name not in DRIVE or starts_drive):
                seen.add(name)
                down.add(name)
                at.append(b)
    up, at = set(), [part]
    while at and not starts_drive:
        here = at.pop()
        for name, (a, b, _) in pipes.items():
            if here == b and name not in DRIVE and name not in OPEN and name not in up:
                up.add(name)
                at += a.split()
    if part in ENDS:
        down = {e for e in down if not e.startswith("out_") or e in ENDS[part]}
    return down | up


# ----- the pen ---------------------------------------------------------------------------------------------------

def n_(x):
    text = f"{x:.1f}".removesuffix(".0")
    return "0" if text in ("-0", "0") else text.replace("0.", ".", 1) if abs(x) < 1 else text


def seg(*points, shut=False):
    return "M" + "L".join(f"{n_(x)} {n_(y)}" for x, y in points) + ("Z" if shut else "")


line = lambda a, b, c, d: seg((a, b), (c, d))  # noqa: E731
box = lambda x, y, w, h: f"M{n_(x)} {n_(y)}h{n_(w)}v{n_(h)}h{n_(-w)}Z"  # noqa: E731
ring = lambda x, y, r: f"M{n_(x - r)} {n_(y)}a{n_(r)} {n_(r)} 0 1 0 {n_(2 * r)} 0a{n_(r)} {n_(r)} 0 1 0 {n_(-2 * r)} 0Z"  # noqa: E731
at = lambda x, y, r, deg: (x + r * math.cos(math.radians(deg)), y + r * math.sin(math.radians(deg)))  # noqa: E731


def arc(x, y, r, a, b):
    (x1, y1), (x2, y2) = at(x, y, r, a), at(x, y, r, b)
    return f"M{n_(x1)} {n_(y1)}A{n_(r)} {n_(r)} 0 {int(abs(b - a) > 180)} {int(b > a)} {n_(x2)} {n_(y2)}"


def soft(x, y, w, h, r):
    return f"M{n_(x + r)} {n_(y)}h{n_(w - 2 * r)}q{r} 0 {r} {r}v{n_(h - 2 * r)}q0 {r} {-r} {r}h{n_(2 * r - w)}q{-r} 0 {-r} {-r}v{n_(2 * r - h)}q0 {-r} {r} {-r}Z"


def shape(d, x, y, s=1.0, sx=None):
    """A small figure, given in M, L, C and Z with whole pairs, put where it belongs."""
    sx = s if sx is None else sx
    return re.sub(r"(-?[\d.]+)[ ,](-?[\d.]+)", lambda m: f"{n_(x + float(m[1]) * sx)} {n_(y + float(m[2]) * s)}", d)


def rounded(points, r=9):
    out = f"M{n_(points[0][0])} {n_(points[0][1])}"
    for (ax, ay), (bx, by), (cx, cy) in zip(points, points[1:], points[2:]):
        a, c = math.dist((ax, ay), (bx, by)), math.dist((bx, by), (cx, cy))
        k = min(r, a / 2, c / 2)
        out += f"L{n_(bx + (ax - bx) * k / a)} {n_(by + (ay - by) * k / a)}Q{n_(bx)} {n_(by)} {n_(bx + (cx - bx) * k / c)} {n_(by + (cy - by) * k / c)}"
    return out + f"L{n_(points[-1][0])} {n_(points[-1][1])}"


def lower(d, by):
    """The same path further down: only what is given from the corner of the sheet moves (capital letters)."""
    def one(m):
        if m[1] not in "MLCQVA":
            return m[0]
        numbers = [float(x) for x in re.findall(r"-?\d*\.?\d+", m[2])]
        ys = {"V": lambda k: True, "A": lambda k: k % 7 == 6}.get(m[1], lambda k: k % 2)
        return m[1] + " ".join(n_(x + by if ys(k) else x) for k, x in enumerate(numbers))
    return re.sub(r"([A-Za-z])([^A-Za-z]*)", one, d)


def gear(r, teeth, turn=0.0, h=3.4, spokes=5, hub=.22):
    """Round the origin; r is where two gears meet."""
    out, p = [], 360 / teeth
    for k in range(teeth):
        a = k * p + turn
        out += [at(0, 0, r - h, a - p * .30), at(0, 0, r + h * .8, a - p * .15), at(0, 0, r + h * .8, a + p * .15), at(0, 0, r - h, a + p * .30)]
    d = seg(*out, shut=True)
    if spokes:
        d += ring(0, 0, r * hub) + ring(0, 0, r * .72) + "".join(seg(at(0, 0, r * hub, i * 360 / spokes + turn), at(0, 0, r * .72, i * 360 / spokes + turn)) for i in range(spokes))
    return d


def meets(theta, teeth, others):
    """How far a gear is turned so that its gap takes the tooth of the ring it meets at theta."""
    f = (theta / (360 / teeth)) % 1
    return theta + 180 - ((.5 - f) % 1) * 360 / others


class Sheet:
    def __init__(self, lang, w, h, pipes, images, gap, n, top):
        self.i, self.w, self.h, self.pipes, self.images, self.n, self.top = LANG.index(lang), w, h, pipes, images, n, top  # top: how much sky there is above the zero
        self.still, self.words, self.moving, self.areas = [], [], [], []
        self.part, self.gap = "", gap
        self.down = 0  # everything drawn from here on lies so much further down

    def d(self, css, *paths):
        """Paths of one kind in one element; those with a ground (capital letters) lie one over the other and stay apart."""
        paths = "".join(paths)
        if self.down:
            paths = lower(paths, self.down)
        if self.still and self.still[-1][:2] == [self.part, css] and css.islower():
            self.still[-1][2] += paths
        else:
            self.still.append([self.part, css, paths])

    def hatch(self, *points):
        """The cut wall. (No path: the sheet's own rule would take its ground away.)"""
        key = f"ma-cut-{self.w}"
        self.still.append(["", "", f'<defs><pattern id="{key}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path class="z" d="M3 0V6"/></pattern></defs>'
                           f'<polygon points="{" ".join(f"{x},{y}" for x, y in points)}" fill="url(#{key})"/>'])

    def niche(self, x, y, w, h, css="Q"):
        """A lit place in the dark, so that a dark coat can be seen."""
        self.d(css, f"M{n_(x)} {n_(y + h)}V{n_(y + w / 2)}A{n_(w / 2)} {n_(w / 2)} 0 0 1 {n_(x + w)} {n_(y + w / 2)}V{n_(y + h)}Z")

    def image(self, name, x, y, w, h, clip=""):
        self.still.append([self.part, "", f'<image href="{self.images(name)}" x="{n_(x)}" y="{n_(y + self.down)}" width="{n_(w)}" height="{n_(h)}"{clip}/>'])

    def t(self, key, x, y, css="t", side="", step=17):
        lines = T[key][self.i].format(**self.n).split("|")
        y += self.down
        size = {"t": 16, "h": 19, "H": 25}.get(css.split()[0], 12)
        def bars(x_):  # a black bar where a word was
            return re.sub("#+", lambda m: f'<tspan class="bar">{"█" * len(m[0])}</tspan>', esc(x_))
        inner = bars(lines[0]) if len(lines) == 1 else "".join(f'<tspan x="{n_(x)}" y="{n_(y + k * step)}">{bars(one)}</tspan>' for k, one in enumerate(lines))
        self.words.append(f'<text class="{css}{" " + side if side else ""}" data-p="{self.part}" data-t="{key}" x="{n_(x)}" y="{n_(y)}">{inner}</text>')
        return size

    def num(self, text, x, y, css="t"):
        self.words.append(f'<text class="{css} m" data-p="{self.part}" x="{n_(x)}" y="{n_(y)}">{text}</text>')

    def turns(self, x, y, path, teeth, way_=1, css="a"):
        """One tooth further with every beat."""
        self.moving.append(f'<g data-p="{self.part}" transform="translate({n_(x)} {n_(y + self.down)})"><path class="{css}" data-turn="{n_(way_ * 360 / teeth)}" d="{path}"/></g>')

    def rivets(self, x, y, x2, y2, n, r=1.1):
        self.d("f", *(ring(x + (x2 - x) * k / (n - 1), y + (y2 - y) * k / (n - 1), r) for k in range(n)))

    def room(self, x, y, w, h):
        self.d("R", box(x, y, w, h))
        self.d("c", box(x + 3.5, y + 3.5, w - 7, h - 7))

    def dial(self, x, y, r, deg, n=9):
        self.d("A", ring(x, y, r))
        self.d("b", *(seg(at(x, y, r * .74, 150 + k * 240 / (n - 1)), at(x, y, r * .9, 150 + k * 240 / (n - 1))) for k in range(n)))
        self.d("oo", seg(at(x, y, r * .2, deg + 180), at(x, y, r * .68, deg)))
        self.d("f", ring(x, y, max(1.6, r * .09)))

    def lay(self, width, flange, only=None):
        """The pipes: a wall, the inside, a collar at both ends, and what flows in them."""
        for name, (a, b, points) in self.pipes.items():
            path = rounded(points, 9 if self.w > 400 else 5)
            collars = ""
            for (x, y), (x2, y2) in ((points[0], points[1]), (points[-1], points[-2])):
                k = 5 / max(math.dist((x, y), (x2, y2)), 1)
                mx, my = x + (x2 - x) * k, y + (y2 - y) * k
                collars += box(mx - 2, my - flange / 2, 4, flange) if abs(y2 - y) < 1 else box(mx - flange / 2, my - 2, flange, 4)
            for x, y, flat in VALVES.get(name, ()) if self.w > 400 else ():
                q = lambda u, v: (x + u, y + v) if flat else (x + v, y + u)  # noqa: E731
                collars += seg(q(-11, -7), q(-11, 7), q(11, -7), q(11, 7), shut=True) + ring(x, y, 4) + seg(q(0, -4), q(0, -11)) + seg(q(-6, -11), q(6, -11))
            self.still.append(["", "", f'<g class="pp{" dr" if name in DRIVE else ""}" data-e="{name}"><path class="p1" d="{path}"/><path class="p2" d="{path}"/><path class="A" d="{collars}"/></g>'])
            self.moving.append(f'<path class="fl{" dr" if name in DRIVE else ""}" data-e="{name}" d="{path}"/>')

    def hot(self, part, *boxes):
        edges = way(self.pipes, part)
        parts = {part} | {p for e in edges for p in (*(self.pipes[e][0].split() if len(self.pipes[e][0].split()) == 1 else ()), self.pipes[e][1])}
        for names in ({"stories", "essays"}, {"pictures", "films"}, {"music", "shorts"}, {"essays", "music", "films", "shorts"}):  # beside a workshop its neighbours stay dark
            if part in names:
                parts -= names - {part}
        name = T[NAME.get(part, part)][self.i].replace("|", " ")
        areas = "".join(f'<rect x="{x}" y="{y}" width="{w}" height="{h}"/>' for x, y, w, h in boxes)
        self.areas.append(f'<g class="hot" data-hot="{part}" data-on="{" ".join(sorted(edges))}" data-with="{" ".join(sorted(parts))}" data-name="{esc(name)}">{areas}</g>')

    def svg(self, css):
        body, part = [], ""
        for p, c, x in self.still:
            if p != part:
                body.append(("</g>" if part else "") + (f'<g data-p="{p}">' if p else ""))
                part = p
            body.append(f'<path class="{c}" d="{x}"/>' if c else x)
        body = "".join(body) + ("</g>" if part else "")
        size = f'viewBox="0 {-self.top} {self.w} {self.h + self.top}" width="{self.w}" height="{self.h + self.top}"'
        return (f'<div class="ma-sheet {css}"><svg class="ma-still" {size} role="img" aria-label="{esc(ALT[self.i].replace("{laws}", self.n["laws"]))}">{body}<g class="ma-words">{"".join(self.words)}</g></svg>'
                f'<svg class="ma-moves" {size} data-gap="{self.gap}">{"".join(self.moving)}<g class="ma-hot">{"".join(self.areas)}</g></svg></div>')


# ----- the parts, each drawn at any size --------------------------------------------------------------------------

def funnel(s, x1, x2, y, n1, n2, y2, neck):
    s.d("A", seg((x1, y), (n1, y2), (n1, neck), (n2, neck), (n2, y2), (x2, y), shut=True))
    e = (x2 - x1) * .045
    s.d("A", f"M{x1} {y}C{x1} {n_(y - e)} {x2} {n_(y - e)} {x2} {y}C{x2} {n_(y + e)} {x1} {n_(y + e)} {x1} {y}Z")
    k = lambda f: (x1 + (n1 - x1) * f, x2 + (n2 - x2) * f, y + (y2 - y) * f)  # noqa: E731
    for f in (.62, .86):
        a, b, h = k(f)
        s.d("b", line(a, h, b, h))
    a, b, h = k(.74)
    s.rivets(a + 6, h, b - 6, h, 7)


BRAIN = ("M130 6C118 -4 100 -3 92 5C82 -4 64 0 59 11C46 5 31 12 30 25C16 25 6 37 10 50C0 57 1 73 13 78C12 91 26 100 39 95C46 106 64 108 72 99C82 109 101 108 107 98C114 104 124 104 130 100"
         "C142 94 141 82 133 76C146 70 146 58 134 52C147 46 145 32 133 27C143 20 140 10 130 6Z")
FOLDS = ("M59 11C66 16 68 24 62 30C56 36 46 32 44 38", "M92 5C90 14 98 18 96 27C94 36 82 34 80 42C78 50 88 52 94 48", "M30 25C36 29 37 37 31 42C25 47 17 44 14 51", "M10 50C22 54 30 60 40 54C50 48 58 50 62 57C66 64 60 72 52 70",
         "M13 78C22 74 30 68 38 74C46 78 44 87 52 89", "M72 99C70 90 76 84 84 84C92 84 96 78 92 70C88 62 78 66 72 70", "M107 98C104 90 108 84 116 82C124 80 128 74 124 66", "M133 27C124 32 112 28 110 36C108 44 118 48 116 56C114 64 104 60 100 58", "M112 6C108 13 114 19 122 18",
         "M70 14C76 18 78 24 74 30", "M24 62C30 66 32 70 28 76", "M56 82C60 80 64 80 66 84")


def creature(s, x, y, z):
    """Left a brain, the only soft thing in the whole drawing; right the racks. They have grown together. The racks go down in steps where a brain goes round."""
    edge, bottom = x + 130 * z, y + 107 * z
    lights = [[], [], [], []]
    for k, (down, off) in enumerate(((0, 0), (9, 43), (28, 86))):
        rx, ry, w = edge + off * z, y + down * z, 41 * z
        s.d("A", box(rx, ry, w, bottom - ry))
        rows = 9 - k
        rh = (bottom - ry - 5 * z) / rows
        for r in range(rows):
            uy = ry + 3 * z + r * rh
            s.d("b", box(rx + 3 * z, uy, w - 6 * z, rh - 2.2 * z))
            s.d("c", *(line(rx + (22 + 3.4 * j) * z, uy + 2.4 * z, rx + (22 + 3.4 * j) * z, uy + rh - 4.6 * z) for j in range(5)))
            for j in range(3):
                lights[(r * 5 + j * 3 + k * 7) % 4].append(ring(rx + (7.4 + 5 * j) * z, uy + (rh - 2.2 * z) / 2, 1.35 * z))
    s.moving += [f'<g data-p="{s.part}"><path class="{"o" if k < 3 else "f"}" data-blink="{k}" d="{"".join(one)}"/></g>' for k, one in enumerate(lights)]
    s.moving.append(f'<g data-p="{s.part}"><g data-quiver="{n_(x + 75 * z)} {n_(bottom)}"><path class="B" d="{shape(BRAIN, x, y, z)}"/><path class="F" d="{"".join(shape(one, x, y, z) for one in FOLDS)}"/></g></g>')
    for k in range(7):  # what holds them together
        (ax, ay), (bx, by) = (edge + (24 + 6 * (k % 3)) * z, y + (14 + 12.6 * k) * z), (x + (88 + (k * 19) % 30) * z, y + (17 + 12 * k) * z)
        s.moving.append(f'<g data-p="{s.part}"><path class="{"oo" if k % 2 else "a"}" d="M{n_(ax)} {n_(ay)}C{n_(ax - 8 * z)} {n_(ay + 17 * z)} {n_(bx + 20 * z)} {n_(by - 15 * z)} {n_(bx)} {n_(by)}"/><path class="{"L" if k % 2 else "f"}" d="{ring(bx, by, 2.1 * z)}{ring(ax, ay, 1.8 * z)}"/></g>')
    return edge, bottom


def drips(s, wet, dry, y, z, fall):
    """Ideas: drops from the brain, square ones from the data center."""
    s.moving.append(f'<g data-p="{s.part}"><g data-fall="{fall}">' + "".join(f'<path class="o" d="{shape("M0 -6C3 -1 4 1 4 3C4 8 -4 8 -4 3C-4 1 -3 -1 0 -6Z", a, y + b, z)}"/>' for a, b in wet)
                    + "".join(f'<path class="o" d="{box(a - 3 * z, y + b - 3 * z, 6 * z, 6 * z)}"/>' for a, b in dry) + "</g></g>")


def sieve(s, x, y, r):
    s.d("A", ring(x, y, r))
    s.d("b", ring(x, y, r * .84))
    for k, q in ((8, .62), (5, .34)):
        s.d("c", *(ring(*at(x, y, r * q, i * 360 / k + k * 7), r * .085) for i in range(k)))


def crowd(s, x, y, w, h, cols, rows, n, css="b"):
    """So many small hats, each in its drawer."""
    cw, ch = w / cols, h / rows
    s.d("c", *(box(x + k % cols * cw, y + k // cols * ch, cw - 1.6, ch - 1.6) for k in range(n)))
    z = min(cw, ch) * .74
    s.d("f", *(shape(HAT, x + k % cols * cw + (cw - 1.6 - z) / 2, y + k // cols * ch + (ch - 1.6 - z) / 2, z / 16) for k in range(n)))


def pins(s, x, y, w, n, z=1.0):
    step = w / n
    hill = lambda k: 6 * math.sin(k * .55) + 4 * math.sin(k * 1.31 + 1)  # noqa: E731
    s.d("b", "M" + "L".join(f"{n_(x + (k + .5) * step)} {n_(y + hill(k) * z)}" for k in range(n)))
    s.d("a", *(line(x + (k + .5) * step, y + hill(k) * z, x + (k + .5) * step, y + hill(k) * z - 9 * z) for k in range(n)))
    s.d("f", *(ring(x + (k + .5) * step, y + hill(k) * z - 11 * z, 2.3 * z) for k in range(n)))


def strip(s, x, y, w, h, n, rows):
    cols, rh = n // rows, h / rows
    cw = w / cols
    for r in range(rows):
        s.d("A", box(x, y + r * rh, w, rh - 2))
        s.d("b", *(line(x + k * cw, y + r * rh + rh * .2, x + k * cw, y + r * rh + rh * .66) for k in range(1, cols)))
        s.d("c", line(x, y + r * rh + rh * .2, x + w, y + r * rh + rh * .2), line(x, y + r * rh + rh * .66, x + w, y + r * rh + rh * .66))


def web(s, rows, k, dot, seed):
    """The links of the canon: from one row to the next, here and there over a row. rows: for each the y above, the y below, the points; k: how many between two rows.
    They stand on the moving sheet: a new one grows while an old one goes (machine.css, .gw), so there are always more than one can follow."""
    n, out = seed, []
    for i, (_, y1, a) in enumerate(rows[:-1]):
        for j in range(k):
            n = (n * 73 + 41) % 1009
            over = 2 if j % 5 == 4 and i + 2 < len(rows) else 1
            y2, b = rows[i + over][0], rows[i + over][2]
            x1 = a[(n * 7 + j * 5) % len(a)]
            near_ = sorted(b, key=lambda x: abs(abs(x - x1) - (12 + n % 60) * (a[-1] - a[0]) / 200))[:3]
            x2 = near_[n % len(near_)]
            m = (y1 + y2) / 2
            out.append(f'<g class="gw k{(i * k + j) * 7 % (k * (len(rows) - 1))}"><path class="oh" pathLength="1" d="M{n_(x1)} {n_(y1)}C{n_(x1)} {n_(m)} {n_(x2)} {n_(m)} {n_(x2)} {n_(y2)}"/><path class="o" d="{ring(x1, y1, dot)}{ring(x2, y2, dot)}"/></g>')
    s.moving.append(f'<g data-p="canon">{"".join(out)}</g>')


def ticks(s, x, y, w, rh, counts, h, css="b", tall=10):
    step = w / max(counts)
    s.d(css, *(line(x + (k + .5) * step, y + r * rh + (0 if k % tall else -h * .28), x + (k + .5) * step, y + r * rh + h) for r, c in enumerate(counts) for k in range(c)))
    s.d("c", *(line(x, y + r * rh + h + 1.4, x + w, y + r * rh + h + 1.4) for r in range(len(counts))))


def shelves(n, rows):
    """The laws, one line each, on so many shelves."""
    each, more = divmod(int(n["laws"]), rows)
    return [each + (k < more) for k in range(rows)]


def chip(s, x, y, cell, cols, n):
    rows = -(-n // cols)
    w, h = cols * cell, rows * cell
    s.d("A", box(x - 4, y - 4, w + 8, h + 8))
    s.d("b", *(line(x + (k + .5) * w / 24, y - 4, x + (k + .5) * w / 24, y - 8) + line(x + (k + .5) * w / 24, y + h + 4, x + (k + .5) * w / 24, y + h + 8) for k in range(24)))
    s.d("g", *(box(x + k % cols * cell + .6, y + k // cols * cell + .6, cell - 1.6, cell - 1.6) for k in range(n)))
    s.d("o", *(box(x + k % cols * cell + .6, y + k // cols * cell + .6, cell - 1.6, cell - 1.6) for k in range(n) if (k * 37 + 11) % 23 == 0))


def vault(s, x, y, r, window, plate):
    pr, teeth = r * 1.107, 62 if r > 80 else 44
    s.d("A", ring(x, y, r))
    s.d("a", ring(x, y, r * .93))
    s.d("c", *(seg(at(x, y, r * .935, k * 5), at(x, y, r * .995, k * 5 + 3)) for k in range(72)))
    s.d("b", ring(x, y, r * .82))
    s.d("f", *(ring(*at(x, y, r * .875, k * 15 + 7.5), r * .014) for k in range(24)))
    s.d("a", *(seg(at(x, y, r * .82, a - 4), at(x, y, r * .7, a - 4), at(x, y, r * .7, a + 4), at(x, y, r * .82, a + 4)) for a in (0, 32, 148, 180, 212, 328)))  # the bolts
    wx, wy, wr = window
    s.d("o3", *(seg(at(wx, wy, wr * 1.35, a), at(wx, wy, wr * 1.75, a)) for a in range(200, 341, 20)))
    s.d("L", ring(wx, wy, wr))
    s.d("a", ring(wx, wy, wr * 1.2))
    s.d("n", line(wx - wr, wy, wx + wr, wy), line(wx, wy - wr, wx, wy + wr))
    s.d("K", soft(*plate, 3))
    px, py, pw, ph = plate
    s.d("kk", *(ring(a, b, 1.3) for a in (px + 5, px + pw - 5) for b in (py + 5, py + ph - 5)))
    s.turns(x, y, gear(pr, teeth, 0, 3.4 if r > 80 else 2.4, 0) + ring(0, 0, r * 1.035), teeth, 1)
    return pr, teeth


def hats_in_box(s, x, y, w, h, heads, size):
    """The two in their box at the theatre."""
    s.d("A", f"M{x} {y + h}V{n_(y + h * .4)}C{x} {n_(y - h * .1)} {x + w} {n_(y - h * .1)} {x + w} {n_(y + h * .4)}V{y + h}Z")
    s.d("b", f"M{x + 5} {y + h}V{n_(y + h * .42)}C{x + 5} {n_(y - h * .02)} {x + w - 5} {n_(y - h * .02)} {x + w - 5} {n_(y + h * .42)}V{y + h}")
    s.d("c", *(f"M{n_(x + 5 + k * w * .03)} {n_(y + h * .30)}C{n_(x + 7 + k * w * .035)} {n_(y + h * .55)} {n_(x + 6 + k * w * .02)} {n_(y + h * .8)} {n_(x + 5 + k * w * .012)} {y + h}M{n_(x + w - 5 - k * w * .03)} {n_(y + h * .30)}C{n_(x + w - 7 - k * w * .035)} {n_(y + h * .55)} {n_(x + w - 6 - k * w * .02)} {n_(y + h * .8)} {n_(x + w - 5 - k * w * .012)} {y + h}" for k in range(1, 5)))
    for k, hx in enumerate(heads):
        hy, z = y + h - size * .46, size
        flip = 1 if k == 0 else -1
        s.d("A", f"M{n_(hx - z * .62)} {y + h}C{n_(hx - z * .6)} {n_(hy + z * .34)} {n_(hx + z * .6)} {n_(hy + z * .34)} {n_(hx + z * .62)} {y + h}Z")
        s.d("A", ring(hx, hy, z * .34))
        s.d("A", shape(HAT, hx - 8 * z * .075 * flip, hy - z * 1.22, z * .075, z * .075 * flip))
        s.d("A", f"M{n_(hx + flip * z * .02)} {n_(hy + z * .02)}a{n_(z * .13)} {n_(z * .1)} 0 1 0 {n_(flip * z * .2)} 0a{n_(z * .13)} {n_(z * .1)} 0 1 0 {n_(-flip * z * .2)} 0Z")
        s.d("b", ring(hx - z * .12, hy - z * .06, z * .085), ring(hx + z * .14, hy - z * .06, z * .085), line(hx - z * .14, hy + z * .21, hx + z * .1, hy + z * .2 + (z * .04 if k else 0)))
    s.d("A", box(x - 6, y + h, w + 12, 24 if w > 120 else 16))


def wheel(s, x, y, r, k):
    """No two engines alike."""
    s.d("A", ring(x, y, r))
    s.d("b", ring(x, y, r * .82), ring(x, y, r * .2))
    n = (3, 4, 5, 6, 8, 5, 3, 7)[k % 8]
    for i in range(n):
        a = i * 360 / n + k * 17
        p, q = at(x, y, r * .2, a), at(x, y, r * .82, a)
        if k % 3 == 1:
            m = at(x, y, r * .55, a + 28)
            s.d("b", f"M{n_(p[0])} {n_(p[1])}Q{n_(m[0])} {n_(m[1])} {n_(q[0])} {n_(q[1])}")
        else:
            s.d("b", seg(p, q))
    s.d("oo", arc(x, y, r * .5, k * 40, k * 40 + 70))
    s.d("f", ring(x, y, r * .08))


def belt(s, x, x2, y, r=5):
    s.d("A", soft(x, y, x2 - x, 2 * r, r))
    n = round((x2 - x) / (r * 4.4))
    s.d("b", *(ring(x + r + (x2 - x - 2 * r) * k / (n - 1), y + r, r * .52) for k in range(n)))


def crab(s, x, y, z):
    s.d("a", *(seg((x + d * a * z, y + 3 * z), (x + d * (a + 7) * z, y + (5 + q) * z), (x + d * (a + 8.5) * z, y + (11 + q) * z)) for d in (-1, 1) for a, q in ((12, -3), (10, 0), (7, 2))))
    s.d("A", shape("M-15 0C-15 -10 15 -10 15 0C13 9 -13 9 -15 0Z", x, y, z))
    s.d("a", *(line(x + d * 5 * z, y - 7 * z, x + d * 6 * z, y - 12 * z) for d in (-1, 1)))
    s.d("O", *(ring(x + d * 6 * z, y - 13.6 * z, 2 * z) for d in (-1, 1)))
    s.d("A", *(shape("M13 -3L20 -8C27 -9 29 -17 22 -20L22 -14L17 -18C13 -14 15 -9 20 -8", x, y, z, d * z) for d in (-1, 1)))
    s.d("b", line(x - 4 * z, y + 2 * z, x + 4 * z, y + 2 * z))


WHALE = "M4 34C4 12 34 4 62 7C88 10 96 24 110 21C113 14 108 8 101 4C111 3 118 7 121 14C124 7 132 4 141 7C136 15 129 20 122 26C115 44 92 56 62 56C30 57 5 52 4 34Z"


def whale(s, x, y, z):
    s.d("A", shape(WHALE, x, y, z))
    s.d("b", shape("M5 38C18 45 34 44 44 36", x, y, z), shape("M50 42C54 50 62 54 70 52C68 46 62 42 56 41", x, y, z))
    s.d("c", *(shape(f"M{12 + 7 * k} {45 + min(k, 4)}C{22 + 7 * k} {48 + k * .5} {30 + 7 * k} {50} {38 + 6 * k} {50 + k * .4}", x, y, z) for k in range(4)))
    s.d("f", ring(x + 30 * z, y + 29 * z, 2 * z))
    s.d("b", arc(x + 30 * z, y + 29 * z, 4.6 * z, 200, 340))


def horn(s, x, y, w, h):
    s.d("A", box(x, y, w, h))
    s.d("a", ring(x + w / 2, y + h * .66, w * .33), ring(x + w / 2, y + h * .24, w * .16))
    s.d("b", ring(x + w / 2, y + h * .66, w * .24), ring(x + w / 2, y + h * .66, w * .1), ring(x + w / 2, y + h * .24, w * .07))
    s.rivets(x + 4, y + 4, x + w - 4, y + 4, 2)
    s.rivets(x + 4, y + h - 4, x + w - 4, y + h - 4, 2)


def screen(s, x, y, w, h):
    s.d("A", soft(x, y, w, h, 3))
    s.d("c", box(x + 3, y + 4, w - 6, h - 9))
    s.d("o", seg((x + w * .38, y + h * .36), (x + w * .68, y + h * .47), (x + w * .38, y + h * .58), shut=True))


def macs(s, spots, w, h):
    """The three of them, each with a picture of its own: light, water, somebody who dances."""
    for k, (x, y) in enumerate(spots):
        s.d("a", seg((x + w * .42, y + h), (x + w * .38, y + h * 1.2)), seg((x + w * .58, y + h), (x + w * .62, y + h * 1.2)), line(x + w * .28, y + h * 1.2, x + w * .72, y + h * 1.2))
        s.d("A", soft(x, y, w, h, 3))
        left, top, wide_, high = x + w * .08, y + h * .1, w * .84, h * .72
        s.d("c", box(left, top, wide_, high))
        cx, cy = x + w / 2, top + high / 2
        if k == 0:
            s.d("a", ring(cx, cy, high * .22))
            s.d("oo", *(seg(at(cx, cy, high * .32, a), at(cx, cy, high * .45, a)) for a in range(0, 360, 45)))
        elif k == 1:
            for j in range(3):
                q, u = top + high * (.34 + .2 * j), wide_ / 6
                s.d("oo" if j == 1 else "a", f"M{n_(left + u)} {n_(q)}" + "".join(f"Q{n_(left + u * (i + 1.5))} {n_(q + (-1) ** (i + j) * high * .13)} {n_(left + u * (i + 2))} {n_(q)}" for i in range(4)))
        else:
            z = high / 21
            s.d("f", shape(HAT, cx - 8 * z, top + high * .02, z))
            s.d("a", ring(cx, top + high * .73, high * .09), line(cx, top + high * .82, cx, top + high * .97))
            s.d("oo", seg((cx - high * .34, top + high * .66), (cx, top + high * .88), (cx + high * .34, top + high * .66)))
        s.moving.append(f'<g data-p="{s.part}"><path class="o" data-blink="{k}" d="{ring(cx, y + h * .91 + s.down, max(1, h * .035))}"/></g>')


def programs(s, x, y, cols, n, w, h, gap, rows):
    """One card for each film, no two alike."""
    for k in range(n):
        a, b = x + k % cols * (w + gap), y + k // cols * (h + gap)
        s.d("A", box(a, b, w, h))
        s.d("b", *(line(a + 2 + (k * 3 + j * 5) % 3 * w * .1, b + h * (j + 1) / (rows + 1), a + w - 2 - (k * 5 + j * 7) % 4 * w * .13, b + h * (j + 1) / (rows + 1)) for j in range(rows) if (k + j) % 4 != 3))
        s.d("oo", *(line(a + 2 + (k * 3 + j * 5) % 3 * w * .1, b + h * (j + 1) / (rows + 1), a + w * .55, b + h * (j + 1) / (rows + 1)) for j in range(rows) if (k + j) % 4 == 3))


def painted(s, x, y, w, h):
    """The visitor's browser, and in it one of the fourteen signs, 天, sky, which paints itself stroke by stroke (machine.css, .gs)."""
    bar = h * .19
    s.d("A", soft(x, y, w, h, 3))
    s.d("b", line(x, y + bar, x + w, y + bar))
    s.d("f", *(ring(x + bar * (.6 + .62 * k), y + bar / 2, bar * .17) for k in range(3)))
    s.d("c", soft(x + bar * 2.6, y + bar * .24, w - bar * 3.2, bar * .52, 1.5))
    size = (h - bar) * .78
    left, top = x + (w - size) / 2, y + bar + (h - bar - size) / 2 + s.down
    strokes = ("M.2 .12L.8 .08", "M.04 .43L.96 .38", "M.5 .11C.51 .5 .42 .8 .04 .98", "M.51 .43C.58 .68 .74 .88 .98 .97")
    s.moving.append(f'<g data-p="{s.part}">' + "".join(f'<path class="gs s{k}" pathLength="1" d="{shape(d, left, top, size)}"/>' for k, d in enumerate(strokes)) + "</g>")


def crumple(s, x, y, r, k):
    pts = [at(x, y, r * (1 - .22 * ((i * 7 + k * 3) % 5) / 4), i * 40 + k * 23) for i in range(9)]
    s.d("A", seg(*pts, shut=True))
    s.d("c", seg(pts[0], (x + r * .1, y), pts[4]), seg(pts[2], (x + r * .1, y), pts[7]))


def bin_(s, x, y, w, h):
    for k, (u, v, r) in enumerate(((.16, -.05, .15), (.42, -.10, .18), (.70, -.06, .16), (.90, -.02, .12), (.30, -.24, .14), (.58, -.27, .15), (.44, -.40, .12))):
        crumple(s, x + w * u, y + w * v, w * r, k)
    s.d("A", seg((x, y), (x + w, y), (x + w * .9, y + h), (x + w * .1, y + h), shut=True))
    s.d("b", *(seg((x + w * (.12 + k * .152), y + 8), (x + w * (.19 + k * .124), y + h - 6)) for k in range(6)))
    s.d("A", soft(x - 4, y - 3, w + 8, 8, 3))


def sheetful(s, x, y, w, h, n):
    """An essay: every sentence hangs on its source."""
    s.d("A", box(x, y, w, h))
    gap = h / (n + 1)
    s.d("a", *(line(x + 5, y + gap * (k + 1), x + w - (6 if k % 3 else 15), y + gap * (k + 1)) for k in range(n)))


# ----- the wide sheet: 1600 x 1028 ---------------------------------------------------------------------------------

def wide(lang, images, n):
    s = Sheet(lang, 1600, 900, WIDE, images, 22, n, 146)
    # the house: cut open, the walls hatched
    teeth = "".join(f"V-60L{898 + 75 * (k + 1)} -22" for k in range(4))
    hat = "M602 74C680 64 714 46 738 20C750 6 778 6 782 20C784 30 772 34 767 26C766 42 820 64 898 74"
    s.d("W", f"M24 878V126H282V98H602V74{hat[7:]}{teeth}V156H1396V878Z")
    s.hatch((24, 878), (24, 126), (282, 126), (282, 98), (602, 98), (602, 78), (898, 78), (898, -20), (1198, -20), (1198, 156), (1396, 156), (1396, 878))
    s.d("a", hat)
    s.d("c", *(line(640 + k * 14, 71 - 2 * (k % 3), 646 + k * 14, 66 - (min(k, 16 - k)) * 2.4 - 2 * (k % 3)) for k in range(17)))
    s.d("a", line(6, 878, 1594, 878))
    s.d("c", *(line(10 + k * 12, 890, 20 + k * 12, 879) for k in range(132)))
    s.d("b", *(line(898 + 75 * k + 8, -46, 898 + 75 * k + 8, -27) + line(898 + 75 * k + 20, -40, 898 + 75 * k + 20, -27) for k in range(4)))
    for r in ((36, 138, 226, 124), (36, 278, 226, 222), (36, 514, 226, 118), (36, 646, 226, 200), (292, 110, 292, 188), (292, 314, 292, 364), (292, 714, 292, 132), (616, 84, 268, 156), (616, 272, 268, 348),
              (616, 640, 268, 206), (916, -8, 268, 112), (916, 118, 268, 172), *((x, y, 120, h) for x in (916, 1064) for y, h in ((304, 160), (492, 164), (684, 162))), (1212, 168, 172, 122), (1212, 304, 172, 200), (1212, 518, 172, 156), (1212, 688, 172, 158)):
        s.room(*r)
    for x, h in ((312, 16), (328, 10), (344, 20)):
        s.d("A", box(x, 98 - h, 9, h), box(x - 3, 94 - h, 15, 4))
    s.d("A", box(420, 84, 60, 14), arc(450, 84, 22, 180, 360))
    s.d("b", *(line(450, 84, *at(450, 84, 22, a)) for a in range(200, 341, 28)))
    s.t("fig", 520, -78, "H")
    s.t("scale", 520, -54)
    s.d("a", line(556, 98, 556, 74), line(544, 80, 568, 80), line(548, 74, 564, 74))
    # the night outside
    s.d("O", "M1524 -54A48 48 0 1 0 1558 28A38 38 0 1 1 1524 -54Z")
    s.d("b", *(line(x - r, y, x + r, y) + line(x, y - r, x, y + r) for x, y, r in ((1440, 60, 5), (1452, 104, 4), (1576, 92, 5), (1500, 138, 4), (1432, 158, 6), (1564, 144, 4), (1400, 14, 3), (1590, 40, 3), (420, -96, 4), (470, 2, 3), (610, -20, 3), (860, -26, 3), (700, -14, 4), (1246, 6, 3), (1254, -34, 5), (1326, -112, 3), (1340, -28, 4), (1420, -76, 4), (1588, -90, 4), (1530, 120, 4), (978, -122, 3))))

    # ideas
    s.part = "ideas"
    funnel(s, 62, 236, 46, 133, 165, 132, 152)
    for x in (46, 270):
        s.d("a", line(x - 3, 126, x - 3, 20), line(x + 3, 126, x + 3, 20))
        s.d("b", *(line(x - 3, 116 - 16 * k, x + 3, 108 - 16 * k) for k in range(6)))
    creature(s, 18, -100, 1.06)
    s.d("A", box(28, 14, 262, 6))
    s.d("b", *(line(36 + 8 * k, 14, 36 + 8 * k, 20) for k in range(32)))
    drips(s, ((104, 0), (122, 9), (138, 3)), ((166, 7), (182, 0), (198, 8)), 26, .8, 14)
    s.t("brain", 18, -110)
    s.t("racks", 306, -52)
    s.d("a", f"M291 -20C360 20 470 82 556 74")
    s.d("f", ring(291, -20, 2.6), ring(556, 74, 2.6))
    s.d("a", seg((135, 152), (163, 152), (182, 168), (168, 174), shut=True))
    sieve(s, 190, 198, 36)
    s.d("a", seg((214, 226), (238, 250)), box(234, 246, 18, 10))
    s.d("b", *(line(50 + k * 12, 178, 50 + k * 12, 226 - 6 * (k % 3)) for k in range(5)), line(46, 178, 104, 178))
    s.d("O", *(ring(50 + k * 12, 230 - 6 * (k % 3), 3) for k in range(5)))
    s.turns(133.5, 198, gear(20, 10, 0), 10, -1)
    s.t("ideas", 149, 70, "t", "m")
    s.t("sieve", 46, 252)

    # one human, one lever
    s.part = "lever"
    s.t("helmut", 48, 304, "h")
    s.t("human", 48, 324)
    s.d("A", "M66 498C64 450 66 424 90 420C114 424 114 450 112 498Z")
    s.d("a", "M104 430C122 440 132 432 143 418", "M74 432C66 446 70 458 84 462", line(89, 440, 89, 498))
    s.still.append(["lever", "", '<clipPath id="ma-face"><circle cx="90" cy="392" r="27"/></clipPath>'])
    s.image("helmut.webp", 63, 365, 54, 54, ' clip-path="url(#ma-face)"')
    s.d("a", ring(90, 392, 27.6))
    s.d("A", box(150, 462, 104, 38))
    s.d("a", arc(178, 462, 26, 180, 360))
    s.d("b", *(seg(at(178, 462, 20, a), at(178, 462, 26, a)) for a in range(200, 341, 20)))
    s.d("ll", line(178, 458, 143, 416))
    s.d("O", ring(142, 414, 6))
    s.d("f", ring(178, 460, 4))
    s.rivets(158, 492, 246, 492, 8)
    s.dial(222, 479, 11, 250, 7)
    s.d("A", seg((164, 306), (252, 306), (244, 318), (172, 318), shut=True))
    s.d("A", box(132, 324, 124, 78))
    for k, (key, on) in enumerate((("yes", 0), ("no", 0), ("notyet", 0), ("likeso", 1))):
        s.d("L" if on else "A", ring(143, 335.5 + 18.4 * k, 4.6))
        s.t(key, 153, 341 + 18.4 * k, "t s" if on else "t")
    s.d("b", "M200 402V430H226V462", "M190 402V440H214V462", "M210 402V420H238V462", "M220 402V412H248V462")

    # doubt goes round and round
    s.part = "doubt"
    s.d("A", ring(80, 590, 20))
    s.turns(80, 590, "".join(f"M0 0Q{n_(at(0, 0, 9, a - 40)[0])} {n_(at(0, 0, 9, a - 40)[1])} {n_(at(0, 0, 15, a)[0])} {n_(at(0, 0, 15, a)[1])}" for a in range(0, 360, 60)) + ring(0, 0, 16), 6, 1)
    s.t("doubt", 46, 536)

    s.part = "bin"
    bin_(s, 52, 748, 98, 88)
    s.niche(184, 730, 70, 114)
    s.image("fig-broom.webp", 190, 742, 60, 102)
    s.d("b", *(line(182 + 9 * k, 844 - k % 2, 187 + 9 * k, 840) for k in range(7)))
    s.t("bin", 92, 680, "h")

    # the tool
    s.part = "tool"
    s.t("tool", 304, 135, "H")
    chip(s, 308, 156, 5.6, 30, 269)
    s.t("files", 304, 230)
    s.dial(532, 164, 30, 318, 13)
    s.t("tests", 532, 214, "t", "m")
    s.d("b", *(seg((480, 160 + 6 * k), (488, 160 + 6 * k), (494 + k, 158 + 2.4 * k), (502, 158 + 2.4 * k)) for k in range(6)))
    for k, c in enumerate(n["digits"]):
        x = 304 + 17.6 * k + (4 if k > 2 else 0)
        s.d("A", box(x, 240, 16, 27))
        s.d("c", line(x, 247, x + 16, 247), line(x, 260, x + 16, 260))
        s.num(c, x + 8, 260.5, "h")
    s.t("lines", 304, 286)
    s.d("A", box(420, 226, 54, 62))
    jack = lambda a, b: (429 + a * 12, 235 + b * 14.6)  # noqa: E731
    s.d("b", *(ring(*jack(a, b), 3) for a in range(4) for b in range(4)))
    for (a, b), (c, d) in (((0, 0), (2, 1)), ((3, 0), (1, 2)), ((1, 1), (3, 3)), ((0, 2), (2, 3))):
        (x, y), (u, v) = jack(a, b), jack(c, d)
        s.d("oo", f"M{n_(x)} {n_(y)}C{n_(x)} {n_(y + 22)} {n_(u)} {n_(v + 16)} {n_(u)} {n_(v)}")
    s.d("A", box(484, 224, 94, 64))
    s.d("a", ring(497, 238, 3), ring(520, 238, 3), line(499, 236, 518, 229))
    s.d("b", line(488, 238, 494, 238), line(523, 238, 574, 238))
    s.t("otto", 531, 262, "t", "m", 18)

    # the canon
    s.part = "canon"
    s.t("canon", 304, 341, "H")
    s.t("graph", 573, 340, "t lit", "e")
    for k, key in enumerate(("heinzels", "places", "scenes", "events", "threads")):
        s.t(key, 304, 364 + 58 * k)
    even = lambda x, w, n, from_: [q for q in (x + (k + .5) * w / n for k in range(n)) if q > from_]  # noqa: E731
    web(s, ((370, 401, even(304, 270, 17, 392)), (436, 456, even(304, 270, 31, 392)), (487, 516, even(304, 270, 53, 392)), (545, 581, even(304, 270, 75, 392)), (600, 620, [312 + k * 15.2 for k in range(6, 17)])), 9, 1.9, 17)
    crowd(s, 304, 370, 270, 32, 17, 2, 34)
    pins(s, 304, 452, 270, 31)
    strip(s, 304, 487, 270, 30, 106, 2)
    ticks(s, 304, 546, 270, 11.5, (75, 75, 74), 7.5)
    for k in range(17):
        x, y = 312 + k * 15.2, 634 + (16 - k) * 2.1
        s.d("A", box(x - 4.6, 603, 9.2, 15))
        s.d("f", box(x - 6, 601, 12, 2.4), box(x - 6, 617.4, 12, 2.4))
        s.d("c", line(x - 4.6, 607, x + 4.6, 609), line(x - 4.6, 611, x + 4.6, 613))
        s.d("oh", f"M{n_(x)} 620V{n_(y - 3)}Q{n_(x)} {n_(y)} {n_(x + 3)} {n_(y)}H588C612 {n_(y)} 604 {n_(590 + k * 1.5)} 632 {n_(590 + k * 1.5)}L700 {n_(599.6 + k * .3)}")
    s.d("oo", "M644 602C638 588 658 582 664 596C670 612 650 620 648 608C646 592 676 588 676 602C676 614 660 614 662 602")

    s.part = "tea"
    s.d("A", "M316 754H438C456 754 456 830 438 830H316C298 830 298 754 316 754Z")
    s.d("b", "M326 754C312 758 312 826 326 830", "M428 754C442 758 442 826 428 830")
    s.rivets(332, 760, 424, 760, 12)
    s.rivets(332, 824, 424, 824, 12)
    s.d("a", *(seg((x, 830), (x - 5, 845), (x + 17, 845), (x + 12, 830)) for x in (330, 410)))
    s.t("tea", 377, 801, "H", "m")
    s.d("oh", *(f"M{354 + 12 * k} 822C{350 + 12 * k} 816 {358 + 12 * k} 814 {354 + 12 * k} 808" for k in range(5)))
    s.d("a", line(450, 780, 460, 780))
    s.dial(478, 780, 18, 168)
    s.t("patience", 478, 817, "t", "m")
    s.niche(508, 742, 68, 102)
    s.image("fig-glass.webp", 518, 750, 50, 95)

    # by the clock
    s.part = "clock"
    s.d("A", ring(750, 142, 50))
    s.d("a", ring(750, 142, 44))
    s.d("b", *(seg(at(750, 142, 38 if k % 3 else 34, k * 30), at(750, 142, 42, k * 30)) for k in range(12)))
    s.d("o", *(ring(*at(750, 142, 47, a), 2.6) for a in (-75, -30, 10, 52, 98, 150, 195, 240)))
    s.d("ll", line(750, 142, *at(750, 142, 22, -118)), line(750, 142, *at(750, 142, 33, 62)))
    s.d("f", ring(750, 142, 4))
    for side in (628, 818):
        for k in range(11):
            x, y = side + k % 2 * 28 + (14 if k == 10 else 0), 94 + k // 2 * 17
            s.d("A", box(x, y, 26, 15))
            s.d("b", ring(x + 13, y + 7.5, 4.2), arc(x + 13, y + 7.5, 2, 0, 250))
    s.t("clock", 750, 214, "t", "m")
    s.t("agents", 750, 232, "t", "m")

    # the sealed chamber
    s.part = "ending"
    s.d("c", *(seg(at(750, 412, r, a), at(750, 412, r + 9, a)) for r in (142,) for a in range(0, 360, 6)))
    pr, n = vault(s, 750, 412, 112, (750, 362, 20), (668, 402, 164, 48))
    for theta in (45, 135, 225, 315):
        x, y = at(750, 412, pr + 22, theta)
        s.turns(x, y, gear(22, 11, meets(theta, n, 11)), 11, -1)
    s.t("ending", 750, 422, "k", "m", 18)
    s.t("knock", 750, 474, "t", "m", 17)
    s.d("K", soft(714, 563, 162, 25, 3))
    s.t("room", 795, 581, "k", "m")
    s.d("A", ring(706, 602, 7))

    s.part = "decisions"
    s.t("decisions", 636, 666, "H")
    s.t("written", 636, 686)
    s.d("A", box(638, 700, 160, 100))
    ticks(s, 644, 709, 148, 15.4, shelves(s.n, 6), 11)
    s.d("K", soft(634, 808, 168, 26, 3))
    s.t("ask", 718, 826, "k", "m")
    for k in range(3):
        s.d("A", box(812 + 4 * k, 712 - 13 * k, 54 - 6 * k, 13))
        s.d("c", *(line(814 + 4 * k, 715.5 - 13 * k + 3 * j, 864 - 2 * k, 715.5 - 13 * k + 3 * j) for j in range(3)))
    s.d("a", line(804, 726, 878, 726), line(812, 726, 812, 738), line(870, 726, 870, 738))
    s.niche(804, 742, 76, 102)
    s.image("fig-plate.webp", 804, 750, 80, 94)

    # under the factory roof: what draws the films
    s.part = "farm"
    s.t("farm", 928, 15, "h")
    s.t("shaders", 928, 34)
    s.d("oh", *(f"M1054 {47 + 5 * k}C1066 {47 + 5 * k} {1070 + 4 * k} {24 + 4 * k} 1108 {18 + 5 * k}" for k in range(3)), *(f"M1054 {64 + 4 * k}C1064 {64 + 4 * k} 1070 {64 + 4 * k} 1084 {64 + 4 * k}" for k in range(3)))
    programs(s, 928, 44, 7, 14, 15, 14, 3.5, 3)
    s.d("a", line(1072, 93, 1178, 93))
    macs(s, ((1106, 3), (1081, 52), (1131, 52)), 46, 34)
    s.t("perfilm", 928, 95)

    # eight engines
    s.part = "engines"
    s.d("a", line(930, 162, 1170, 162), line(930, 212, 1170, 212))
    for k in range(8):
        x, y = 954 + 64 * (k % 4), 160 + 52 * (k // 4)
        if k in (2, 5):
            s.turns(x, y, gear(21, 12, 0, 3, 6), 12, 1 if k == 2 else -1)
        else:
            wheel(s, x, y, 22, k)
        if k % 4 < 3:
            s.d("ll", line(x + 10, y - 9, x + 54, y + 8))
    s.t("engines", 928, 254, "t", "", 17)
    for k in range(3):
        x = 1106 + 25 * k
        s.d("A", box(x, 240, 18, 42), box(x + 3, (252, 262, 246)[k], 12, 8))
        s.d("a", line(x + 9, 240, x + 9, (252, 262, 246)[k]))
        s.d("oo", line(x + 4, (264, 274, 258)[k], x + 14, (264, 274, 258)[k]))
    s.part = "smoke"
    s.d("A", box(1088, -84, 24, 44), box(1084, -90, 32, 8))
    s.d("b", line(1088, -68, 1112, -68))
    s.d("b", shape("M950 34C940 22 954 14 962 20C964 6 986 2 992 12C1002 0 1026 0 1032 10C1046 -2 1070 2 1076 12C1092 2 1112 6 1116 16C1136 10 1154 20 1150 32C1150 46 1130 52 1118 46C1106 58 1086 56 1078 48C1066 58 1042 58 1034 50C1020 60 998 56 992 46C980 54 962 48 960 38C956 40 952 38 950 34Z", 150, -126))
    s.t("smoke", 1204, -91, "t", "m")

    # the workshops
    s.part = "stories"
    s.t("stories", 924, 326, "h")
    s.t("holes", 924, 345)
    s.d("A", "M924 432C940 420 956 420 970 430V366C956 356 940 356 924 368Z", "M1016 432C1000 420 984 420 970 430V366C984 356 1000 356 1016 368Z")
    s.d("c", *(f"M930 {376 + 9 * k}C942 {367 + 9 * k} 954 {367 + 9 * k} 965 {374 + 9 * k}M975 {374 + 9 * k}C986 {367 + 9 * k} 998 {367 + 9 * k} 1010 {376 + 9 * k}" for k in range(6)))
    s.d("O", box(938, 384, 16, 15), box(988, 396, 14, 13))
    s.d("oo", *(line(938 + 4 * k, 381, 938 + 4 * k, 387) + line(938 + 4 * k, 396, 938 + 4 * k, 402) for k in range(5)), "M1002 396C1012 380 1018 372 1022 360", line(1022, 360, 1026, 352))
    belt(s, 922, 1030, 446)
    s.part = "essays"
    s.t("essays", 1072, 326, "h")
    s.t("commas", 1072, 345)
    sheetful(s, 1086, 356, 50, 80, 9)
    s.d("oh", *(seg((1136, 364 + 8 * k), (1144 + 2 * (k % 3), 364 + 8 * k), (1156, 361 + 9 * k), (1163, 361 + 9 * k)) for k in range(9)))
    s.d("O", *(box(1163, 358.5 + 9 * k, 6, 5) for k in range(9)))
    s.d("A", ring(1108, 398, 15))
    s.d("a", ring(1108, 398, 12), line(1099, 396, 1117, 396), line(1099, 403, 1113, 403))
    s.d("ll", line(1097, 409, 1084, 424))
    belt(s, 1070, 1178, 446)
    s.part = "pictures"
    s.t("pictures", 924, 514, "h")
    s.t("fingers", 924, 533)
    s.d("a", line(944, 628, 934, 640), line(990, 628, 1000, 640))
    s.d("A", box(932, 546, 70, 82))
    s.d("b", box(938, 552, 58, 70))
    s.d("A", "M952 620C948 606 944 598 943 590C942 584 948 583 950 588L954 597L952 566C952 560 958 560 959 566L960 588L961 560C961 554 967 554 968 560L968 588L970 562C971 556 976 557 976 562L975 590L979 568C980 563 985 564 985 569L982 594L987 580C989 575 994 577 992 583C990 598 986 608 982 620Z")
    s.d("oo", *(ring(x, y, 1.2) for x, y in ((946, 585), (955.5, 562), (964.5, 556.5), (973, 558.5), (982, 566), (990, 579))))
    belt(s, 922, 1030, 638)
    s.part = "films"
    s.t("films", 1072, 514, "h")
    s.t("again", 1072, 533)
    s.d("A", box(1092, 590, 48, 32), seg((1140, 598), (1152, 594), (1152, 616), (1140, 612), shut=True))
    s.d("a", seg((1104, 622), (1096, 637)), seg((1128, 622), (1136, 637)))
    s.d("o3", *(line(1156, 605 + 3 * k, 1172, 605 + 9 * k) for k in (-1, 0, 1)))
    s.dial(1106, 606, 9, 210, 5)
    s.rivets(1122, 598, 1134, 598, 3)
    s.d("A", ring(1100, 566, 20))
    reel = ring(0, 0, 18) + "".join(ring(*at(0, 0, 10.5, a), 4.4) for a in range(0, 360, 72)) + ring(0, 0, 3)
    s.turns(1100, 566, reel, 20, 1)
    s.turns(1140, 572, "".join(ring(*at(0, 0, 7.6, a), 3) for a in range(0, 360, 90)) + ring(0, 0, 13), 16, 1)
    belt(s, 1070, 1178, 638)
    s.part = "music"
    s.t("music", 924, 706, "h")
    s.t("kick", 924, 725)
    s.d("A", ring(960, 780, 34))
    s.d("a", ring(960, 780, 29))
    s.d("c", ring(960, 780, 18), *(seg(at(960, 780, 29, a), at(960, 780, 34, a)) for a in range(0, 360, 30)))
    s.d("O", ring(960, 780, 8))
    s.d("ll", line(938, 818, 956, 786))
    s.d("a", seg((932, 810), (926, 826)), seg((988, 810), (994, 826)))
    for k in range(3):
        s.d("a", line(1004 + 9 * k, 772, 1004 + 9 * k, 818))
        s.d("A", box(1000 + 9 * k, (794, 780, 803)[k], 8, 6))
    belt(s, 922, 1030, 828)
    s.part = "shorts"
    s.t("shorts", 1072, 706, "h")
    s.t("cut", 1072, 725)
    for k in range(3):
        screen(s, 1084 + 32 * k, 764 + 5 * (k % 2), 25, 46)
    s.d("dd", line(1074, 742, 1176, 742))
    s.d("a", ring(1150, 734, 4), ring(1150, 750, 4), line(1147, 737, 1130, 746), line(1147, 747, 1130, 738))
    belt(s, 1070, 1178, 828)

    # four languages
    s.part = "translations"
    s.t("translations", 1222, 190, "h")
    s.t("untrans", 1222, 211)
    s.d("A", soft(1354, 184, 20, 28, 4), box(1357, 180, 14, 5))
    s.d("oo", "M1360 202C1358 196 1366 196 1364 202C1362 207 1370 206 1368 200")
    s.d("A", box(1216, 221, 160, 12))
    for x, key in ((1238, "en"), (1278, "de"), (1318, "fr"), (1358, "zh")):
        s.d("a", line(x, 233, x, 240))
        s.d("A", ring(x, 253, 15))
        s.t(key, x, 258.5, "t", "m")

    s.part = "judges"
    s.d("A", box(1222, 314, 152, 8))
    s.t("judges", 1298, 344, "t", "m")
    hats_in_box(s, 1228, 352, 140, 82, (1264, 1332), 40)
    s.t("precision", 1264, 451, "t", "m")
    s.t("recall", 1332, 451, "t", "m")
    s.t("applause", 1226, 482)

    s.part = "checks"
    s.t("checks", 1222, 541, "h")
    s.d("A", box(1338, 532, 38, 134))
    s.d("b", *(line(1338, 548 + 24 * r, 1376, 548 + 24 * r) for r in range(5)), *(line(1338 + (k + .5) * 38 / (4 + 3 * r), 548 + 24 * r, 1338 + (k + .5) * 38 / (4 + 3 * r), 554 + 24 * r) for r in range(5) for k in range(4 + 3 * r)))
    s.d("O", box(1348, 538, 7, 7), box(1360, 562, 6, 6), box(1350, 586, 5, 5), box(1358, 634, 5, 5))
    s.d("A", "M1238 622A32 32 0 0 1 1302 622Z")
    s.d("b", *(seg(at(1270, 622, 25, a), at(1270, 622, 30, a)) for a in range(200, 341, 20)))
    s.d("oo", line(1270, 621, *at(1270, 621, 22, 292)))
    crab(s, 1270, 577, .82)
    s.t("worry", 1220, 637, "t", "", 16)

    s.part = "gate"
    s.d("o", box(1312, 700, 72, 134), box(1383, 726, 14, 108))
    s.d("a", box(1380, 722, 20, 4), line(1380, 726, 1380, 846), line(1400, 726, 1400, 846))
    s.d("A", ring(1390, 716, 4))
    belt(s, 1222, 1444, 834)
    for x in (1226, 1252):
        s.d("A", box(x, 816, 18, 17))
        s.d("oo", seg((x + 5, 825), (x + 8, 829), (x + 14, 820)))
    s.image("fig-guardrail.webp", 1318, 700, 64, 134)
    s.d("b", *(line(1312 - 6 * k, 834, 1312 - 14 * k, 834) for k in (1,)))
    s.t("guardrail", 1222, 760, "h")
    s.t("door", 1222, 780)

    # on its roof the whale
    s.part = "whale"
    s.d("a", *(line(x, 150, x, 156) for x in (1230, 1298, 1366)), line(1222, 150, 1374, 150))
    s.d("A", soft(1218, 52, 160, 98, 8))
    s.d("b", "M1222 66C1236 60 1248 72 1262 66C1276 60 1288 72 1302 66C1316 60 1328 72 1342 66C1356 60 1364 70 1374 66")
    whale(s, 1227, 84, 1.0)
    s.d("O", ring(1262, 78, 2.4), ring(1272, 76, 2.4), ring(1282, 78, 2.4))
    s.t("whale", 1298, 42, "t", "m")

    # the street
    s.part = "signs"
    s.d("A", soft(1456, 166, 128, 134, 6))
    s.t("signs", 1468, 189, "h")
    painted(s, 1470, 197, 100, 62)
    s.t("browser", 1520, 275, "t", "m", 16)
    s.part = "nights"
    s.d("A", soft(1456, 314, 128, 112, 6))
    s.t("nights", 1520, 336, "h", "m")
    for r, y in enumerate((350, 372)):
        s.d("b", f"M1464 {y}Q1520 {y + 16} 1576 {y}")
        for k in range(7):
            x = 1472 + k * 16
            u = (x - 1464) / 112
            ly = y + 32 * u * (1 - u)
            s.d("L" if 7 * r + k != 13 else "O", ring(x, ly + 5, 4))
    s.t("you", 1520, 416, "t", "m")
    s.d("o", seg((1520, 396), (1514, 402), (1526, 402), shut=True))
    s.part = "band"
    s.d("A", soft(1456, 440, 128, 122, 6))
    s.t("band", 1468, 463, "h")
    horn(s, 1472, 472, 40, 80)
    s.d("oo", *(arc(1512, 516, 14 + 11 * k, -42, 42) for k in range(4)))
    s.part = "blog"
    s.d("A", soft(1456, 576, 128, 120, 6))
    s.t("blog", 1468, 599, "h")
    for k in (2, 1, 0):
        s.d("A", box(1478 + 7 * k, 612 + 0 - 4 * k + 4, 62, 72))
    s.d("a", line(1484, 626, 1534, 626), line(1484, 631, 1520, 631))
    s.d("c", *(line(1484, 639 + 5 * k, 1506, 639 + 5 * k) + line(1511, 639 + 5 * k, 1534, 639 + 5 * k) for k in range(9)))
    s.part = "out_s"
    s.d("A", soft(1456, 710, 128, 126, 6))
    s.t("shorts", 1468, 733, "h")
    screen(s, 1494, 744, 46, 82)
    s.part = ""
    s.d("a", *(line(1520, a, 1520, b) for a, b in ((300, 314), (426, 440), (562, 576), (696, 710), (836, 878))))

    s.lay(9, 15)
    for part, *boxes in (("ideas", (14, -126, 280, 388)), ("lever", (36, 278, 226, 222)), ("decisions", (616, 640, 268, 206)), ("canon", (292, 314, 292, 364)), ("ending", (616, 272, 268, 348)), ("tool", (292, 110, 292, 188)),
                         ("clock", (616, 84, 268, 156)), ("tea", (292, 714, 292, 132)), ("farm", (916, -8, 268, 112)), ("engines", (916, 118, 268, 172)), ("stories", (916, 304, 120, 160)), ("essays", (1064, 304, 120, 160)), ("pictures", (916, 492, 120, 164)),
                         ("films", (1064, 492, 120, 164)), ("music", (916, 684, 120, 162)), ("shorts", (1064, 684, 120, 162)), ("whale", (1212, 26, 172, 124)), ("translations", (1212, 168, 172, 122)), ("judges", (1212, 304, 172, 200)),
                         ("checks", (1212, 518, 172, 156)), ("gate", (1212, 688, 188, 158)), ("signs", (1456, 166, 128, 134)), ("bin", (36, 514, 226, 332))):
        s.hot(part, *boxes)
    return s.svg("ma-wide")


# ----- the tall sheet for a phone: 390 x 1308 -----------------------------------------------------------------------

def tall(lang, images, n):
    s = Sheet(lang, 390, 1222, TALL, images, 17, n, 86)
    s.d("W", "M10 1056V62H184V38H378V1056Z")
    s.hatch((10, 1056), (10, 62), (184, 62), (184, 38), (378, 38), (378, 1056))
    s.d("a", line(0, 1056, 390, 1056))
    s.part = "doubt"
    s.t("doubt", 196, 10, "u")
    s.part = ""
    s.d("c", *(line(2 + k * 8, 1063, 8 + k * 8, 1057) for k in range(49)))
    for r in ((18, 72, 156, 60), (194, 48, 176, 92), (18, 142, 156, 102), (18, 258, 156, 82), (194, 154, 176, 186), (108, 358, 172, 178), (18, 358, 78, 178), (292, 358, 78, 268), (18, 550, 262, 86), *((18 + 88.7 * k, 666, 84, 116) for k in range(4)),
              (194, 812, 176, 112), (18, 812, 156, 112), (18, 942, 156, 108), (194, 942, 176, 108)):
        s.room(*r)

    s.part = "ideas"
    funnel(s, 24, 160, 26, 82, 100, 74, 84)
    for x in (20, 170):
        s.d("a", line(x - 1.6, 62, x - 1.6, 9), line(x + 1.6, 62, x + 1.6, 9))
    creature(s, 14, -61, .605)
    s.d("A", box(12, 5, 164, 4))
    s.d("b", *(line(17 + 5 * k, 5, 17 + 5 * k, 9) for k in range(32)))
    drips(s, ((66, 0), (80, 4)), ((102, 3), (116, 0)), 14, .55, 7)
    s.t("brain", 14, -69, "u")
    s.t("racks", 182, -30, "u")
    s.d("a", seg((84, 84), (99, 84), (130, 92), (122, 98), shut=True))
    sieve(s, 148, 102, 18)
    s.turns(117.6, 108, gear(12, 8, 0, 2.2, 4), 8, -1)
    s.t("ideas", 92, 43, "u", "m")
    s.t("sieve", 26, 124, "u")

    s.part = "lever"
    s.t("helmut", 28, 160, "v")
    s.t("human1", 28, 174, "u")
    s.d("A", "M27 240C26 220 29 214 41 212C53 214 56 220 55 240Z")
    s.d("a", "M49 217C55 221 58 217 61 209", "M32 219C28 226 31 232 37 234")
    s.still.append(["lever", "", '<clipPath id="ma-face-s"><circle cx="41" cy="196" r="15"/></clipPath>'])
    s.image("helmut.webp", 26, 181, 30, 30, ' clip-path="url(#ma-face-s)"')
    s.d("a", ring(41, 196, 15.4))
    s.d("A", box(57, 226, 17, 14))
    s.d("a", arc(66, 226, 6.5, 180, 360))
    s.d("ll", line(66, 225, 61, 208))
    s.d("O", ring(60.6, 205.6, 3.4))
    s.d("A", box(78, 179, 94, 52))
    for k, (key, on) in enumerate((("yes", 0), ("no", 0), ("notyet", 0), ("likeso", 1))):
        s.d("L" if on else "A", ring(84.5, 186 + 12.6 * k, 2.6))
        s.t(key, 90, 190 + 12.6 * k, "u s" if on else "u")
    s.part = "decisions"
    s.t("decisions", 26, 275, "v")
    ticks(s, 26, 281, 140, 6.1, shelves(s.n, 4), 4.2, "b", 10)
    s.t("written", 26, 317.5, "u")
    s.d("K", soft(24, 321, 144, 15, 2))
    s.t("ask", 96, 332.5, "k", "m")

    s.part = "tool"
    s.t("tool", 202, 65, "v")
    chip(s, 206, 76, 3.8, 41, 269)
    s.t("files", 202, 117, "u")
    s.t("tests", 278, 117, "u")
    s.t("lines_n", 202, 132, "u")
    s.dial(355, 122, 10, 318, 7)

    s.part = "canon"
    s.t("canon", 202, 172, "v")
    s.t("graph_s", 362, 188, "u lit", "e")
    even = lambda x, w, n, from_: [q for q in (x + (k + .5) * w / n for k in range(n)) if q > from_]  # noqa: E731
    web(s, ((192, 206.5, even(202, 160, 17, 262)), (224, 234, even(202, 160, 31, 262)), (255.5, 268, even(202, 160, 53, 262)), (287, 302, even(202, 160, 75, 262)), (316, 320, even(202, 160, 17, 268))), 6, 1.2, 29)
    for k, key in enumerate(("heinzels", "places", "scenes", "events", "threads")):
        s.t(key, 202, 188 + 31.6 * k, "u")
    crowd(s, 202, 192, 160, 15, 17, 2, 34)
    pins(s, 202, 233, 160, 31, .5)
    strip(s, 202, 255.5, 160, 13, 106, 2)
    ticks(s, 202, 287.6, 160, 5, (75, 75, 74), 3.2)
    s.d("oh", *(f"M{n_(202 + k * 4.4)} {n_(318 + k % 3)}C{n_(212 + k * 4.4)} {n_(330 + k % 5)} {n_(262 + k)} {n_(316 + k)} 286 {n_(332 + k * .3)}" for k in range(17)))

    s.part = "ending"
    pr, n = vault(s, 195, 450, 64, (195, 418, 11), (141, 436, 108, 36))
    for theta in (45, 135, 225, 315):
        x, y = at(195, 450, pr + 14.5, theta)
        s.turns(x, y, gear(14.5, 9, meets(theta, n, 9), 2.4, 4), 9, -1)
    s.t("ending", 195, 451, "k", "m", 14)

    s.part = "tea"
    s.t("tea", 28, 376, "v")
    s.d("A", "M30 396H84C94 396 94 440 84 440H30C20 440 20 396 30 396Z")
    s.rivets(32, 401, 82, 401, 7, .9)
    s.dial(44, 419, 9, 168, 5)
    s.d("oh", *(f"M{62 + 7 * k} 434C{59 + 7 * k} 428 {65 + 7 * k} 424 {62 + 7 * k} 416" for k in range(3)))
    s.d("a", line(32, 440, 30, 446), line(82, 440, 84, 446), "M36 440V530")
    s.niche(48, 452, 44, 80)
    s.image("fig-glass.webp", 52, 456, 38, 73)

    s.part = "engines"
    s.t("engines_s", 331, 376, "u", "m")
    for k in range(8):
        x, y = 313 + 36 * (k % 2), 400 + 36 * (k // 2)
        if k in (1, 4):
            s.turns(x, y, gear(14, 9, 0, 2.4, 5), 9, 1 if k == 1 else -1)
        else:
            wheel(s, x, y, 15, k)
    for k in range(3):  # their levers
        x = 302 + 21 * k
        s.d("A", box(x, 536, 15, 78), box(x + 2.5, (562, 580, 548)[k], 10, 8))
        s.d("a", line(x + 7.5, 536, x + 7.5, (562, 580, 548)[k]))
        s.d("oo", line(x + 3.5, (576, 594, 562)[k], x + 11.5, (576, 594, 562)[k]))

    s.part = "farm"
    s.t("farm", 26, 573, "v")
    s.t("shaders", 26, 586, "u")
    s.d("oh", *(f"M150 {596 + 4 * k}C162 {596 + 4 * k} {164 + 3 * k} {572 + 3 * k} 200 {567 + 4 * k}" for k in range(3)), *(f"M150 {609 + 3 * k}H180" for k in range(3)))
    programs(s, 26, 592, 7, 14, 15, 10, 2.8, 2)
    s.d("a", line(166, 628.5, 270, 628.5))
    macs(s, ((198, 555), (175, 594), (221, 594)), 42, 29)
    s.t("perfilm", 26, 629, "u")
    s.down = 100  # the rest was drawn before the farm moved in
    for k, key in enumerate(("essays", "music", "films", "shorts")):
        s.part = key
        x = 18 + 88.7 * k
        s.t(key, x + 8, 599, "v")
        if key == "essays":
            sheetful(s, x + 12, 608, 36, 56, 8)
            s.d("oh", *(seg((x + 48, 614.2 + 6.2 * j), (x + 56, 614.2 + 6.2 * j), (x + 62, 612 + 7 * j), (x + 67, 612 + 7 * j)) for j in range(8)))
            s.d("O", *(box(x + 67, 610 + 7 * j, 5, 4) for j in range(8)))
            s.d("A", ring(x + 32, 638, 10))
            s.d("a", line(x + 25, 645, x + 16, 656), line(x + 26, 636, x + 38, 636), line(x + 26, 641, x + 35, 641))
        elif key == "music":
            s.d("A", ring(x + 34, 638, 25))
            s.d("b", ring(x + 34, 638, 21), ring(x + 34, 638, 13))
            s.d("O", ring(x + 34, 638, 6))
            for j in range(2):
                s.d("a", line(x + 67 + 8 * j, 614, x + 67 + 8 * j, 662))
                s.d("A", box(x + 64 + 8 * j, (642, 624)[j], 6, 5))
        elif key == "films":
            s.d("A", box(x + 12, 638, 40, 24), seg((x + 52, 644), (x + 61, 640), (x + 61, 660), (x + 52, 656), shut=True))
            s.d("o3", *(line(x + 64, 650 + 3 * j, x + 75, 650 + 7 * j) for j in (-1, 0, 1)))
            s.turns(x + 24, 621, ring(0, 0, 14) + "".join(ring(*at(0, 0, 8, a), 3.4) for a in range(0, 360, 72)), 20, 1)
            s.turns(x + 53, 625, ring(0, 0, 10) + "".join(ring(*at(0, 0, 5.6, a), 2.4) for a in range(0, 360, 90)), 16, 1)
        else:
            for j in range(3):
                screen(s, x + 7 + 24 * j, 614 + 5 * (j % 2), 21, 40)

    s.part = ""  # one belt under all four of them
    belt(s, 22, 366, 670, 3.6)
    s.part = "judges"
    for x, key in ((214, "en"), (254, "de"), (294, "fr"), (334, "zh")):
        s.t(key, x + 17, 703, "u", "m")
    s.d("A", box(204, 722, 140, 5))
    s.t("judges", 282, 743, "u", "m")
    hats_in_box(s, 226, 750, 112, 52, (252, 312), 27)
    s.t("precision", 253, 814, "u", "m")
    s.t("recall", 313, 814, "u", "m")

    s.part = "checks"
    s.t("checks", 26, 730, "v")
    s.d("A", box(134, 756, 34, 68))
    s.d("b", *(line(134, 768 + 13 * r, 168, 768 + 13 * r) for r in range(4)), *(line(134 + (k + .5) * 34 / (3 + 3 * r), 768 + 13 * r, 134 + (k + .5) * 34 / (3 + 3 * r), 772 + 13 * r) for r in range(4) for k in range(3 + 3 * r)))
    s.d("A", "M46 792A26 26 0 0 1 98 792Z")
    s.d("b", *(seg(at(72, 792, 20, a), at(72, 792, 24, a)) for a in range(200, 341, 20)))
    s.d("oo", line(72, 791, *at(72, 791, 17, 292)))
    crab(s, 72, 756, .68)
    s.t("worry", 26, 803, "u", "", 13)

    s.part = "gate"
    s.d("N", box(30, 946, 52, 14))
    s.d("a", box(28, 878, 56, 74), box(33, 883, 46, 69), ring(72, 918, 2.4))
    s.d("b", box(39, 890, 34, 22), box(39, 922, 34, 22))
    s.niche(98, 846, 58, 102, "o")
    s.image("fig-guardrail.webp", 104, 850, 47, 98)
    s.t("guardrail", 26, 859, "v")

    s.part = "doubt"
    s.d("a", "M250 938H338V912")
    s.part = "bin"
    s.niche(268, 868, 56, 80)
    s.t("bin", 246, 862, "v")
    bin_(s, 204, 892, 54, 50)
    s.image("fig-broom.webp", 272, 866, 48, 82)
    s.part = "doubt"
    s.d("A", ring(346, 900, 12))
    s.turns(346, 900, "".join(f"M0 0Q{n_(at(0, 0, 5, a - 40)[0])} {n_(at(0, 0, 5, a - 40)[1])} {n_(at(0, 0, 9, a)[0])} {n_(at(0, 0, 9, a)[1])}" for a in range(0, 360, 60)), 6, 1)

    for k, (part, key) in enumerate((("blog", "blog"), ("band", "band"), ("out_s", "shorts"), ("nights", "nights"))):
        s.part = part
        x = 14 + 92.6 * k
        s.d("A", soft(x, 978, 84, 66, 4))
        if part == "blog":
            for j in (2, 1, 0):
                s.d("A", box(x + 24 + 4 * j, 990 - 2 * j, 30, 32))
            s.d("a", line(x + 28, 996, x + 48, 996))
            s.d("c", *(line(x + 28, 1001 + 4 * j, x + 50, 1001 + 4 * j) for j in range(5)))
        elif part == "band":
            horn(s, x + 24, 984, 20, 38)
            s.d("oo", *(arc(x + 44, 1004, 8 + 7 * j, -42, 42) for j in range(3)))
        elif part == "out_s":
            screen(s, x + 32, 984, 21, 38)
        else:
            for r, y in enumerate((988, 1004)):
                s.d("b", f"M{n_(x + 5)} {y}Q{n_(x + 42)} {y + 10} {n_(x + 79)} {y}")
                for j in range(7):
                    u = (5 + 10.6 * j) / 74
                    s.d("L", ring(x + 10 + 10.6 * j, y + 20 * u * (1 - u) + 3, 2.7))
        s.t(key, x + 42, 1037, "u", "m")

    s.down = 0
    s.part = "signs"
    s.d("A", soft(14, 1154, 362, 62, 4))
    painted(s, 32, 1160, 150, 50)
    s.t("signs", 200, 1179, "v")
    s.t("browser", 200, 1194, "u", "", 14)

    s.part = ""
    s.lay(6.6, 11)
    for part, *boxes in (("ideas", (10, -84, 168, 216)), ("lever", (18, 142, 156, 102)), ("decisions", (18, 258, 156, 82)), ("canon", (194, 154, 176, 186)), ("ending", (108, 358, 172, 178)), ("tool", (194, 40, 176, 100)), ("tea", (18, 358, 78, 178)),
                         ("engines", (292, 358, 78, 268)), ("farm", (18, 550, 262, 86)), *((key, (round(18 + 88.7 * k), 666, 84, 116)) for k, key in enumerate(("essays", "music", "films", "shorts"))), ("judges", (194, 784, 176, 140)), ("checks", (18, 812, 156, 112)), ("gate", (18, 942, 156, 108)),
                         ("signs", (14, 1154, 362, 62)), ("bin", (194, 942, 176, 108))):
        s.hot(part, *boxes)
    return s.svg("ma-tall")


def spoken(lang, x):
    """12345 the way each language writes it."""
    return f"{x:,}".replace(",", {"en": ",", "de": ".", "fr": "\u202f", "zh": ","}[lang])


def program(lang, name, one, url, what=""):
    """A row of the table: thousands are enough for lines, tests are counted singly."""
    near = lambda x: spoken(lang, round(x, -3) if x >= 1000 else round(x, -2)) if x else "–"  # noqa: E731
    name = f'<a href="{url}" target="_blank" rel="noopener">{esc(name)}\u00a0↗</a>' if url else f"<b>{esc(name)}</b>"
    return f'<tr><th scope="row">{name}{f" <span>{esc(what)}</span>" if what else ""}</th><td>{near(one["code"])}</td><td>{near(one["test_lines"])}</td><td>{spoken(lang, one["tests"]) if one["tests"] else "–"}</td></tr>'


def note(lang, part, counted, words):
    i, (sentence, figures, sealed) = LANG.index(lang), NOTES[part]
    if figures == "table":
        rows = "".join(program(lang, name[i], counted[key], url, what[i]) for key, name, what, url in PROGRAMS)
        what_, how_many, heavy = (x.format(**words) for x in MEDIA[i])
        media = f'<tr class="ma-media"><th scope="row"><b>{esc(what_)}</b> <span>{esc(how_many)}</span></th><td colspan="3">{esc(heavy)}</td></tr>'
        inside = (f'<table><thead><tr><td></td>{"".join(f"<th scope={chr(34)}col{chr(34)}>{h[i]}</th>" for h in HEADS)}</tr></thead><tbody>{rows}</tbody><tfoot>{program(lang, SUM[i], counted["total"], "")}{media}</tfoot></table>'
                  f'<p class="ma-by">{COUNTED[i].format(**words)}{"" if lang == "zh" else " "}{COPIES[i]} <span class="ma-hold" hidden>{HOLD[i]}</span></p>')
    else:
        inside = "<ul>" + "".join(f'<li><b>{spoken(lang, counted[x]) if x in counted else x}</b>{"" if lang == "zh" else " "}{esc(label[i])}</li>' for x, label in figures) + (f'<li class="ma-shut">{NOT_PUBLIC[i]}</li>' if sealed else "") + "</ul>"
    name = T[NAME.get(part, part)][i].replace("|", " ").format(**words)
    return f'<li data-note="{part}"><h3>{esc(name)}</h3><p>{esc(sentence[i])}</p><div class="ma-real">{inside}</div></li>'


def section(lang, images, counted):
    """The whole width of the page, black: the wide sheet, on a phone the tall one, and beneath it what is real. Without a script that is a list to open;
    machine.js takes from it what belongs to the part somebody points at. counted: numbers.json and loc.json in one."""
    i = LANG.index(lang)
    total = counted["total"]
    lines_ = round(total["code"], -3)
    words = {"code": spoken(lang, lines_), "digits": str(lines_), "tests": spoken(lang, total["tests"]), "files": spoken(lang, total["files"]), "laws": str(counted["laws"]), "day": counted["day"],
             "films": spoken(lang, round(counted["media"]["films"], -2)), "sounds": spoken(lang, round(counted["media"]["sounds"], -2)), "pictures": spoken(lang, round(counted["media"]["pictures"], -3)), "bytes": spoken(lang, round(counted["media"]["bytes"], -9))}
    counted = counted | {"songs_binned": counted["songs"] - counted["songs_kept"]}
    return (f'<section class="ma" id="diagram" aria-label="{esc(ALT[i].split(",")[0].split("，")[0])}">{wide(lang, images, words)}{tall(lang, images, words)}'
            f'<div class="ma-more"><div class="ma-in"><p class="ma-say" aria-live="polite" data-point="{esc(POINT[i])}" data-tap="{esc(TAP[i])}">{esc(SAY[i])}</p><div class="ma-now"></div><button class="ma-close" type="button" aria-label="{CLOSE[i]}" hidden>×</button></div></div>'
            f'<details class="ma-list"><summary>{LIST[i]}</summary><ul>{"".join(note(lang, part, counted, words) for part in NOTES)}</ul></details></section>')
