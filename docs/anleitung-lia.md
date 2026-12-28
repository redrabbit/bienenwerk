# Anleitung: Produkte und Bestellungen in Stripe

Alle Produkte des Webshops werden in Stripe gepflegt: [dashboard.stripe.com](https://dashboard.stripe.com). Nach dem Speichern baut sich die Website von selbst neu. Das dauert meist ein paar Minuten.

Die Namen der Schaltflächen können je nach Sprache und Version von Stripe etwas anders lauten. In Klammern steht der englische Name.

## Neues Produkt anlegen

1. **Produktkatalog** (Product catalog) öffnen und **Produkt hinzufügen** (Add product) wählen.
2. Ausfüllen:
   - **Name**, zum Beispiel „Blütenhonig 500 g“
   - **Beschreibung**: ein bis zwei Sätze
   - **Bild**: JPG, PNG oder WEBP, unter 2 MB. Am besten im Hochformat 4:5, denn die Website schneidet darauf zu.
   - **Preis**: einmalig (One-off), in **EUR**, inklusive Mehrwertsteuer
3. Bei den **Metadaten** (Metadata) einen Eintrag hinzufügen:
   - Schlüssel: `weight_g`
   - Wert: das Gewicht **mit Verpackung** in Gramm, nur die Zahl, zum Beispiel `750`
4. Speichern.

**Wichtig:** Preis und `weight_g` sind Pflicht. Fehlt eines davon bei nur einem aktiven Produkt, wird die ganze Website nicht aktualisiert. Sie bleibt dann auf dem alten Stand, bis der Eintrag ergänzt ist.

## Preis ändern

Ein bestehender Preis wird nicht überschrieben, sondern durch einen neuen ersetzt.

1. Produkt öffnen und **Produkt bearbeiten** (Edit product) wählen.
2. Einen neuen Preis hinzufügen: einmalig, in EUR.
3. Den neuen Preis **als Standardpreis festlegen** (Set as default price) und speichern.
4. Den alten Preis über das Menü **⋯** archivieren (Archive price).

An der Kasse gilt sofort der neue Preis, auf der Website ein paar Minuten später.

## Ausverkauft: Produkt archivieren

1. Im Produktkatalog beim Produkt das Menü **⋯** öffnen.
2. **Produkt archivieren** (Archive product) wählen.

Das Produkt kann sofort nicht mehr bestellt werden und verschwindet kurz darauf von der Website. Bitte **nicht löschen**, sonst muss es neu angelegt werden.

## Wieder verfügbar: Produkt reaktivieren

1. Im Produktkatalog den Tab **Archiviert** (Archived) öffnen.
2. Beim Produkt über **⋯** die **Archivierung aufheben** (Unarchive product).

## Bestellungen finden

1. **Transaktionen** (Transactions) öffnen. Jede erfolgreiche Zahlung ist eine Bestellung. In der Beschreibung steht, was bestellt wurde, zum Beispiel „2× Blütenhonig 500 g“.
2. Die Zahlung anklicken. Dort stehen die Lieferadresse und die E-Mail-Adresse.
3. Auf die gewählte Versandart achten (Standard oder Express).

Stripe merkt sich nicht, was schon verschickt wurde. Am besten nach dem Versand eine Notiz bei der Zahlung hinzufügen, zum Beispiel „verschickt am 12.3.“.

## Eine Änderung erscheint nicht auf der Website?

1. Fünf Minuten warten und die Seite neu laden.
2. Prüfen, ob **jedes** aktive Produkt einen Standardpreis in EUR und `weight_g` hat.
3. Hilft das nicht, bitte bei der Person melden, die die Website betreut.
