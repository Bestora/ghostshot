import { tr } from './language.js'

export function rules(scoreLimit) {
  return tr(
    '<p>Schau auf die anderen Bildschirme. Leuchtschilder und Schussspuren verraten, wo die anderen stehen.</p><p><strong>Gun Game</strong> · Steige pro Treffer eine Waffe weiter auf. Ein Treffer mit der Klinge gewinnt die Runde. Wer die Klinge hat, wird alle drei bis sieben Sekunden für eine halbe Sekunde sichtbar. Das gilt auch bei „Unsichtbar“.</p><p><strong>Jeder gegen jeden</strong> · Wechsle frei mit Y. Wer zuerst ' +
      scoreLimit +
      ' Punkte hat, gewinnt.</p><p><strong>Roguelike</strong> · Drei Leben und zufällige Waffen. Wähle mit ← ↑ → pro Abschuss ein Upgrade. Nach sechs Sekunden gilt die Mitte. Wer zuletzt steht, gewinnt.</p><p><strong>Zombie-Koop</strong> · Überlebt fünf Wellen. Y wechselt die Waffe. Bleibt 1,25 Sekunden direkt bei einem gefallenen Mitspieler, um ihn wiederzubeleben.</p><p><strong>Sicht</strong> · Echo zeigt Schützen kurz. LB zeigt dir die Umrisse der Gegner durch Wände. Dabei verrätst du kurz dich selbst. Bei „Unsichtbar“ zeigt dich ein Schuss nicht. Sammle ein violettes Auge ein und drücke LB für ein einmaliges Echo. Nur du siehst ihre Umrisse 1,4 Sekunden lang durch Wände. Sichtbar zeigt alle Geister. Dauer-Echo zeigt allen dauerhaft die Umrisse durch Wände. Pfeile am Bildrand zeigen die Richtung zu Gegnern außerhalb des Blickfelds.</p><p>Grün gibt Turbo, Gelb Schnellfeuer mit doppeltem Projektiltempo und Blau einen Schild. Nach dem Wiedereinstieg schützt dich ein Schild für drei Sekunden oder bis du feuerst.</p>',
    `<p>Watch the other screens. Signs and projectile trails give away where everyone is.</p>
    <p><strong>Gun Game</strong> · Each kill advances you to the next weapon. Land a hit with the blade to win. Every three to seven seconds, the blade wielder becomes visible for half a second, even in Invisible mode.</p>
    <p><strong>Free-for-all</strong> · Switch weapons with Y. First to ${scoreLimit} ${scoreLimit === 1 ? 'point' : 'points'} wins.</p>
    <p><strong>Roguelike</strong> · You get three lives and random weapons. Choose an upgrade with ← ↑ → at the start and after each kill. After six seconds you get the middle option. Last player standing wins.</p>
    <p><strong>Zombie co-op</strong> · Survive five waves together. Y switches weapons. Stand next to a downed teammate for 1.25 seconds to revive them.</p>
    <p><strong>Visibility</strong> · In Echo mode, firing briefly reveals you. Press LB to see outlines through walls. This also briefly exposes you. In Invisible mode shots keep you hidden. Collect a purple eye and press LB to see outlines through walls for 1.4 seconds. Only your screen shows them. Visible mode shows everyone in sight. Always-on Echo shows everyone’s outlines through walls at all times. Arrows point to opponents outside your view.</p>
    <p>Green boosts movement speed. Yellow increases fire rate and doubles projectile speed. Blue gives you a shield. When you respawn you have three seconds of protection or until your first shot.</p>`,
  )
}

export function controlsHelp() {
  return tr(
    '<p><strong>Menüs</strong> · Steuerkreuz oder linker Stick navigieren. A wählt aus, B geht zurück. Links und rechts ändern Werte. Mit dem rechten Stick scrollen.</p><p><strong>Lobby</strong> · A beitreten, B verlassen, X Modus, Y oder RB nächste Karte, LB vorherige Karte. Auf „Spiel starten“ ändern links und rechts den Look. Mit A auf einem freien Platz einen Bot hinzufügen oder wieder entfernen. ☰ startet die Runde.</p><p><strong>Xbox</strong> · Linker Stick läuft, rechter zielt. RT feuert, LT zoomt mit der Lanze. Für den Bogen RT halten und zum Schießen loslassen. LB löst ein Echo aus. Menü pausiert.</p><p><strong>Karten</strong> · A katapultiert dich von einem goldenen Ring nach oben. X versetzt dich von einem türkisen oder pinken Portal zum Ring derselben Farbe. Sammle bei „Unsichtbar“ violette Augen für LB.</p><p><strong>Wallrun</strong> · Mit A seitlich an eine Wand springen, daran entlanglaufen und mit A abstoßen.</p><p><strong>Pause</strong> · X schaltet die Sicht um, Y ändert das Projektiltempo und RB schaltet Impact Frames um. LT aktiviert UFOs mit Traktorstrahlen, RT die Schockwellen des T-Rex. Beides lässt sich kombinieren.</p><p><strong>Solo</strong> · WASD, Maus oder Pfeiltasten, Klick oder F, Leertaste, Q für Echo, E für Waffenwechsel, P für Pause.</p>',
    `<p><strong>Menus</strong> · Navigate with the D-pad or left stick. A selects, B goes back. Press left or right to adjust values. Scroll with the right stick.</p>
    <p><strong>Lobby</strong> · A joins, B leaves. X changes mode. Press Y or RB for the next map, LB for the previous one. With Start Game selected, press left or right to change your style. Select a free slot or a bot with A to add or remove a bot. Press ☰ to start.</p>
    <p><strong>Xbox</strong> · Move with the left stick and aim with the right. RT fires. Hold RT to draw the bow and release to shoot. LT zooms with the lance. LB triggers Echo. Menu pauses the game.</p>
    <p><strong>Maps</strong> · Press A on a gold ring to jump to the rooftops. Press X on a turquoise or pink portal to travel to the matching ring. In Invisible mode, collect purple eyes to charge LB.</p>
    <p><strong>Wall run</strong> · Jump toward a wall at an angle with A, run along it and jump again to push off.</p>
    <p><strong>Pause</strong> · X changes visibility, Y adjusts projectile speed and RB toggles Impact Frames. LT enables UFO tractor beams. RT enables T. rex shockwaves. Both can run together.</p>
    <p><strong>Solo</strong> · Move with WASD, aim with the mouse or arrow keys, fire with a click or F, jump with Space, scan with Q, switch weapons with E and pause with P.</p>`,
  )
}
