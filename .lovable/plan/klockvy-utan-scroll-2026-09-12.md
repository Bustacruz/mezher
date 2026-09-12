# Klockvy utan scroll

## Ändring
- Ge Klocka-sidan en egen höjdanpassad yta som utgår från skärmens tillgängliga höjd.
- Behåll stående och liggande layout, men skala klockan och minska mellanrum automatiskt på lägre skärmar.
- I liggande tabletvy visas klockan stort till vänster och uppgifter samt dagens tider kompakt till höger.
- Begränsa uppgifts- och tidslistorna till den plats som finns så hela huvudvyn stannar på en skärm.

## Teknisk detalj
- Lägg till ett särskilt kompakt läge för Klocka i sidramen.
- Använd höjdberoende CSS med `100dvh` och `clamp()` så layouten fungerar på både iPad och Galaxy Tab S6 Lite.
- Kontrollera både liggande och stående tabletformat utan horisontell eller vertikal sidscroll.
