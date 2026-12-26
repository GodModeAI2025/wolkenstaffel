# Projektauftrag für Wolkenstaffel

## Spielidee und Umsetzung

12. A jet fight over the clouds

Build me a 3D browser game with a jet fight high above the clouds.
What I do: I fly a dark grey jet with real weight: I roll, pull up and feel the speed. I look for the enemy, hold him in the circle and fire.
The view: behind the jet, with the fire of the two engines in the picture.
The moment: we turn around each other, two white lines draw a circle in the sky, and he falls away with smoke.
The world: evening, a low sun, violet sky, a sea of clouds with holes in it, and through the holes I see the shining water and small islands.
The clouds: thick and soft, I can fly through them and it gets grey and quiet.
The screen: thin lines like in a real cockpit: speed, height and a small arrow to the enemy.
The goal: three waves of enemies. Then I land on a ship.

How to build it:
- Make one page, index.html, in this folder. Use three.js from a CDN. Build every model, picture and sound in code. Nothing to download, nothing to pay for.
- Light comes first, and it fits the weather and the time of day: soft shadows, a real sky that also lights the world, fog that gets thicker far away, film colours and a little glow.
- Nothing may look like clean plastic. Every surface gets small bumps, dirt and a change of colour. No boxes and balls as bodies: round shapes that grow into each other, with joints that move.
- The camera follows softly, gets wider with speed and shakes for a moment on a hit.
- Sound from code: the thing we ride or hold, the wind, every hit.
- It starts with one click and shows the keys for a few seconds. It works with a keyboard and a mouse, and with a finger on a phone.
- 60 pictures a second on a normal laptop. Draw grass, trees and stones as instances, and lower the resolution if it gets slow.
- Now play it yourself. Open it in a hidden Chrome window, press the keys, take 12 screenshots from start to end, two of them exactly in the moment I described, and look at them. Name the three ugliest things and fix them. Do this three times.
- At the end tell me how to start the game and what is still weak.

## Ergänzender Grafikauftrag

17. Make my game look good

Make my browser game look much better. The game is in this folder.
What must stay: how it plays, the keys, the speed, the levels and all rules. Do not make the world bigger and do not add new modes.
First look: start the game, play it and take 12 screenshots. Write down the five things that make it look cheap, the worst first.
Then fix them in this order: light and shadows, the sky and the air far away, the surfaces, the colours of the picture, the camera. Small things like grass, dust and sparks come last.
Show me one picture from before and one from after, from the same place in the game.
If something would make the game slower than 60 pictures a second on a normal laptop, leave it out and tell me.

## Ergänzungen zum Einzelspiel

Veröffentliche das Spiel in einem eigenen öffentlichen Git-Repository mit GitHub Pages. Die gesamte Anwendung öffnet sich direkt als `index.html`. Behalte beim Verbessern der Grafik die ursprünglichen Regeln und Eingaben bei. Ergänze ausdrücklich den Online-Modus für zwei getrennte Geräte per Einladungslink.

Zwei Piloten wehren dieselben drei Angriffe ab. Alle verbliebenen Jets müssen auf getrennten Spuren landen. Ist eine Maschine verloren, sieht ihr Pilot dem anderen beim Flug zu.

Prüfe vor eigener Physik, Gelände, Navigation oder Effekten geeignete Bibliotheken. Bewerte Jolt Physics, Godot, Terrain3D, Godot Voxel, Recast Navigation und Effekseer nach der konkreten Aufgabe und der Browserplattform. Nutze eine festgelegte Three.js-Fassung vom CDN und bette sie beim Bau mit der Lizenz ein. Die Entscheidung und ihre Kosten stehen im [Bauplan](docs/ARCHITEKTUR.md).

## Erkenntnisse aus den Proben

Three.js bestimmt die Blickrichtung und den Winkel zwischen Flugbahn und Ziel mit Vektoren. Ein zeitlich geglätteter Rollwinkel und die Geschwindigkeit steuern den Kurvenflug. Für die Landung zählen Abstand zur Mittellinie, Höhe, Schräglage und Tempo. Nach einer verspäteten Steuerung braucht die Zielhilfe einen engeren Wendekreis. Der Test lässt den Gast die erste Salve allein fliegen.

- Die Decklampen überstrahlten die Landelinie. Kleinere Leuchtflächen und sanfteres Sonnenlicht geben ihr den Kontrast zurück.
- Die Wolken bildeten flache, gleich hohe Reihen. Die Bänke haben unterschiedliche Höhen, Umrisse und Dichten.
- Die eigenen Kondensstreifen schnitten als weiße Dreiecke ins Bild. Sie entstehen jetzt erst in einiger Entfernung.
- Die Wasserfläche war zu hell und rosa. Ein tieferes Blau und feinere Reflexe lösen die Inseln vom Wasser.
- Die Triebwerke ragten aus dem Startbild. Die Kamera setzt etwas weiter hinten an.

**Sichtung 1**

