# Ghostshot

Lokaler 3D-Splitscreen-Shooter für zwei bis vier Personen am selben Bildschirm. Zum Üben genügt ein Controller oder eine Tastatur mit Maus. In diesem Fall ergänzt das Spiel automatisch einen Bot.

## Spielen

Öffnet die Web-App in einem eigenen Tab, am besten in Chrome oder Edge mit WebGL 2. Die Gamepad-API benötigt einen sicheren Kontext wie HTTPS oder localhost. Falls der Browser den Ton sperrt, einmal in das Fenster klicken.

Jeder verbindet seinen Xbox-Controller über USB oder Bluetooth und drückt in der Lobby **A**. Mit **Menü ☰** startet ihr das Match. Ein Spieler mit Tastatur ist nicht erforderlich.

| Aktion | Xbox | Tastatur und Maus im Solomodus |
|---|---|---|
| Bewegen und zielen | Linker und rechter Stick | WASD und Maus oder Pfeiltasten |
| Feuern | RT | Linksklick oder F |
| Bogen spannen | RT halten und loslassen | Linksklick oder F halten und loslassen |
| Lanze vergrößern | LT | Linke Umschalttaste |
| Springen | A | Leertaste |
| Echo | LB | Q |
| Waffenwechsel im freien Spiel | Y | E |
| Pause | Menü ☰ | P |
| Menüauswahl | Steuerkreuz oder linker Stick, A bestätigen, B zurück | Maus |
| Längere Texte lesen | Rechter Stick | Mausrad |
| Einstellungen ändern | Hoch/runter zum Feld, links/rechts für den Wert | Maus |
| Impact Frames | RB in der Pause oder den Einstellungen | Klick auf „Impact Frames“ |
| Katapult in Neon City | A im goldenen Ring | Leertaste |
| Portal in Cyberdocks | X im türkisfarbenen oder pinken Ring | X |
| Siegtreffer und Laufwege erneut ansehen | X auf der Siegestafel | Klick auf „Wiederholung“ |

Für einen Wallrun schräg auf eine Wand zuspringen und weiter parallel zur Wand laufen. Erneut springen, um sich abzustoßen.

In der Lobby wechselt **X** den Modus und **Y** die Karte. Wenn „Spiel starten“ ausgewählt ist, ändern links und rechts den eigenen Look. Mit **↑** erreicht ihr die Spielerplätze, mit **↑ ↑** die Einstellungen. Mit **A** auf einer freien Karte fügt ihr einen Bot hinzu oder entfernt ihn wieder. Über **↓** erreicht ihr die Modus- und Kartenauswahl, über **↓ ↓** die Hilfe. **B** gibt den eigenen Platz frei.

Bei Verbindungsverlust pausiert das Spiel. Ein Ersatzcontroller kann mit **A** den fehlenden Platz übernehmen. Danach mit **Menü ☰** fortsetzen.

## Karten

Neon City und Cyberdocks messen je 52 × 52 Spieleinheiten. Jede Karte bietet zwei Tunnel, erhöhte Routen und 18 Power-ups. Bei „Unsichtbar“ erscheinen zusätzlich drei violette Augen. Auch auf den Brücken und Tunneldächern liegen Boni. Wer sich darunter befindet, muss erst hinauf.

- In Neon City fährt eine Schwebebahn zwischen Pagoden und einer riesigen Glückskatze. Mit **A** auf einem der sechs goldenen Katapulte erreicht ihr die Dächer. Sucht die Tunnel METRO und FLUX.
- In Cyberdocks schweben leuchtende Quallen über dem Hafen mit Kraken, U-Boot und den Tunneln PIER 1 und PIER 2. Mit **X** auf einem Portal reist ihr zum anderen Ring derselben Farbe. Nach drei Sekunden könnt ihr wieder hindurch.

## Spielregeln

