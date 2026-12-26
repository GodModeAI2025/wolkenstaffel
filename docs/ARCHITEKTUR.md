# Architektur von Wolkenstaffel

Stand der Umsetzung vom 25. Dezember 2026

## Eine Datei für den Browser

Die Quelle in `src/spiel.js` und die zugehörigen Module werden durch esbuild zusammengefasst. `baue.cjs` setzt sie in `src/rahmen.txt` ein. Die erzeugte `index.html` steht mit im Projekt. `npm run check` vergleicht den Bau bytegenau mit dieser Datei. Abhängigkeiten und transitive Fassungen sind im Lockfile festgehalten.

Das Archiv unter `vendor/three` enthält die beiden JavaScript-Module und den Lizenztext aus [Three.js 0.180.0 auf jsDelivr](https://cdn.jsdelivr.net/npm/three@0.180.0/). Die Build-Prüfung vergleicht diese Dateien und das Verbindungsmodul mit ihren SHA-256-Prüfsummen. Eine Inhaltsrichtlinie lässt nur die eingebetteten Skripte mit den beim Bau berechneten Prüfsummen zu. Das Einzelspiel funktioniert ohne CDN oder Spielserver. Alle Bilder und Klänge der laufenden Anwendung entstehen in Programmcode.

## Entscheidung über die Spieltechnik

Three.js bestimmt die Blickrichtung und den Winkel zwischen Flugbahn und Ziel mit Vektoren. Ein zeitlich geglätteter Rollwinkel und die Geschwindigkeit steuern den Kurvenflug. Für die Landung zählen Abstand zur Mittellinie, Höhe, Schräglage und Tempo. Nach einer verspäteten Steuerung braucht die Zielhilfe einen engeren Wendekreis. Der Test lässt den Gast die erste Salve allein fliegen.

Die Oberfläche nutzt HTML und die Dialoge des Browsers. [Three.js](https://github.com/mrdoob/three.js) verarbeitet die Szene und die Kamera. [Godot](https://github.com/godotengine/godot), [Terrain3D](https://github.com/TokisanGames/Terrain3D) und [Godot Voxel](https://github.com/Zylann/godot_voxel) würden für diese Einzeldatei eine weitere Werkzeugkette einführen. Das Gelände wird direkt aus den im Spiel benötigten Daten erzeugt. [Effekseer](https://github.com/effekseer/Effekseer) lohnt sich vor allem mit eigenen Effektdateien und einem Editor. Die hier benötigten kurzen Effekte entstehen mit den vorhandenen Geometrien und Materialien.

Eine vollständige Starrkörpersimulation mit [Jolt](https://github.com/jrouwe/JoltPhysics) würde hier keine zusätzliche Spielregel tragen. Ein begehbares Netz aus [Recast und Detour](https://github.com/recastnavigation/recastnavigation) wäre erst bei frei navigierenden Figuren auf einem komplexen Boden nützlich.

## Online auf zwei Geräten

Zwei Piloten wehren dieselben drei Angriffe ab. Alle verbliebenen Jets müssen auf getrennten Spuren landen. Ist eine Maschine verloren, sieht ihr Pilot dem anderen beim Flug zu.

Die Leitung berechnet den gemeinsamen Spielstand. Die zweite Seite übermittelt ihre Eingaben. Das Spiel prüft Form, Werte und Rundenkennung der empfangenen Nachrichten. Die Reaktionszeit auf dem zweiten Gerät hängt von der Verbindung ab.

`src/duo.js` verwaltet zwei Plätze, eine zufällige Einladung, Rundenwechsel, Pausen und die beiden Zusagen für eine Revanche. Der Schlüssel besteht aus 16 zufälligen Bytes. Er steht hinter dem Doppelkreuz im Link. Dieser Teil wird beim Seitenabruf nicht an den Webserver gesendet. Wer den Link bekommt, kann den freien Platz belegen. Links aus einer lokal geöffneten Datei zeigen auf die veröffentlichte Spielseite.

`src/wire.js` öffnet erst nach einer Aktion die Verbindung zur [PeerJS Cloud](https://peerjs.com/server/cloud). Sie vermittelt die Verbindungsdaten unter einer aus Spielkennung und Einladung abgeleiteten Kennung. Google STUN dient der Suche nach einem direkten Weg. Beide Dienste erfahren Verbindungsdaten. Bei [WebRTC](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Connectivity) kann die Gegenstelle die IP-Adresse sehen. Optional leitet ein selbst gewählter TURN-Dienst die geschützten Pakete weiter. Ein eigener Relay-Dienst ist nicht enthalten.

Das unveränderte `vendor/pq.min.js` schützt den Datenkanal zusätzlich mit ML-KEM-768, P-256 und AES-GCM. Es bindet die Einladung an die Sitzung und enthält die Lizenzhinweise der verwendeten Noble-Bibliotheken. Ein fehlgeschlagener Aufbau führt zu keiner ungeschützten Verbindung. Die Anwendung benötigt weder Tonaufnahme noch Kamera. Nach einer kurzen Unterbrechung können die beiden Tabs weiterspielen. Geht beim Neuladen der Spielstand verloren, muss die Runde neu beginnen.

## Grenzen der Prüfung

Eine feste Anzahl von Bändern, Rauchpunkten und Wolken begrenzt den Aufwand. Die Steuerung bildet ein Flugspiel ab. Wolken sind geschichtete Flächen. Der Träger fängt die Maschine in einem festen Bereich auf. Der Landeanflug beginnt nach der dritten Welle bereits ausgerichtet. Die Bildfolge im [Spielbericht](../README.md) nutzt eine vorgegebene Uhr. Für Leistungswerte zählt der echte Browser-Takt. Das Online-Protokoll dient privaten Runden. Es gibt keine unabhängige Prüfung der Ergebnisse durch einen Turnierserver.

## Grafik und Steuerung · 26. Dezember 2026

Three.js rendert die Szene. Die Spielschleife trennt Halten und Loslassen nach Eingabequelle. Nach der Pause ruht die Zeichenschleife. Eine Größenänderung zeichnet das stehende Bild einmal neu. Die Hilfe liegt im HTML und funktioniert ohne ein weiteres Grafikmodul.

Über dem Träger bekommt die Feuertaste eine zweite Aufgabe. Die Hilfe beschreibt den Wechsel zur Bremse vor dem ersten Start.

Die Umsetzung liegt in [`src/engine.js`](../src/engine.js), [`src/spiel.js`](../src/spiel.js), [`src/rahmen.txt`](../src/rahmen.txt).

Die Online-Anzeige in [duo.js](../src/duo.js) berücksichtigt die Höhe der Tastenreihen und den unteren Rand. Ein kurzes Hochformat behält die Anordnung für Hochformat. Der [Browsertest](../browser-test.cjs) prüft in neun Touchgrößen, ob die Hilfe oder die Online-Anzeige Eingaben überdeckt. Der Test blendet dafür eine Beispielanzeige ein. Die Verbindung wird gesondert geprüft. Die Spielfläche reicht bis an den Rand. Die Bedienelemente beachten die vom Browser gemeldeten Schutzabstände. Die Prüfung umfasst 852 × 283 Pixel mit seitlich je 59 Pixeln und unten 20 Pixeln Rand.

Die Browserprüfung lief mit zwei getrennten Chrome-Prozessen auf demselben Mac. Sie deckt Einladung, Runde, Unterbrechung, Wiederbeitritt und Revanche ab. Ein zweites physisches Gerät war dabei nicht beteiligt.

Bei laufender Uhr in Chrome auf einem Mac mit M5 Max ergaben sich bei 1.280 × 720 Pixeln 60,0 Bilder pro Sekunde vor und 60,3 nach der Änderung. Bei 844 × 390 Pixeln mit emulierter Berührung und doppelter Pixeldichte waren es 60,3 und 60,0. Gezählt wurden über jeweils 3,1 Sekunden Browserbilder mit WebGL-Zeichnung. Das ist eine kurze Messung auf diesem Mac.

Die [Vergleichsbilder und die Prüfschritte](../PROMPT.md#bildvergleich) gehören zur Dokumentation. Das Spiel lädt das GIF nie. Die Tests öffneten die HTML-Datei lokal und über HTTP in Chromium, Firefox und WebKit. Die schmale Ansicht ist eine Simulation.

Die Hinweise aus [Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) und [GameDev Skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) wurden für die Reihenfolge der Prüfung genutzt. Erst eine Spielaktion ausführen, dann Eingabe und Rückmeldung getrennt beurteilen. Die vorhandenen Browserprüfungen übernehmen die Wiederholung. Dafür braucht die Spielseite keinen zusätzlichen Dienst.
