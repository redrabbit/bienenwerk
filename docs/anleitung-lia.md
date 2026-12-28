# Anleitung: Produkte und Bestellungen in Stripe

Alle Produkte des Webshops werden in Stripe gepflegt: [dashboard.stripe.com](https://dashboard.stripe.com). Änderungen erscheinen nach etwa fünf Minuten von selbst auf der Website.

Die Namen der Schaltflächen können je nach Sprache und Version von Stripe etwas anders lauten. In Klammern steht der englische Name.

## Neues Produkt anlegen

**Jede Größe ist ein eigenes Produkt.** Blütenhonig mit 500 g und mit 1 kg sind also zwei Produkte.

1. **Produktkatalog** (Product catalog) öffnen und **Produkt hinzufügen** (Add product) wählen.
2. Ausfüllen:
   - **Name** mit Größe, zum Beispiel „Blütenhonig 500 g“. So steht er im Warenkorb und auf der Bezahlseite.
   - **Beschreibung**: erscheint vollständig unter dem Preis. Den **Grundpreis bitte selbst dazuschreiben**, zum Beispiel „1 kg = 19,80 €“.
   - **Bild**: JPG, PNG oder WEBP, unter 2 MB, etwa 1200 Pixel breit. Das Produkt gehört in die Mitte, weil die Ränder abgeschnitten werden.
   - **Preis**: einmalig (One-off), in **EUR**, inklusive Mehrwertsteuer
3. Bei den **Metadaten** (Metadata) diese Einträge hinzufügen. Die Schlüssel genau so schreiben:

| Schlüssel | Pflicht? | Bedeutung | Beispiel |
| --- | --- | --- | --- |
| `category` | ja | Karte auf der Startseite: `Honig`, `Propolis`, `Pollen` oder `Lippenbalsam`, genau so geschrieben | `Honig` |
| `product` | ja | Name des Eintrags. Bei allen Größen desselben Produkts **gleich** | `Blütenhonig` |
| `variant` | nein | Text auf dem Knopf für die Größe | `500 g` |
| `shipping_weight` | ja | Gewicht in Gramm, **mit Glas, ohne Versandkarton**, nur die Zahl | `750` |

4. Speichern.

## Preis ändern

Ein bestehender Preis wird nicht überschrieben, sondern durch einen neuen ersetzt.

1. Produkt öffnen und **Produkt bearbeiten** (Edit product) wählen.
2. Einen neuen Preis hinzufügen: einmalig, in EUR.
3. Den neuen Preis **als Standardpreis festlegen** (Set as default price) und speichern.
4. Den alten Preis über das Menü **⋯** archivieren (Archive price).
5. Den Grundpreis in der Beschreibung anpassen.

An der Kassa gilt sofort der neue Preis. Wer noch den alten im Warenkorb hat, wird vor dem Bezahlen darauf hingewiesen.

## Ausverkauft: Produkt archivieren

1. Im Produktkatalog beim Produkt das Menü **⋯** öffnen.
2. **Produkt archivieren** (Archive product) wählen.

Das Produkt kann sofort nicht mehr bestellt werden und verschwindet kurz darauf von der Website. Bitte **nicht löschen**, sonst muss es neu angelegt werden.

## Wieder verfügbar: Produkt reaktivieren

1. Im Produktkatalog den Tab **Archiviert** (Archived) öffnen.
2. Beim Produkt über **⋯** die **Archivierung aufheben** (Unarchive product).

## Bestellungen finden

1. **Transaktionen** (Transactions) öffnen. Jede erfolgreiche Zahlung ist eine Bestellung. In der Beschreibung steht, was bestellt wurde, zum Beispiel „2× Blütenhonig 500 g“.
2. Steht am Anfang **„ABHOLUNG AM HOF“**, holt die Kundin oder der Kunde selbst ab. Dann gibt es keine Lieferadresse.
3. Die Zahlung anklicken. Dort stehen die E-Mail-Adresse und, bei Versand, die Lieferadresse.

Stripe merkt sich nicht, was schon verschickt oder abgeholt wurde. Am besten eine Notiz bei der Zahlung hinzufügen, zum Beispiel „verschickt am 12.3.“.

## Ein Produkt erscheint nicht auf der Website?

1. Fünf Minuten warten und die Seite neu laden.
2. Beim Produkt prüfen:
   - Ist es aktiv, also nicht archiviert?
   - Hat es einen Standardpreis in EUR?
   - Sind `category`, `product` und `shipping_weight` ausgefüllt und richtig geschrieben?
3. Hilft das nicht, bitte bei der Person melden, die die Website betreut. Der Grund steht in den Protokollen bei Cloudflare.

Ein fehlerhaftes Produkt wird einfach ausgelassen. Alle anderen Produkte bleiben sichtbar.