- Die beiden Flugspuren lagen aufeinander. An den schrägen Flügeln wandern die Kondensstreifen auseinander.
- Die rauchende Maschine war in der Totale zu klein. Die Kamera fährt vom Kreis an den Jet heran.
- Der Träger hatte eine geschlossene Wand. Fensterreihen, Plattformen und Antennen gliedern die Brücke.

**Sichtung 2**

- Beim Aufsetzen fehlte das Fahrwerk. Kurz vor dem Deck klappt es unter dem Rumpf hervor.
- Die Kamera verlor beim Wechsel zur Nahaufnahme den Jet. Sie richtet sich während der Fahrt an seiner aktuellen Position aus.
- Über dem Deck blieb unklar, wann zu bremsen ist. Die Taste wechselt auf Bremse und das Visier zeigt die Rückmeldung.

**Sichtung 3**

- Die Flammen glichen starren Kegeln. Ein heller Kern und eine unregelmäßige, durchsichtige Hülle zeigen den Schub.
- Nach dem Treffer lief der helle Streifen in den Rauch hinein. Die Spur endet jetzt beim letzten Treffer.
- Der fallende Jet berührte den unteren Bildrand. Die Kamera verfolgt ihn früher und nimmt die Nase mit ins Bild.

## Erneute Abnahme

Der erste Flug zeigt den Kreis und endet auf dem Träger. Ein Sturzflug mit Schub prüft die Wolkenschicht und die Niederlage. Ein weiterer Anflug ohne Bremse muss zum Durchstarten führen, bevor die Landung mit Bremse gelingt. Nach der ersten Kurve zeichnen zwei Spuren den Kreis über den Wolken. Kurz darauf fällt der rote Jet rauchend zur Seite. Der Vergleich zeigt die Nahaufnahme des Absturzes. Prüfe den Vergleich bei identischer Eingabefolge. Miss die Bildrate mit laufender Uhr. Prüfe Start und Steuerung bei 320 Pixeln Breite, Hoch- und Querformat. Spiele zu zweit bis zur Wertung, trenne den Datenkanal und prüfe Wiederaufnahme und Revanche. Protokolliere, was wirklich auf Geräten und was in Browserprozessen geprüft wurde.

Die Steuerung bildet ein Flugspiel ab. Wolken sind geschichtete Flächen. Der Träger fängt die Maschine in einem festen Bereich auf. Der Landeanflug beginnt nach der dritten Welle bereits ausgerichtet.

## Grafik und Steuerung · 26. Dezember 2026

Fange die drei Jets ab und lande auf dem Träger. Nutze die Zielhilfe, um den Anflug auszurichten. Erhalte Regeln, Spielstände und vorhandene Spielarten. Nutze die bestehende Darstellung und Eingabesteuerung. Zeige die nächste Aktion vor dem Auslösen und gib nach der Eingabe eine sichtbare Rückmeldung. Bewahre das Solospiel ohne Netz und den zweiten Platz per Einladungslink.

### Bedienung

Pfeile – Rollen und Höhe · J / Klick – Feuern, bei der Landung bremsen · Q halten – Zielhilfe · Umschalt – Schub

Links steuern, rechts „Zielhilfe“ halten. Bei gelbem Visier feuern. „Feuer“ bremst beim Landen.

### Was sich im Spiel gezeigt hat

Über dem Träger bekommt die Feuertaste eine zweite Aufgabe. Die Hilfe beschreibt den Wechsel zur Bremse vor dem ersten Start.

Eine tiefere violette Himmelsfarbe trennt die hellen Wolken von den Flügeln. Der Blick im Hochformat rückt die Maschine aus dem Bereich der Starttasten.

### Wiederholbare Prüfung

Prüfe das Querformat auch mit eingeblendeter Safari-Leiste. Bei 852 × 283 Pixeln bleiben links und rechts je 59 Pixel und unten 20 Pixel für den Geräterand frei. Kontrolliere die Bildschirme in beiden Drehrichtungen.

Drehe das Gerät nach dem Start. Prüfe, dass der Spielhinweis und im Duell die Anzeige für den zweiten Platz die Steuerung frei lassen. Im flachen Querformat steht der Hinweis zwischen dem Steuerknüppel und den drei Flugaktionen.

Die Zielhilfe halten, bei gelbem Visier feuern und beim Anflug mit derselben Taste bremsen. Das Ergebnis auf dem Flugdeck prüfen.

Mit eingerichteter Testumgebung laufen `npm test`, `npm run test:browser`, `npm run test:online`. Für die letzte Prüfung brauchen die beiden Browser eine Netzverbindung. Die [Architektur](docs/ARCHITEKTUR.md) nennt die verwendeten Bausteine und die Grenzen der Prüfung.

### Bildvergleich

Bild 6 von 12, Spielschritt 947 im selben Ablauf. [Spielszene als GIF ansehen](bilder/spiel.gif).

| Vorher | Nachher |
| --- | --- |
| ![Wolkenstaffel vor der Änderung](bilder/steuerung-vorher.jpg) | ![Wolkenstaffel nach der Änderung](bilder/steuerung-nachher.jpg) |
