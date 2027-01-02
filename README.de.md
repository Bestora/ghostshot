# Ghostshot

[English](README.md)

3D-Splitscreen-Shooter für bis zu vier Personen, lokal und online. Alle sehen dieselben Perspektiven und können anhand der Umgebung die anderen finden. Zum Üben genügt ein Controller oder eine Tastatur mit Maus. Im Einzelspiel ergänzt Ghostshot automatisch einen Bot. Im Zombie-Koop könnt ihr allein antreten.

**Epilepsiewarnung** · Die standardmäßig aktiven Impact Frames erzeugen starke Lichteffekte und Kamerabewegungen. Bei Lichtempfindlichkeit vor dem Spiel unter **Einstellungen** mit **RB** ausschalten.

## Spielen

Öffnet [Ghostshot auf GitHub Pages](https://bestora.github.io/ghostshot/) in einem eigenen Tab, am besten in Chrome oder Edge mit WebGL 2. Die Gamepad-API benötigt einen sicheren Kontext wie HTTPS oder localhost. Falls der Browser den Ton sperrt, einmal in das Fenster klicken.

Ghostshot startet bei deutscher Browsersprache auf Deutsch, sonst auf Englisch. Wählt in den Einstellungen oben **Sprache / Language**, um zwischen **Auto**, **English** und **Deutsch** zu wechseln. Die Auswahl gilt für alle am Bildschirm und bleibt gespeichert, wenn der Browser lokalen Speicher zulässt.

Jeder verbindet seinen Xbox-Controller über USB oder Bluetooth und drückt in der Lobby **A**. Mit **Menü ☰** startet ihr das Match. Ein Spieler mit Tastatur ist nicht erforderlich.

Unter **Einstellungen** und in der **Pause** könnt ihr **Gesamt**, **Musik** und **Effekte** regeln. Wählt am Xbox-Controller mit **↑ ↓** den Regler und ändert den Wert mit **← →**. Auf breiten Bildschirmen sitzt der Gesamtregler auch neben dem Lautsprecher in der Lobby. Jeder Browser merkt sich seine eigenen Werte, wenn lokaler Speicher verfügbar ist.

## Online mit Freunden

1. Der Host verbindet seine lokalen Controller, lässt Plätze für Gäste frei und wählt **Online → Raum erstellen → Link kopieren**. Teilt den Link privat. **Zur Lobby** lässt den Raum offen.
2. Jeder Gast öffnet den Link auf einem eigenen Gerät und drückt **A** oder klickt **Beitreten**. Pro Gastgerät spielt eine Person. Mit **← →** wechselt ihr den Look. Im Spiel ist eure Perspektive mit **DU** markiert.
3. Sobald die Gäste in der Lobby stehen, startet der Host mit **Menü ☰**. Der Host steuert Karte, Modus, Regeln und Revanche. Jeder kann pausieren, der Host setzt fort. Neue Gäste können zwischen den Runden beitreten.
4. Lasst den Host-Tab im Vordergrund. Bricht die Verbindung zu einem Gast ab, pausiert die Runde und ein Bot übernimmt bis zum Rundenende. **Online → Raum schließen** oder das Schließen des Host-Tabs beendet den Raum.

Online spielt ihr am besten über [GitHub Pages](https://bestora.github.io/ghostshot/). Nur beim Erstellen oder Betreten eines Raums verbindet sich Ghostshot mit einem öffentlichen MQTT-Server über WebSocket (EMQX, HiveMQ oder Mosquitto). Der Link enthält den Zugangsschlüssel hinter dem `#`. Der Browser verschlüsselt die Daten für jeden Gast separat. Wenn eine direkte WebRTC-Verbindung gelingt, läuft das Spiel darüber, sonst weiter über den WebSocket. Bei einer Direktverbindung kann die Gegenseite eure IP-Adresse sehen. Spielt mit Personen, denen ihr vertraut. Öffentliche Server können ausfallen und die Verzögerung kann höher sein. Erstellt bei einem Ausfall einen neuen Raum und teilt den neuen Link.

## Screenshots

| Vier Controller in der Lobby | Vierer-Splitscreen im Automatensalon |
|---|---|
| ![Yuzu, Astra, Pip und Coral in der Lobby](docs/screenshots/lobby.png) | ![Vier Perspektiven auf Greifautomat und Klaviertasten](docs/screenshots/penny-palace.png) |
| **Mondgravitation über Neon City** | **Der Greifautomat im Zombie-Koop** |
| ![Astronaut und Mond über der Stadt](docs/screenshots/moon.png) | ![Ein rosa Axolotl über der Flipperbahn](docs/screenshots/claw.png) |
| **Schaumbad** | **Keksfabrik** |
| ![Zwei Riesenenten, Kugelfisch und Pömpel](docs/screenshots/bubble-bath.png) | ![Keks mit Kochmütze und ein Croissant in Laufschuhen](docs/screenshots/cookie-factory.png) |
| **Legendäre Kiste im Zombie-Koop** | **Greifhaken in Neon City** |
| ![Eine goldene Waffenkiste bietet einen Pömpel mit drei Boni an, dahinter kommen zwei Zombies](docs/screenshots/weapon-crate.png) | ![Greifhaken an einer Hauswand, Druckwelle als Nebenfähigkeit](docs/screenshots/grapple.png) |

## Steuerung

| Aktion | Xbox | Tastatur und Maus im Solomodus |
|---|---|---|
| Bewegen und zielen | Linker und rechter Stick | WASD und Maus oder Pfeiltasten |
| Feuern | RT | Linksklick oder F |
| Bogen spannen | RT halten und loslassen | Linksklick oder F halten und loslassen |
| Lanze vergrößern | LT | Linke Umschalttaste |
| Springen | A | Leertaste |
| Im Laufen rutschen | B | C |
| Greifhaken setzen oder lösen | RB | R |
| Nebenfähigkeit einsetzen | Rechten Stick drücken (RS) | G |
| Echo | LB | Q |
| An einer Waffenkiste tauschen | X | X |
| Standardwaffen im freien Spiel und Zombie-Koop wechseln | Y | E |
| Roguelike-Upgrade | Steuerkreuz ← ↑ → | 1, 2, 3 |
| Pause | Menü ☰ | P |
| Menüauswahl | Steuerkreuz oder linker Stick, A bestätigen, B zurück | Maus |
| Längere Texte lesen | Rechter Stick | Mausrad |
| Einstellungen ändern | Hoch/runter zum Feld, links/rechts für den Wert | Maus |
| Impact Frames | RB in der Pause oder den Einstellungen | Klick auf „Impact Frames“ |
| Aliens und Dinosaurier in der Pause ein- oder ausschalten | LT und RT | Klick auf die Option |
| Katapult | Über den goldenen Ring laufen oder A | Darüberlaufen oder Leertaste |
| Portal | X im türkisfarbenen oder pinken Ring | X |
| Siegtreffer und Laufwege erneut ansehen | X auf der Siegestafel | Klick auf „Wiederholung“ |

Für einen Wallrun schräg auf eine Wand zuspringen und weiter parallel zur Wand laufen. Erneut springen, um sich abzustoßen.

In der Lobby wechselt **X** den Modus. **Y** oder **RB** wählt die nächste Karte, **LB** die vorherige. Wenn „Spiel starten“ ausgewählt ist, ändern links und rechts den eigenen Look. Es gibt 16 Looks, darunter zwölf Anime-Figuren. Mit **↑** erreicht ihr die Spielerplätze, mit **↑ ↑** die Einstellungen. Mit **A** auf einem freien Platz fügt ihr einen Bot hinzu oder entfernt ihn wieder. Über **↓** erreicht ihr die Modus- und Kartenauswahl, über **↓ ↓** die Hilfe. **B** gibt den eigenen Platz frei.

Bei Verbindungsverlust pausiert das Spiel. Ein Ersatzcontroller kann mit **A** den fehlenden Platz übernehmen. Danach mit **Menü ☰** fortsetzen.

## Karten

Alle 17 Karten haben einen eigenen Grundriss auf 52 × 52 Spieleinheiten. Jede bietet mindestens zwei Tunnel und 18 Power-ups. Bei „Unsichtbar“ erscheinen zusätzlich drei violette Augen. Für die Boni auf Brücken und Tunneldächern müsst ihr hinaufklettern.

Lauft über einen goldenen Ring, um automatisch abzuheben. Nach der Landung könnt ihr mit **A** erneut starten. Die grünen Pfeile der vier Boosterplatten pro Karte zeigen die Schubrichtung. Drückt beim Laufen **B**, um unter Schüssen durchzurutschen. Mit **A** nehmt ihr den Schwung in den Sprung mit.

Zielt auf eine Wand oder Kante in bis zu 26 Metern Entfernung. Mit **RB** setzt ihr den Greifhaken, mit **RB** oder **A** löst ihr ihn wieder. Nach einem Treffer lädt der Haken 3,2 Sekunden lang auf. Verfehlt ihr das Ziel, bleibt er einsatzbereit.

Auch Karten mit Portalen haben drei Sprungplatten. Mit **X** auf einem Portal reist ihr zum anderen Ring derselben Farbe. Nach drei Sekunden könnt ihr wieder hindurch.

| Karte | Route | Ring |
|---|---|---|
| Neon City | Über die Dächer von METRO und FLUX zur Hochstraße | Katapult |
| Cyberdocks | Vom Förderband über die Piers zum Ladekran | Portal |
| Staubtal | Auf den Gleisen über zwei Minen, dann zum Saloonbalkon | Katapult |
| Spielzeugkiste | Auf der Rennbahn ums Zimmer oder über das Lineal abkürzen | Portal |
| Küste 1944 | Zwischen den Sandsäcken hindurch oder über die Signalbrücke von Bunker zu Bunker | Katapult |
| Regenbogen | Auf dem bunten S bleiben oder auf den oberen Steg springen | Katapult |
| Cow Level | Über die Weiden und mit einem Sprung von einem Laufsteg zum anderen | Portal |
| Zauberwald | Über acht schwebende Bücher bis auf 8,7 Meter um den Baum klettern | Katapult |
| Vulkanfestung | Oben auf dem Wehrgang um die Schmiede oder unten durchs Gewölbe | Katapult |
| Galaxie | Über die Landebahn sprinten oder der Güterstrecke zum Hangar folgen | Katapult |
| Superhelden | Vom Viadukt zum Boulevard und durch drei U-Bahn-Tunnel | Portal |
| Kirschblütental | Über die Torii zum Steingarten oder unten durch den Fluss | Portal |
| Space (witzig) | Auf dem Förderband um den Drive-in oder oben quer über die Expressrutsche | Portal |
| Schaumbad | Am Wannenrand entlang oder über die Seifenstücke hoch zur Duschstange | Portal |
| Keksfabrik | Durch drei Öfen oder über die Waffeltreppe hoch zum Zuckerguss | Katapult |
| Automatensalon | Über fünf Klaviertasten zum Greifarm über der Flipperbahn | Katapult |
| Versunkenes Riff | Durch die Grotten schwimmen oder über den Steinbogen mit der leuchtenden Perle hinweg | Blasenquelle |

**Versunkenes Riff** ist Karte 17. Von Neon City kommt ihr mit LB direkt dorthin. Ihr schwimmt in Blickrichtung und gleitet nach dem Loslassen noch ein Stück weiter. Haltet die Leertaste oder A zum Aufsteigen und C oder B zum Abtauchen. Strömungen und Blasenquellen helfen euch beim Manövrieren. Das Unterwasser-Szenario gilt für die ganze Runde und ersetzt die Zufallsereignisse. Beim Kartenwechsel gelten wieder die normalen Bewegungsregeln.

Vier bewegliche Plattformen tragen euch über die Straßen. Bälle, Tische, Stühle und Sonnenschirme reagieren auf Schüsse und Stöße.

## Szenarien

Öffnet **Einstellungen → Szenarien** oder dasselbe Menü in der Pause. Über **Als Nächstes** könnt ihr ein Ereignis vorziehen. Bei **Zufall** kommt jedes aktive Szenario einmal dran, bevor neu gemischt wird. **LT** schaltet Aliens um, **RT** die Dinosaurier.

Das erste Ereignis startet nach 6–10 Sekunden. Ein Countdown von drei Sekunden kündigt jedes Ereignis an. Es läuft immer nur eins. Unter **Abstand** wählt ihr 4–7, 7–14 (Standard) oder 18–30 Sekunden Pause dazwischen.

- **Mondgravitation** eröffnet eure erste Runde. 14 Sekunden lang sinkt die Schwerkraft auf 30 Prozent. Lenkt in der Luft und schaut zu, wie lose Gegenstände langsam zu Boden sinken.
- Bei der **Entenparade** stoßen euch Enten aus dem Weg. **Aliens** heben euch mit Traktorstrahlen an. Bei **Dinosaurier** springt ihr über die Schockwelle des T-Rex.
- Auf **Glatteis** müsst ihr zum Bremsen gegenlenken. Die **Sturmfront** drückt euch zur Seite. **Wackelpudding** bremst euch in Pfützen, **Zuckerrausch** beschleunigt alle.
- **Geysire** schießen euch in die Höhe, die **Saugkrake** zieht euch an und die **Zeitblase** verlangsamt Projektile. Beim **Jackpot** bekommen alle dieselbe Spezialmunition, sofern diese aktiviert ist.

## Spielregeln

- Im Gun Game erhält jeder nach einem Treffer die nächste Waffe. Alle bekommen dieselben 15 Stufen aus 20 Waffen. Die Runde beginnt mit der Rakete und endet mit Pulsar und Klinge. Unter **Einstellungen → Gun Game → Klassisch** gilt die feste Reihenfolge Rakete, Schwarm, Komet, Wirbel, Prisma, Flipper, Doppelhelix, Diskus, Lanze, Fächer, Granate, Säge, Bogen, Pulsar und Klinge. Für den Sieg ist ein Nahkampftreffer nötig.
- Der Schwarm lenkt drei Mikroraketen in Richtung sichtbarer Ziele. Der Komet schlägt im Bogen ein. Das Prisma zerfällt nach 3,2 Metern in fünf Splitter. Der Flipper wird bei bis zu sechs Abprallern schneller. Die Doppelhelix verschießt zwei umeinander kreisende Projektile. Die Säge schießt bei gehaltenem RT alle 0,52 Sekunden. Sie kehrt an der ersten Wand oder nach 14 Metern um und kann auf dem Hin- und Rückweg treffen.
- Im Modus „Jeder gegen jeden“ sind die Waffen frei wählbar. Das Punkteziel legt ihr in den Einstellungen fest.
- Im Roguelike starten alle mit drei Leben. Bei einem Abschuss wechseln beide Beteiligten die Waffe. Ihr erhaltet zu Beginn und nach jedem eigenen Abschuss drei Upgrades zur Auswahl. Nach sechs Sekunden gilt die Mitte. Wer zuletzt übrig bleibt, gewinnt.
- Im Zombie-Koop überlebt ihr zusammen fünf Wellen mit einem Boss zum Schluss. Ihr startet mit drei Lebenspunkten und könnt euch gegenseitig keinen Schaden zufügen. Bleibt 1,25 Sekunden direkt bei einem gefallenen Mitspieler, um ihn mit zwei Lebenspunkten zurückzuholen. Zwischen den Wellen heilen stehende Spieler einen Punkt.

## Waffenkisten

Zu Beginn stehen zwei Kisten an zufälligen Stellen auf der Straße. Alle 3–6 Sekunden kommt eine dazu, bis vier auf der Karte stehen. Unbenutzte Kisten verschwinden nach 24–34 Sekunden. Geht nah heran, um Waffe, Seltenheit und Boni zu sehen. Mit **X** tauscht ihr. Eure alte Waffe bleibt mit ihren Boni 15 Sekunden lang für andere in der Kiste.

| Neue Kiste | Chance | Verschiedene Boni |
|---|---|---|
| Blau · Selten | 56 % | 1 |
| Violett · Episch | 32 % | 2 |
| Gold · Legendär | 12 % | 3 |

Die Boni erhöhen Feuerrate um 25 %, Lauftempo um 20 %, Absprunggeschwindigkeit um 15 % oder Projektiltempo um 40 %. Zwei weitere geben einen zusätzlichen Abpraller oder verkürzen die Ladezeit des Greifhakens um 40 %. Munition und Nebenfähigkeit behaltet ihr beim Tauschen.

- **Zombie-Koop und Jeder gegen jeden** erlauben weiterhin den Wechsel zur nächsten Standardwaffe mit **Y**. Dabei verliert ihr die ausgerüsteten Waffenboni.
- **Roguelike** behält den automatischen Waffenwechsel nach einem Abschuss bei. Der Tausch verändert eure dauerhaften Upgrades nicht.
- **Gun Game** gibt euch Boni für die aktuelle Stufe. Die Reihenfolge und der Nahkampf zum Schluss bleiben erhalten.

Unter **Waffenkisten** in den Einstellungen oder in der Pause könnt ihr die Kisten samt Boni abschalten.

## Waffen und Spezialmunition

Der Kugelfisch bläht sich im Flug auf. Popcorn platzt nach sechs Metern oder an einer Wand in acht Körner. Der Hüpffrosch springt über den Boden. Die Eistüte verschießt drei Kugeln nacheinander. Zieht das Fadenkreuz dabei über mehrere Ziele. Der Pömpel klebt an der Wand und explodiert eine Sekunde später.

Auf jeder Karte liegen acht Munitionskisten. Eine neue Kiste ersetzt die bisherige Munition. Die Anzeige zählt, wie oft ihr noch abdrücken könnt, bis wieder unbegrenzte Standardmunition gilt. In den Einstellungen und in der Pause könnt ihr Spezialmunition abschalten.

| Munition | Schüsse | Wirkung |
|---|---|---|
| Nitro | 6 | Projektile fliegen 60 Prozent schneller |
| Gummi | 5 | Zwei zusätzliche Abpraller |
| Zwilling | 4 | Doppelte Salve |
| Knall | 3 | Fügt eine Explosion hinzu oder vergrößert den Explosionsradius |

## Nebenfähigkeiten

Auf jeder Karte liegen sechs goldene Sechsecke. Einsammeln und **RS** drücken, um die Fähigkeit einmal einzusetzen. Ihr könnt eine davon tragen. Hauptwaffe und Spezialmunition bleiben erhalten. In den Einstellungen oder in der Pause könnt ihr die Nebenfähigkeiten abschalten.

- **Granate** fliegt im Bogen und explodiert beim Aufprall. Ein Abschuss aus dem Nebenplatz bringt euch im Gun Game keine Stufe weiter.
- **Druckwelle** schleudert Gegner im Umkreis von sieben Metern zurück. Deckung schützt. Im Koop betäubt sie Zombies.
- **Köder** hinterlässt für fünf Sekunden eine Kopie eurer Figur. Sie täuscht Mitspieler und lockt Zombies an.

## Sicht, Power-ups und Treffer

- **X** in der Pause wechselt die Sichtregel. In „Echo“ verraten Schüsse kurz den Schützen. **LB** zeigt euch für 1,4 Sekunden die farbigen Umrisse aller Gegner durch Wände und verrät euch dabei kurz. Nach insgesamt sieben Sekunden ist Echo wieder bereit.
- Bei „Unsichtbar“ verrät euch kein Schuss. Sammelt ein violettes Auge ein und drückt **LB**, um auf dem eigenen Bildschirm einmalig 1,4 Sekunden lang zu scannen. Ihr könnt eine Anwendung aufheben.
- „Sichtbar“ zeigt alle Figuren in Sichtweite. „Dauer-Echo“ zeigt ihre Konturen durch Wände dauerhaft. Echo zeigt Spielernummer und Entfernung auf der ganzen Karte. Pfeile markieren Gegner außerhalb des Blickfelds. Schüsse bleiben an Hindernissen hängen.
- Auf der letzten Waffenstufe im Gun Game wird der Spieler mit der Klinge für eine halbe Sekunde sichtbar, auch bei „Unsichtbar“. Der Abstand wird jedes Mal neu zwischen drei und sieben Sekunden gewählt. Bei „ENTTARNT“ können euch die anderen sehen, sofern ihr nicht in Deckung seid.
- Impact Frames geben dem ersten Schuss einer Salve eine Druckwelle und Kamerarückstoß. Treffer erzeugen ein kurzes Standbild für beide Beteiligten. Unterstützte Controller vibrieren dazu. Sie sind standardmäßig eingeschaltet. Mit **RB** in der Pause oder in den Einstellungen schaltet ihr sie um.
- Mit **Y** wechselt ihr in der Pause das Projektiltempo zwischen 50 und 150 Prozent. Die farbigen Spuren verraten die Schussrichtung. Der Diskus prallt bis zu dreimal ab. Pfeile und Granaten haben eine gebogene Flugbahn.
- Ein grüner Blitz erhöht das Lauftempo, gelbe Pfeile erhöhen die Feuerrate und verdoppeln das Tempo neu abgefeuerter Projektile. Beides gilt acht Sekunden. Ein blauer Schild blockiert einen Treffer innerhalb von 14 Sekunden. Power-ups erscheinen nach 17 Sekunden erneut.
- Beim Wiedereinstieg sucht das Spiel einen möglichst geschützten Standort. Der Schutz dauert drei Sekunden und endet mit dem ersten eigenen Angriff. Die Siegerehrung sperrt alle Aktionen drei Sekunden lang. Musik und Kampfeffekte pausieren. Nur der Siegerton spielt einmal.

## Killcam und Rundenrückblick

Nach einem Treffer seht ihr während des Wiedereinstiegs die letzten Momente aus Sicht des Schützen. Die Killcam trägt den Schriftzug „Wiederholung“ und zeigt alle aktiven Spieler unabhängig von der Sichtregel. Wände bleiben Deckung. Die anderen spielen währenddessen weiter.

Auf der Siegestafel folgt auf den entscheidenden Treffer ein zehnsekündiger Rundflug. Die farbigen Spuren zeigen eure Wege in zeitlicher Reihenfolge. An Kreuzungen liegt der zuletzt gelaufene Abschnitt oben. Portalsprünge und Wiedereinstiege unterbrechen die Spur. **X** wiederholt beides. **A** bestätigt die aktuelle Auswahl, **B** kehrt zur Lobby zurück. Die ersten drei Sekunden sind gesperrt.

Die Aufnahme bleibt im Arbeitsspeicher des aktuellen Tabs. Das Spiel speichert Positionen und kurze Ausschnitte der Spielsimulation. Mit der nächsten Runde oder der Rückkehr zur Lobby wird die Aufnahme verworfen. Ein Update mitten in der Runde kann nur Wege seit Beginn der Aufzeichnung zeigen.

## Lokal entwickeln

Node.js 22.19 oder neuer und npm verwenden.

```sh
npm ci
npm run dev
```

Der Server läuft standardmäßig auf Port 3000. `npm run build` aktualisiert die Dateien in `dist/` und erstellt zusätzlich eine offline spielbare `Ghostshot.html`. Mit `npm start` wird ein bestehender Build gestartet.

### GitHub Pages

Bei jedem Push auf `main` baut [der Pages-Workflow](.github/workflows/pages.yml) das Spiel und veröffentlicht nur den Inhalt von `dist/`. Für einen eigenen Fork unter **Settings → Pages → Source** die Option **GitHub Actions** wählen. Über **Actions → Deploy Ghostshot to GitHub Pages → Run workflow** lässt sich der Build auch manuell auf `main` starten.

### Live-Updates

Die geöffnete Web-App prüft alle 4,5 Sekunden die Datei `release.json`. Ein neuer Build ersetzt die Spielmodule und das Stylesheet im laufenden Tab. Die Sitzung mit Spielern, Positionen, Eingaben und Punkten bleibt in `boot.js`. Änderungen am Startcode selbst erfordern ein erneutes Öffnen. Eine manuelle Seitenaktualisierung beendet die lokale Sitzung. Die Offline-Datei enthält Musik und Effekte und bezieht keine Updates.

`npm test` erstellt einen unabhängigen Test-Build in `staging/` und startet Playwright auf Port 3100. Bei fehlendem System-Chromium einmal `npx playwright install chromium` ausführen. Die Gamepad-Tests simulieren Xbox-Controller über die Browser-API. Die Tests veröffentlichen keine neuen Builds.

## Entwicklung und Assets

Die 3D-Darstellung nutzt Three.js. Stadt, Figuren, Waffen und Pixelgrafik entstehen aus den Modulen in `src/`. Die Musik „Nightshift“, die vierzehn zusätzlichen Themenstücke und die Soundeffekte wurden für Ghostshot erzeugt. Die Schriftarten Press Start 2P und Space Grotesk werden über Fontsource lokal eingebunden.

### Netzwerk testen

Die automatisierten Online-Tests verwenden einen lokalen MQTT-Server. Mit `VITE_GHOSTSHOT_MQTT=wss://example.org/mqtt npm run build` könnt ihr für alle Geräte denselben eigenen MQTT-Server festlegen. Er muss anonyme WebSocket-Verbindungen und das Senden und Abonnieren von Themen unter `ghostshot/v1/` erlauben. Verwendet für private Server eine eigene gehostete Version auf allen Geräten.
