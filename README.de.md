# Ghostshot

[English](README.md)

Lokaler 3D-Splitscreen-Shooter für zwei bis vier Personen am selben Bildschirm. Zum Üben genügt ein Controller oder eine Tastatur mit Maus. Im Einzelspiel ergänzt Ghostshot automatisch einen Bot. Im Zombie-Koop könnt ihr allein antreten.

**Epilepsiewarnung** · Die standardmäßig aktiven Impact Frames erzeugen starke Lichteffekte und Kamerabewegungen. Bei Lichtempfindlichkeit vor dem Spiel unter **Einstellungen** mit **RB** ausschalten.

## Spielen

Öffnet [Ghostshot auf GitHub Pages](https://bestora.github.io/ghostshot/) in einem eigenen Tab, am besten in Chrome oder Edge mit WebGL 2. Die Gamepad-API benötigt einen sicheren Kontext wie HTTPS oder localhost. Falls der Browser den Ton sperrt, einmal in das Fenster klicken.

Ghostshot startet bei deutscher Browsersprache auf Deutsch, sonst auf Englisch. Wählt in den Einstellungen oben **Sprache / Language**, um zwischen **Auto**, **English** und **Deutsch** zu wechseln. Die Auswahl gilt für alle am Bildschirm und bleibt gespeichert, wenn der Browser lokalen Speicher zulässt.

Jeder verbindet seinen Xbox-Controller über USB oder Bluetooth und drückt in der Lobby **A**. Mit **Menü ☰** startet ihr das Match. Ein Spieler mit Tastatur ist nicht erforderlich.

| Aktion | Xbox | Tastatur und Maus im Solomodus |
|---|---|---|
| Bewegen und zielen | Linker und rechter Stick | WASD und Maus oder Pfeiltasten |
| Feuern | RT | Linksklick oder F |
| Bogen spannen | RT halten und loslassen | Linksklick oder F halten und loslassen |
| Lanze vergrößern | LT | Linke Umschalttaste |
| Springen | A | Leertaste |
| Echo | LB | Q |
| Waffenwechsel im freien Spiel und Zombie-Koop | Y | E |
| Roguelike-Upgrade | Steuerkreuz ← ↑ → | 1, 2, 3 |
| Pause | Menü ☰ | P |
| Menüauswahl | Steuerkreuz oder linker Stick, A bestätigen, B zurück | Maus |
| Längere Texte lesen | Rechter Stick | Mausrad |
| Einstellungen ändern | Hoch/runter zum Feld, links/rechts für den Wert | Maus |
| Impact Frames | RB in der Pause oder den Einstellungen | Klick auf „Impact Frames“ |
| Aliens und Dinosaurier in der Pause ein- oder ausschalten | LT und RT | Klick auf die Option |
| Katapult | A im goldenen Ring | Leertaste |
| Portal | X im türkisfarbenen oder pinken Ring | X |
| Siegtreffer und Laufwege erneut ansehen | X auf der Siegestafel | Klick auf „Wiederholung“ |

Für einen Wallrun schräg auf eine Wand zuspringen und weiter parallel zur Wand laufen. Erneut springen, um sich abzustoßen.

In der Lobby wechselt **X** den Modus. **Y** oder **RB** wählt die nächste Karte, **LB** die vorherige. Wenn „Spiel starten“ ausgewählt ist, ändern links und rechts den eigenen Look. Es gibt acht Looks, darunter vier Anime-Figuren. Mit **↑** erreicht ihr die Spielerplätze, mit **↑ ↑** die Einstellungen. Mit **A** auf einem freien Platz fügt ihr einen Bot hinzu oder entfernt ihn wieder. Über **↓** erreicht ihr die Modus- und Kartenauswahl, über **↓ ↓** die Hilfe. **B** gibt den eigenen Platz frei.

Bei Verbindungsverlust pausiert das Spiel. Ein Ersatzcontroller kann mit **A** den fehlenden Platz übernehmen. Danach mit **Menü ☰** fortsetzen.

## Karten

Alle 13 Karten haben einen eigenen Grundriss auf 52 × 52 Spieleinheiten. Jede bietet mindestens zwei Tunnel und 18 Power-ups. Bei „Unsichtbar“ erscheinen zusätzlich drei violette Augen. Für die Boni auf Brücken und Tunneldächern müsst ihr hinaufklettern.

Drückt **A** auf einem goldenen Katapult, um auf die Dächer zu springen. Mit **X** auf einem Portal reist ihr zum anderen Ring derselben Farbe. Nach drei Sekunden könnt ihr wieder hindurch.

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

Vier bewegliche Plattformen tragen euch über die Straßen. Bälle, Tische, Stühle und Sonnenschirme reagieren auf Schüsse und Stöße. Die Szenarien lassen sich kombinieren. UFOs heben euch mit Traktorstrahlen an. Springt über die Schockwellen des T-Rex.

## Spielregeln

- Im Gun Game erhält jeder nach einem Treffer die nächste Waffe. Die Reihenfolge ist Rakete, Schwarm, Komet, Wirbel, Prisma, Flipper, Doppelhelix, Diskus, Lanze, Fächer, Granate, Säge, Bogen, Pulsar und Klinge. Für den Sieg ist ein Nahkampftreffer nötig.
- Der Schwarm lenkt drei Mikroraketen in Richtung sichtbarer Ziele. Der Komet schlägt im Bogen ein. Das Prisma zerfällt nach 3,2 Metern in fünf Splitter. Der Flipper wird bei bis zu sechs Abprallern schneller. Die Doppelhelix verschießt zwei umeinander kreisende Projektile. Die Säge schießt bei gehaltenem RT alle 0,52 Sekunden. Sie kehrt an der ersten Wand oder nach 14 Metern um und kann auf dem Hin- und Rückweg treffen.
- Im Modus „Jeder gegen jeden“ sind die Waffen frei wählbar. Das Punkteziel legt ihr in den Einstellungen fest.
- Im Roguelike starten alle mit drei Leben. Bei einem Abschuss wechseln beide Beteiligten die Waffe. Ihr erhaltet zu Beginn und nach jedem eigenen Abschuss drei Upgrades zur Auswahl. Nach sechs Sekunden gilt die Mitte. Wer zuletzt übrig bleibt, gewinnt.
- Im Zombie-Koop überlebt ihr zusammen fünf Wellen mit einem Boss zum Schluss. Ihr startet mit drei Lebenspunkten und könnt euch gegenseitig keinen Schaden zufügen. Bleibt 1,25 Sekunden direkt bei einem gefallenen Mitspieler, um ihn mit zwei Lebenspunkten zurückzuholen. Zwischen den Wellen heilen stehende Spieler einen Punkt.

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

Node.js 22.12 oder neuer und npm verwenden.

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

Die 3D-Darstellung nutzt Three.js. Stadt, Figuren, Waffen und Pixelgrafik entstehen aus den Modulen in `src/`. Die Musik „Nightshift“, die elf zusätzlichen Themenstücke und die Soundeffekte wurden für Ghostshot erzeugt. Die Schriftarten Press Start 2P und Space Grotesk werden über Fontsource lokal eingebunden.
