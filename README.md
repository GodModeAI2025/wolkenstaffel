# Wolkenstaffel

[**Spielen**](https://godmodeai2025.github.io/wolkenstaffel/)

[**Spielszene als GIF** · 3,0 s](bilder/spiel.gif) · [Vorher und nachher](PROMPT.md#bildvergleich) · [Steuerung](PROMPT.md#bedienung) · [Architektur](docs/ARCHITEKTUR.md)

Drei rote Jets greifen nacheinander an. Rolle in die Kurve, halte die Maschine vor dir im gelben Visier und feuere. Beim letzten Angriff gibt der Träger das Flugdeck frei.

## Start und Steuerung

„Abheben“ anklicken oder die Eingabetaste drücken. Für das Spiel genügen die Datei `index.html` und ein Browser mit WebGL 2. Three.js 0.180.0 ist eingebettet. Alleine kannst du auch ohne Netz spielen. Modelle, Texturen und Ton entstehen im Browser.

- Pfeiltasten oder WASD für Schräglage, Steigen und Sinken. Mit der Maus gedrückt ziehen und feuern.
- J, Leertaste oder Maustaste für Feuer. Halte Q für Zielhilfe und die Umschalttaste für Schub. Weiche einem Gegenangriff durch eine steile Kurve aus.
- Über dem Träger wechselst du mit der Feuertaste auf die Bremse. Lass Q beim Anflug gedrückt. Wer zu schnell ist oder die Spur verfehlt, startet erneut durch.
- Auf dem Handy links steuern. Die rechte Seite bietet Schub, Zielhilfe und Feuer oder Bremse.
- Im Einzelspiel mit P oder Escape pausieren oder weiterspielen.
- Der Lautsprecher schaltet den Ton um.

## Online zu zweit

Zwei Piloten wehren dieselben drei Angriffe ab. Alle verbliebenen Jets müssen auf getrennten Spuren landen. Ist eine Maschine verloren, sieht ihr Pilot dem anderen beim Flug zu.

1. Auf der Startseite „Online zu zweit“ wählen. „Raum erstellen“ anklicken und den Link an eine Person schicken. Den Tab geöffnet lassen.
2. Link auf dem zweiten Gerät öffnen und „Beitreten“ wählen. Sobald beide da sind, startet die erste Person die Runde.
3. Die Online-Anzeige öffnet die gemeinsame Pause. Nach einer kurzen Unterbrechung auf „Fortsetzen“ drücken. Für eine Revanche stimmen beide zu.

Die Leitung berechnet den gemeinsamen Spielstand. Die zweite Seite übermittelt ihre Eingaben. Das Spiel prüft Form, Werte und Rundenkennung der empfangenen Nachrichten. Die Reaktionszeit auf dem zweiten Gerät hängt von der Verbindung ab.

Den Link privat behandeln. Er öffnet den freien Platz. Für den Verbindungsaufbau werden PeerJS Cloud und Google STUN verwendet. Beim direkten Spielen kann die andere Person deine IP-Adresse sehen. Bei gesperrten Verbindungen hilft gegebenenfalls ein eigener TURN-Server. Einstellungen dafür bleiben im Tab. Wird der Tab mit dem Spielstand geschlossen, ist die Runde beendet. [Technik und Datenschutz](docs/ARCHITEKTUR.md)

Die Einstellung für den Ton bleibt lokal im Browser.

## Bildvergleich

Nach der ersten Kurve zeichnen zwei Spuren den Kreis über den Wolken. Kurz darauf fällt der rote Jet rauchend zur Seite. Der Vergleich zeigt die Nahaufnahme des Absturzes. Beide Aufnahmen zeigen denselben Spielschritt 947 bei gleicher Eingabe und 1152 × 648 Pixeln.

| Vorher | Nachher |
| --- | --- |
| [![Erste Fassung](bilder/vorher.jpg)](bilder/vorher.jpg) | [![Geprüfte Fassung](bilder/nachher.jpg)](bilder/nachher.jpg) |

### Erster Durchgang

1. Die Decklampen überstrahlten die Landelinie. Kleinere Leuchtflächen und sanfteres Sonnenlicht geben ihr den Kontrast zurück.
2. Die Wolken bildeten flache, gleich hohe Reihen. Die Bänke haben unterschiedliche Höhen, Umrisse und Dichten.
3. Die eigenen Kondensstreifen schnitten als weiße Dreiecke ins Bild. Sie entstehen jetzt erst in einiger Entfernung.
4. Die Wasserfläche war zu hell und rosa. Ein tieferes Blau und feinere Reflexe lösen die Inseln vom Wasser.
5. Die Triebwerke ragten aus dem Startbild. Die Kamera setzt etwas weiter hinten an.

### Drei weitere Durchgänge

**Runde 1**

- Die beiden Flugspuren lagen aufeinander. An den schrägen Flügeln wandern die Kondensstreifen auseinander.
- Die rauchende Maschine war in der Totale zu klein. Die Kamera fährt vom Kreis an den Jet heran.
- Der Träger hatte eine geschlossene Wand. Fensterreihen, Plattformen und Antennen gliedern die Brücke.

**Runde 2**

- Beim Aufsetzen fehlte das Fahrwerk. Kurz vor dem Deck klappt es unter dem Rumpf hervor.
- Die Kamera verlor beim Wechsel zur Nahaufnahme den Jet. Sie richtet sich während der Fahrt an seiner aktuellen Position aus.
- Über dem Deck blieb unklar, wann zu bremsen ist. Die Taste wechselt auf Bremse und das Visier zeigt die Rückmeldung.

**Runde 3**

- Die Flammen glichen starren Kegeln. Ein heller Kern und eine unregelmäßige, durchsichtige Hülle zeigen den Schub.
- Nach dem Treffer lief der helle Streifen in den Rauch hinein. Die Spur endet jetzt beim letzten Treffer.
- Der fallende Jet berührte den unteren Bildrand. Die Kamera verfolgt ihn früher und nimmt die Nase mit ins Bild.

## Prüfung und Grenzen

Der erste Flug zeigt den Kreis und endet auf dem Träger. Ein Sturzflug mit Schub prüft die Wolkenschicht und die Niederlage. Ein weiterer Anflug ohne Bremse muss zum Durchstarten führen, bevor die Landung mit Bremse gelingt. Für die erste Sichtung, die drei Verbesserungsrunden und die Schlusskontrolle entstanden je zwölf Bilder in Chrome, davon jeweils mindestens zwei im beschriebenen Moment. Die Bildfolge lässt sich mit Node.js, Playwright und installiertem Google Chrome erneut erzeugen. Der Test steuert den Animationstakt und verwendet die Eingaben des Spiels.

```sh
npm ci --ignore-scripts
node test.cjs wolkenstaffel-bilder
```

Bei normalem Browser-Takt ergab die kurze Messung in Chrome auf einem Mac mit M5 Max 60 Bilder pro Sekunde bei 1440 × 810 Renderpixeln. 95 Prozent der Zeitabstände lagen bei höchstens 16,8 ms. Die Leistung auf anderen Geräten kann abweichen. Schmale Bildschirme und Touch wurden in Chrome emuliert. Eine feste Anzahl von Bändern, Rauchpunkten und Wolken begrenzt den Aufwand.

Die Steuerung bildet ein Flugspiel ab. Wolken sind geschichtete Flächen. Der Träger fängt die Maschine in einem festen Bereich auf. Der Landeanflug beginnt nach der dritten Welle bereits ausgerichtet.

## Nachbauen und prüfen

Für die Entwicklung braucht es Node.js, npm und Google Chrome. Firefox und WebKit werden für die zusätzliche Browserprüfung über Playwright installiert.

```sh
npm ci --ignore-scripts
npm run build
npm run check
npm test
npx playwright install firefox webkit
npm run test:browser
npm run test:online
```

Die Browserprüfung startet die Datei und eine lokale Website jeweils in Chrome, Firefox und WebKit. Sie kontrolliert in Chrome zusätzlich ausgewählte Hinweise zur Barrierefreiheit mit axe-core. Die Online-Prüfung benötigt Internet. Zwei getrennte Chrome-Prozesse öffnen einen echten Raum, unterbrechen die Verbindung und prüfen Fortsetzen, Ergebnis, Revanche und Verlassen. Das ist keine Prüfung an zwei physischen Geräten in verschiedenen Netzen.

[Projektauftrag und Erkenntnisse](PROMPT.md) · [Architektur](docs/ARCHITEKTUR.md)