- Im Gun Game erhält jeder nach einem Treffer die nächste Waffe. Die Reihenfolge ist Rakete, Schwarm, Komet, Wirbel, Prisma, Flipper, Doppelhelix, Diskus, Lanze, Fächer, Granate, Säge, Bogen, Pulsar und Klinge. Für den Sieg ist ein Nahkampftreffer nötig.
- Der Schwarm lenkt drei Mikroraketen in Richtung sichtbarer Ziele. Der Komet schlägt im Bogen ein. Das Prisma zerfällt nach 3,2 Metern in fünf Splitter. Der Flipper wird bei bis zu sechs Abprallern schneller. Die Doppelhelix verschießt zwei umeinander kreisende Projektile. Die Säge kehrt an der ersten Wand oder nach zwölf Metern zu euch zurück.
- Im Modus „Jeder gegen jeden“ sind die Waffen frei wählbar. Das Punkteziel legt ihr in den Einstellungen fest.
- Die Sichtregel lässt sich in der Pause mit **X** ändern. Im Modus „Echo“ enttarnt ein Schuss kurz den Schützen. Ein Echo deckt erreichbare Gegner und den Auslöser auf. „Sichtbar“ zeigt alle Figuren. Feste Hindernisse blockieren die Sicht.
- Bei „Unsichtbar“ verrät euch kein Schuss. Sammelt ein violettes Auge ein, um eine Echo-Ladung zu erhalten. Drückt **LB**, um 1,4 Sekunden lang die Gegner zu sehen. Nur euer eigener Bildschirm zeigt sie. Ihr könnt eine Anwendung aufheben. Das Auge erscheint 17 Sekunden nach dem Einsammeln erneut.
- Auf der letzten Waffenstufe im Gun Game wird der Spieler mit der Klinge für eine halbe Sekunde sichtbar, auch bei „Unsichtbar“. Der Abstand wird jedes Mal neu zwischen drei und sieben Sekunden gewählt. Bei „ENTTARNT“ können euch die anderen sehen, sofern ihr nicht in Deckung seid.
- Impact Frames heben Treffer für die beiden Beteiligten mit einem kurzen Standbild hervor. Sie sind standardmäßig eingeschaltet. Mit **RB** in der Pause oder in den Einstellungen schaltet ihr sie um.
- Mit **Y** wechselt ihr in der Pause das Projektiltempo zwischen 50 und 150 Prozent. Die farbigen Spuren verraten die Schussrichtung. Der Diskus prallt bis zu dreimal ab. Pfeile und Granaten haben eine gebogene Flugbahn.
- Ein grüner Blitz erhöht das Lauftempo, gelbe Pfeile die Feuerrate. Beides gilt acht Sekunden. Ein blauer Schild blockiert einen Treffer innerhalb von 14 Sekunden. Power-ups erscheinen nach 17 Sekunden erneut.
- Beim Wiedereinstieg sucht das Spiel einen möglichst geschützten Standort. Der Schutz dauert drei Sekunden und endet mit dem ersten eigenen Angriff. Die Siegerehrung sperrt alle Aktionen drei Sekunden lang. Musik und Kampfeffekte pausieren. Nur der Siegerton spielt einmal.

## Killcam und Rundenrückblick

Nach einem Treffer seht ihr während des Wiedereinstiegs die letzten Momente aus Sicht des Schützen. Die Killcam zeigt alle aktiven Spieler unabhängig von der Sichtregel. Wände bleiben Deckung. Die anderen spielen währenddessen weiter.

Auf der Siegestafel folgt auf den entscheidenden Treffer ein zehnsekündiger Rundflug. Die farbigen Spuren zeigen eure Wege in zeitlicher Reihenfolge. Portalsprünge und Wiedereinstiege unterbrechen die Spur. **X** wiederholt beides. **A** bestätigt die aktuelle Auswahl, **B** kehrt zur Lobby zurück. Die ersten drei Sekunden sind gesperrt.

Die Aufnahme bleibt im Arbeitsspeicher des aktuellen Tabs. Das Spiel speichert Positionen und kurze Ausschnitte der Spielsimulation. Mit der nächsten Runde oder der Rückkehr zur Lobby wird die Aufnahme verworfen. Ein Update mitten in der Runde kann nur Wege seit Beginn der Aufzeichnung zeigen.

## Lokal entwickeln

Node.js 22.12 oder neuer und npm verwenden.

```sh
npm ci
npm run dev
```

Der Server läuft standardmäßig auf Port 3000. `npm run build` aktualisiert die Dateien in `dist/` und erstellt zusätzlich eine offline spielbare `Ghostshot.html`. Mit `npm start` wird ein bestehender Build gestartet.

Die geöffnete Web-App prüft alle 4,5 Sekunden die Datei `release.json`. Ein neuer Build ersetzt die Spielmodule und das Stylesheet im laufenden Tab. Die Sitzung mit Spielern, Positionen, Eingaben und Punkten bleibt in `boot.js`. Änderungen am Startcode selbst erfordern ein erneutes Öffnen. Eine manuelle Seitenaktualisierung beendet die lokale Sitzung. Die Offline-Datei enthält Musik und Effekte und bezieht keine Updates.

`npm test` erstellt einen unabhängigen Test-Build in `staging/` und startet Playwright auf Port 3100. Bei fehlendem System-Chromium einmal `npx playwright install chromium` ausführen. Die Gamepad-Tests simulieren Xbox-Controller über die Browser-API. Die Tests veröffentlichen keine neuen Builds.

## Entwicklung und Assets

Die 3D-Darstellung nutzt Three.js. Stadt, Figuren, Waffen und Pixelgrafik entstehen aus den Modulen in `src/`. Die Musik „Nightshift“ und die sieben Effekte wurden für Ghostshot erzeugt. Die Schriftarten Press Start 2P und Space Grotesk werden über Fontsource lokal eingebunden.
