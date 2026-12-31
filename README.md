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
| Menü auswählen und bestätigen | Steuerkreuz und A | Maus |

Für einen Wallrun schräg auf eine Wand zuspringen und weiter parallel zur Wand laufen. Erneut springen, um sich abzustoßen.

In der Lobby wechselt **X** den Modus, **Y** die Karte und das Steuerkreuz links und rechts den Look. **B** gibt den eigenen Platz frei. Ein Klick auf eine freie Karte fügt einen Bot hinzu. Bei Verbindungsverlust pausiert das Spiel. Ein Ersatzcontroller kann mit **A** den fehlenden Platz übernehmen. Danach mit **Menü ☰** fortsetzen.

## Spielregeln

- Im Gun Game erhält jeder nach einem Treffer die nächste Waffe. Die Reihenfolge ist Rakete, Wirbel, Diskus, Lanze, Fächer, Granate, Bogen, Pulsar und Klinge. Für den Sieg ist ein Nahkampftreffer nötig.
- Im Modus „Jeder gegen jeden“ sind die Waffen frei wählbar. Das Punkteziel legt ihr in den Einstellungen fest.
- Die Sichtregel lässt sich in der Pause mit **X** ändern. Im Modus „Echo“ enttarnt ein Schuss kurz den Schützen. Ein Echo deckt erreichbare Gegner und den Auslöser auf. „Unsichtbar“ blendet Gegner vollständig aus und deaktiviert Echo. „Sichtbar“ zeigt alle Figuren. Feste Hindernisse blockieren die Sicht.
- Mit **Y** wechselt ihr in der Pause das Projektiltempo zwischen 50 und 150 Prozent. Die farbigen Spuren verraten die Schussrichtung. Der Diskus prallt bis zu dreimal ab. Pfeile und Granaten haben eine gebogene Flugbahn.
- Ein grüner Blitz erhöht das Lauftempo, gelbe Pfeile die Feuerrate. Beides gilt acht Sekunden. Ein blauer Schild blockiert einen Treffer innerhalb von 14 Sekunden. Power-ups erscheinen nach 17 Sekunden erneut.
- Beim Wiedereinstieg sucht das Spiel einen möglichst geschützten Standort. Der Schutz dauert drei Sekunden und endet mit dem ersten eigenen Angriff. Die Siegerehrung sperrt alle Aktionen drei Sekunden lang.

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
