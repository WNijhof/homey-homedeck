# Energie Dashboard voor Homey Pro

Een Homey-app die een energiedashboard als webpagina aanbiedt in je thuisnetwerk. Het ziet eruit zoals de Homey-app en toont hetzelfde soort overzicht als het energy dashboard van Home Assistant. Alles draait op je Homey Pro zelf, zonder extra computer of API-key.

Open het dashboard op **http://&lt;ip-van-je-homey&gt;:8686**, bijvoorbeeld op een tablet aan de muur.

## Wat er op het dashboard staat

Het dashboard bestaat uit blokken. Je kiest zelf welke je ziet, in welke volgorde, hoe breed en hoe hoog (zie *De indeling aanpassen*).

| Blok | Toont |
|---|---|
| **Energie nu** | Live energiestroom tussen zon, net, huis en thuisbatterij, met de totalen van vandaag |
| **Warm water** | Temperatuur van de boiler, of hij warm is, geschatte doucheminuten; bij een Lydos ook douchebeurten |
| **Verwarming** | Kamertemperatuur van de thermostaat en de andere kamers met een thermostaat of radiatorknop, vermogen van warmtepomp of cv-ketel, stroom- en gasverbruik, grafiek. Kamers die je niet wilt zien, vink je uit in de instellingen onder Apparaten |
| **Warmtepomp en temperatuur** | De temperatuur en de ingestelde temperatuur van de thermostaat naast het elektrisch vermogen van de warmtepomp, door de dag heen (per 5 minuten, uit Homey Insights), om te zien wanneer de warmtepomp draait en hoe de kamer reageert. Bij week of maand toont het blok vandaag. Staat niet standaard in de indeling: voeg het toe in de indelingseditor |
| **Vocht en condens** | Per kamer met een vochtsensor de luchtvochtigheid, de temperatuur en het dauwpunt, en of er condens op de ramen kan komen; of ventileren of warmer stoken helpt, hoe lang een kamer na het douchen nodig heeft om droog te worden, en per kamer een grafiek over 24 uur tot een jaar (zie *Vocht en condens*). Staat niet standaard in de indeling: voeg het toe in de indelingseditor |
| **Kamers opwarmen** | Per kamer met een thermostaat of radiatorknop hoe snel hij opwarmt, hoe lang het duurt tot de ingestelde temperatuur en hoe vaak dat langer duurt dan je wilt, met een grafiek over 24 uur of 7 dagen (zie *Kamers opwarmen*). Staat niet standaard in de indeling: voeg het toe in de indelingseditor |
| **Laadpaal** | Laadvermogen, status, geladen kWh, accu van de auto, grafiek |
| **Thuisbatterij** | Laadniveau, laden of ontladen, geladen en ontladen kWh, deel met zon geladen, laadniveau door de dag en rendement (zie *Thuisbatterij*) |
| **Totalen** | Verbruik, net, zon, teruglevering, gas, water, batterij, zelfvoorzienend en kosten, met ▲/▼ ten opzichte van de vorige periode |
| **Stroomprijs** | Dynamische prijzen van vandaag en morgen (van Homey Energie, EnergyZero of Power by the Hour), met het goedkoopste blok van 3 uur. Met de zonneverwachting van Forecast.Solar staat de verwachte zon als stippellijn over de prijzen, om te zien of de goedkope uren samenvallen met zon. Met een dynamisch gascontract ook de gasprijs van vandaag (en van de volgende gasdag, vanaf 6:00) |
| **Kengetallen** | Meters voor zelfvoorzienend, eigen zon gebruikt en netto afgenomen of geleverd |
| **Elektriciteit** | Waar je stroom vandaan kwam (net, zon, batterij) en waar overschot heen ging, per uur of dag |
| **Vermogen vandaag** | Het vermogen door de dag heen, zoals in de HomeWizard-app: zelfverbruik van de zon onderaan, daarboven afname van het net en teruglevering, met de dagtotalen erboven. Het laatste stuk loopt live mee. Bij Week of Maand toont het blok vandaag |
| **Apparaten nu** | Wat er op dit moment het meeste stroom gebruikt, ook apparaten waarvan Homey het verbruik schat ("geschat") |
| **Energiestromen** | Sankey-grafiek zoals in Home Assistant: bronnen → huis → individuele verbruikers, live of voor de gekozen periode |
| **Verbruik per apparaat** | Ranglijst van kWh per apparaat in de gekozen periode, ook apparaten die alleen vermogen meten of een schatting in Homey hebben. Met ingevulde prijzen staat er ook een bedrag bij: de kWh × wat een kWh van het net in die periode gemiddeld kostte. Apparaten die in Homey op *Uitsluiten van Energie* staan en de kopieën van Power by the Hour (Σ) tellen niet mee |
| **Kosten** | Kosten per bron: stroom, teruglevering, gas en water |
| **Einde salderen** | Wat het stoppen van salderen op 1 januari 2027 jou kost, met je eigen metingen (zie *Einde salderen*) |
| **Apparaat vervangen?** | Of een nieuwe koelkast of vriezer zich terugverdient: gemeten jaarverbruik tegen een nieuw apparaat, de besparing per jaar en de terugverdientijd. Met de inhoud of hoogte noemt het passende modellen uit een lijst in de app (labelgegevens uit EPREL, prijzen nagekeken bij de release). Nodig: een slimme stekker of meter op het apparaat, gekozen bij de instellingen (zie *Apparaat vervangen?*) |
| **Jaarafrekening** | Of je bij de jaarafrekening moet bijbetalen of geld terugkrijgt, tegen je termijnbedrag, en wanneer je contract afloopt (zie *Jaarafrekening*) |
| **CO2 van het net** | Hoeveel CO2 er nu per kWh uit het stroomnet komt, de verwachting voor vandaag, de schoonste 3 uur en hoeveel CO2 je afname van vandaag gaf (Energy-Charts, voor Nederland, België, Duitsland, Frankrijk, Denemarken, Italië en Luxemburg) |
| **Verbruik per uur** | Een heatmap van verbruik, opwek of het net per uur over de afgelopen 4 weken, uit de dagrapporten van Homey Energie |
| **Zonne-energie** | Opwek per uur of dag |
| **Gas** | Gasverbruik per uur of dag |
| **Water** | Waterverbruik per uur of dag in liters, en het huidige verbruik |
| **Meterstanden** | De standen van je slimme meter (afname en teruglevering per tarief), gas, water en de kWh-teller van je zonnepanelen, om door te geven aan je energieleverancier |
| **Sluipverbruik** | Wat er de hele dag door altijd aan staat, en wat dat per jaar kost |
| **Batterij kiezen** | Voor wie een thuisbatterij overweegt: je verbruik per avond en nacht (zon onder 200 W) over de afgelopen 365 dagen, het zonne-overschot per maand, en hoeveel van dat verbruik een batterij van 2,5 tot 15 kWh en 800 W tot 5 kW zou dekken (zie *Batterij kiezen*). Staat niet standaard op het dashboard; voeg het toe via het potlood |
| **Meldingen** | Apparaten die blijven aanstaan, stijgend sluipverbruik, een meter die niet reageert, een negatieve prijs terwijl je teruglevert, een kamer die te vochtig is of niet warm wordt (zie *Meldingen*) |
| **Fasebelasting** | Stroom per fase ten opzichte van je hoofdzekering, en L1, L2 en L3 door de dag heen in één grafiek |
| **Groepen** | De belasting per groep in je meterkast ten opzichte van de zekering, per fase, met de apparaten die het meest gebruiken en per fase wat de groepen niet verklaren (Overig). Daaronder per groep een balk door de dag. Je maakt de groepen aan in de instellingen van de app |
| **Batterijgebruik** | Wat de thuisbatterij per uur, dag of maand laadde (van de zon of het net) en leverde (aan huis of net), wat laden kostte (van het net, of de teruglevering die je misliep bij zonnestroom), wat ontladen bespaarde of bij teruglevering opbracht en het saldo daarvan, en per dag wanneer hij laadde of leverde en tegen welke prijs |
| **Maandpiek** | Voor het Belgische capaciteitstarief: je hoogste kwartiervermogen van deze maand, het lopende kwartier, de afgelopen 12 maanden en wat het kost |

Blokken zonder passend apparaat laat de standaardindeling weg. Het dashboard werkt dus ook voor een huis zonder zonnepanelen, met een hybride of all-electric warmtepomp, of met een laadpaal.

## Taal

Rechtsboven op het dashboard kies je de taal: Nederlands, Engels, Duits, Noors, Zweeds, Deens, Italiaans, Frans, Portugees of Spaans. Elk scherm onthoudt zijn eigen keuze; de eerste keer volgt het de taal van de browser. De instellingen in de Homey-app volgen de taal van je Homey.

## Uitleg bij elk blok

Naast de titel van elk blok staat een kleine **(i)**. Een tik toont wat het blok laat zien, waar de getallen vandaan komen en hoe ze berekend zijn. Bij de blokken met bedragen (Kosten, Stroomprijs, Einde salderen, Thuisbatterij, Batterijgebruik, Sluipverbruik en Maandpiek) staat de berekening erbij met je eigen getallen, bijvoorbeeld *9,88 kWh × € 0,256 = € 2,53*, en hoe de prijs is opgebouwd uit je contract of je formule in Homey.

## Terugkijken

Met **Vandaag** of **Gisteren** gekozen staat onder de kop een schuifbalk met het verbruik van het huis over de dag. Sleep naar een tijdstip, of klik in de grafiek *Vermogen*, en de blokken van "nu" laten dat moment zien: de energiestroom, Apparaten nu, de live Energiestromen, de batterij, de boiler, verwarming, laadpaal, fasen en water. Zo zie je bijvoorbeeld welk apparaat die piek om 18:15 veroorzaakte. Onder de cirkels van *Nu* staan dan de kWh van de dag tot dat moment. De blokken van de periode (totalen en grafieken) blijven zoals ze zijn.

- Het werkt in stappen van 5 minuten: het vermogen is het gemiddelde over die 5 minuten, uit Homey Insights. Een apparaat zonder Insights voor zijn vermogen, of met alleen een schatting in Homey Energie, staat er dan niet bij. Een modus (zoals *Eco*) bewaart Insights niet; die blijft leeg.
- De eerste keer leest Homey de hele dag van alle apparaten met een stroommeting. Bij veel apparaten duurt dat even; daarna gaat schuiven snel.
- **Nu** rechts van de balk brengt je terug. Na 10 minuten zonder schuiven gaat het dashboard zelf terug naar nu, zodat een tablet aan de muur niet in het verleden blijft staan.

## De indeling aanpassen

Tik op het **potlood** rechtsboven op het dashboard:

- **Verplaatsen**: sleep een blok aan **⠿** naar een andere plek. Dit werkt met de muis en met je vinger.
- **Breedte**: sleep de blauwe greep aan de rechterkant van een blok. Hij klikt vast op 1/3, 1/2, 2/3 of de hele breedte.
- **Hoogte**: sleep de blauwe greep aan de onderkant van een blok. De hoogte klikt vast in stappen van 24 pixels, zodat blokken naast elkaar precies gelijk uitkomen. Een blok kan niet kleiner worden dan zijn inhoud toelaat. Met **Hoogte auto** bepaalt de inhoud weer de hoogte.
- **Verbergen**: tik op **✕**. Verborgen blokken staan onderin bij **Toevoegen**.
- **Opslaan** bewaart de indeling op je Homey, zodat elk scherm met deze indeling hem meteen ziet (zie *Meerdere indelingen*). **Standaard** zet de automatische indeling terug.

Een rij vult zich van links naar rechts: 1/3 + 1/3 + 1/3, 1/2 + 1/2 en 2/3 + 1/3 vullen precies een rij. Naast een hoog blok schuiven kleinere blokken onder elkaar, zodat er geen lege ruimte overblijft. Op een telefoon staan alle blokken onder elkaar, op de hoogte van hun inhoud.

Wat er gebeurt als je een blok hoger maakt:

| Blok | Bij meer hoogte |
|---|---|
| Energie nu, Energiestromen | Het diagram wordt groter |
| Elektriciteit, Vermogen vandaag, Warmtepomp en temperatuur, Zonne-energie, Gas, Water, Stroomprijs, Verwarming, Laadpaal | De grafiek wordt hoger |
| Warm water | De temperatuurgrafiek van vandaag wordt hoger |
| Kengetallen | De meters worden groter; in een smal, hoog blok staan ze onder elkaar |
| Totalen | De tegels worden hoger |
| Apparaten nu, Verbruik per apparaat, Kosten | Er passen meer regels in; wat niet past, kun je scrollen |
| Sluipverbruik, Fasebelasting | De inhoud wordt verticaal verdeeld |

De indeling kan ook in de instellingen van de app in Homey.

## Installeren

De app staat als testversie in de Homey App Store: open https://homey.app/a/com.drpeppers.energydashboard/test/ en kies **Installeren**. Updates komen daarna vanzelf binnen, net als bij andere apps.

Bij het installeren vraagt Homey om **volledige toegang tot Homey**. Die is nodig omdat de app de gegevens van andere apps leest: de P1-meter, je omvormer, je batterij en de boiler. De app leest alleen gegevens en bedient niets. Voor de prijzen uit Power by the Hour vraagt hij ook toegang tot die app.

## Het adres vinden

In de Homey-app: *Meer → Apps → Energie Dashboard → Instellingen*. Bovenaan staat de link naar het dashboard, en of de webpagina draait.

## Instellingen

Op dezelfde instellingenpagina. Elke wijziging wordt meteen bewaard; het vinkje bovenin Homey sluit alleen de pagina.

De instellingen staan in kaarten, in vier groepen. Met de knoppen bovenaan spring je naar een groep, en **Opslaan** blijft onderin in beeld.

| Groep | Kaarten |
|---|---|
| **Basis** | Webpagina, Indeling, Apparaten |
| **Kosten** | Prijzen en contract (stroomprijzen, stroomcontract, gascontract, vaste kosten en water), Jaarafrekening |
| **Per blok** | Alleen nodig als je dat blok gebruikt: Energiestromen, Zonneverwachting, Meterkast (aansluiting en groepen), Boiler, Apparaat vervangen?, Vocht en condens, Kamers opwarmen, Meldingen |
| **Gegevens en hulp** | Geschiedenis voor Batterij kiezen, Eigen geschiedenis en back-up, Diagnose delen |

Dezelfde instellingen staan ook op de webpagina van het dashboard: tik op het **tandwiel** rechtsboven, of open `/instellingen/` achter het adres. Dat werkt alleen als je in Homey een **pincode voor bewerken** hebt ingesteld: de pagina vraagt die eerst. Poort, toegangscode en pincode wijzig je alleen in de Homey-app, zodat niemand via de webpagina het dashboard kan openzetten of jou kan buitensluiten. Na 5 foute pincodes is de pagina een minuut geblokkeerd, en elke volgende keer twee keer zo lang (tot een dag).

- **Poort**: standaard 8686 (wie de app al voor versie 0.2.4 had, houdt 8080). Wijzig die als die poort al door iets anders gebruikt wordt.
- **Toegangscode voor het dashboard**: als je die invult, vraagt een browser er één keer om en onthoudt hem daarna. Voor een tablet aan de muur kun je ook het adres openen met `?code=…` erachter.
- **Pincode voor bewerken**: als je die invult, vraagt het dashboard erom bij het opslaan van een nieuwe indeling.
- **Indeling**: zet blokken aan of uit, verplaats ze met ↑ en ↓, en kies de breedte: smal (1/3), half, breed (2/3) of volledig. De hoogte stel je in op het dashboard zelf. Hier kun je die met **Eigen hoogte ✕** weer op automatisch zetten. Op een telefoon staan alle blokken onder elkaar. Zolang je geen eigen indeling kiest, verschijnen nieuwe blokken vanzelf zodra er een passend apparaat bijkomt, bijvoorbeeld een thuisbatterij of laadpaal. Met **Standaardindeling gebruiken** ga je daar weer naar terug.
- **Apparaten**: laat op "Automatisch" staan. De app zoekt zelf naar een P1-meter, zonnepanelen, thuisbatterij, boiler, warmtepomp of cv-ketel, thermostaat, laadpaal en watermeter. Apparaten die je in Homey op *Uitsluiten van Energie* zette, en de kopieën die Power by the Hour maakt (Σ), slaat hij over; die kun je wel zelf aanvinken. Kiest de app de verkeerde, vink dan zelf aan welke apparaten hij moet gebruiken.
  - **Verwarming**: de app vindt zelf een warmtepomp of cv-ketel. Verwarm je elektrisch, zoals vloerverwarmingsmatten op een paar Shelly's met een kWh-meter, open dan **Andere apparaten met een stroommeter** onder de lijst en vink ze aan: het blok Verwarming telt hun stroom dan bij Stroom vandaag. Met meer dan vier apparaten toont het blok hun vermogen samen op één regel.
  - **Kamers bij Verwarming**: heb je naast je thermostaat radiatorknoppen of andere thermostaten, dan toont het blok Verwarming die allemaal. Vink een kamer uit die je niet hoeft te zien, zoals de wc of de gang.
  - **Stand op de watermeter**: telt je watermeter vanaf 0, zoals een meter die op je oude watermeter klikt (HomeWizard)? Vul eenmalig de stand in die op de meter zelf staat. Het blok Meterstanden telt dat verschil er dan bij. Kies je een andere watermeter, dan geldt de stand niet meer; leeg maken zet hem uit.
- **Boiler**: inhoud (Lydos Hybrid: 80 of 110 liter), koud water, douchetemperatuur, liters per minuut van je douchekop, en vanaf welke temperatuur de boiler als "Warm" telt. Onder **Extra functies voor bijzondere opstellingen** staan twee functies die standaard uit staan:
  - **Driewegklep**: zet je met een Flow een klep om, zodat warm tapwater direct uit de boiler komt of via de cv-ketel, voeg dan in die Flow de actie *Warm tapwater komt uit* toe. Het blok Verwarming toont waar je warme water vandaan komt en de laatste drie omschakelingen. Het toont wat je Flow opdroeg, niet de klep zelf.
  - **Controleren of de cv-ketel bijstookt bij warm tapwater**: voor een boiler die het water voorverwarmt voor de cv-ketel. Met een watermeter, de boiler en een gasmeter in Homey kijkt de app elke 30 seconden of er warm water getapt wordt en of de gasmeter dan meer telt. Het blok Verwarming toont de laatste tapmomenten en hoe vaak de cv bijstookte terwijl de boiler warm was. Kies eventueel een slimme stekker op de cv-ketel, en de datum van een wijziging (zoals een nieuwe sensor) om voor en na te vergelijken.
- **Aansluiting**: je hoofdzekering per fase, meestal 25 A, voor het blok Fasebelasting en om onmogelijke metingen weg te filteren. Meet je P1-meter alleen L1, dan rekent de app met een eenfase-aansluiting. In België ook je **capaciteitstarief** (€/kW per jaar) en het minimum per maand (2,5 kW), voor het blok Maandpiek.
- **Groepen in de meterkast**: maak je groepen aan met hun zekering en fase (twee of drie fasen voor bijvoorbeeld een kookgroep), vul eventueel een vast verbruik in voor apparaten zonder meting (modem, switch) en kies per apparaat met een vermogensmeting op welke groep het zit. Apparaten zonder meter waarvoor in Homey een verbruik is ingesteld (Geavanceerde instellingen, Energie, bijvoorbeeld een NAS of camera) kun je ook aan een groep geven; die tellen mee met dat verbruik. Kies ook op welke fase je zonnepanelen invoeden en, met een thuisbatterij, op welke fase die zit, zodat Overig per fase klopt. Elke groep krijgt twee tags voor Flows: belasting (% van de zekering) en vermogen (W), bijvoorbeeld voor een melding als een groep boven 90% komt. Zie ook *Tags voor Flows*.
- **Zonneverwachting**: zet aan en vul per dakvlak het vermogen (kWp), de hellingshoek en de richting in. Er staan er twee klaar (bijvoorbeeld oost en west); met **+ Dakvlak toevoegen** kunnen het er tot 10 worden. Zie hieronder.
- **Stroomprijzen**: waar de marktprijzen vandaan komen. Zie *Prijzen en kosten* hieronder.
- **Stroomcontract**, **gascontract**, **vaste kosten en water**: zie *Prijzen en kosten* hieronder.
- **Energiestromen**: vanaf welk deel van het verbruik een apparaat los in het Sankey-diagram staat; zie *Energiestromen (Sankey)*.
- **Jaarafrekening**: je termijnbedrag per maand, het begin van je afrekenjaar en eventueel het einde van je contract, voor het blok Jaarafrekening. Optioneel het verbruik en de eindstanden van je vorige jaarnota; zie *Jaarafrekening*.
- **Apparaat vervangen?**: per koelkast of vriezer de stekker of meter, de soort, vrijstaand of inbouw, de inhoud en de hoogte; zie *Apparaat vervangen?*.
- **Vocht en condens**: het soort glas in je ramen, de grens voor de luchtvochtigheid (standaard 70%), een buitensensor (leeg: de buitentemperatuur van Open-Meteo), per kamer of hij meedoet en eventueel een eigen grens of glassoort, en of je een melding in Homey wilt; zie *Vocht en condens*.
- **Kamers opwarmen**: na hoeveel uur een kamer die niet warm wordt een melding geeft (standaard 2) en of die melding in Homey komt; zie *Kamers opwarmen*.
- **Meldingen**: na hoeveel uur een apparaat dat blijft aanstaan een melding geeft, voor welke apparaten nooit (zoals een WTW), en of meldingen ook in de Homey-tijdlijn komen; zie *Meldingen*.
- **Geschiedenis voor Batterij kiezen**: een meterexport van HomeWizard, of een kwartierbestand van je leverancier of netbeheerder; zie *Batterij kiezen*.
- **Eigen geschiedenis en back-up**: hoeveel de app zelf bewaart, en een back-up terugzetten; zie *Eigen geschiedenis en back-up*.

## Prijzen en kosten

**Waar de prijzen vandaan komen.** Staan er in Homey Energie dynamische prijzen (in de Homey-app bij Energie → Instellingen), dan gebruikt de app die: voor elk land dat Homey kent, per kwartier of uur. Heb je in Homey ook je kosten ingevuld (een formule zoals `([[price]] * 1,21) + 0,13`), dan rekent het dashboard daarmee de all-in prijs uit, en tellen de opslag en energiebelasting van het contract in de app niet mee. Zonder prijzen in Homey komen ze van EnergyZero, de Nederlandse marktprijs inclusief btw. Bij **Stroomprijzen** kun je ook zelf kiezen (Homey, EnergyZero, Power by the Hour of geen prijzen); daaronder staat wat nu in gebruik is. Kies je **Power by the Hour**, dan neemt de app de prijzen van die app over, all-in met de opslagen die je daar invulde, en ook de terugleverprijs. Komende prijzen komen uit de app zelf, eerdere uit Insights van het prijsapparaat van Power by the Hour (een apparaat per kwartier gaat voor een apparaat per uur). Laat je het stroomcontract in de app leeg, dan rekenen de kosten met de prijzen en kosten uit Homey, of met de vaste prijs die in Homey staat. Gas komt altijd van EnergyZero: Homey heeft geen dynamische gasprijzen. Bedragen staan in de valuta van Homey Energie.

Alle bedragen zijn inclusief btw. Laat een veld leeg om die kosten weg te laten.

- **Vast contract**: normaaltarief, en eventueel een daltarief met de daluren (standaard 23:00–07:00, het hele weekend en de feestdagen). Vul ook de terugleververgoeding in; met salderen is die meestal gelijk aan het normaaltarief. Bij **Terugleververgoeding na salderen** vul je in wat je leverancier vanaf 2027 betaalt; leeg rekent met het wettelijk minimum (de helft van de leveringsprijs zonder energiebelasting).
- **Dynamisch contract**: de prijs per uur is de marktprijs (EPEX, via EnergyZero) plus de energiebelasting plus de opslag van je leverancier. Kies je leverancier om de gebruikelijke opslag in te vullen (negentien leveranciers, van ANWB tot Zonneplan; waar bekend ook de gasopslag). Onder de keuze staat of de leverancier die bedragen zelf publiceert of dat ze van een vergelijkingssite komen. **Controleer ze altijd op je eigen contract of in de app van je leverancier.** De energiebelasting van 2026 (€ 0,11085 per kWh) staat al ingevuld. Stroom rekent de app per kwartier, zoals de meeste dynamische leveranciers; voor maanden en jaren per uur.
- **Gas**: een vaste prijs per m³, of dynamisch: de dagprijs plus energiebelasting (€ 0,7268 per m³ in 2026) en opslag. Heb je geen gas (all-electric), kies dan **Geen gas**: dan verdwijnt gas overal van het dashboard. Geeft je P1-meter een lege gasteller door, dan gebeurt dat ook vanzelf.
- **Vaste kosten per maand**: leverings- en netbeheerkosten samen, zoals op je rekening. De **vermindering energiebelasting** (€ 628,96 in 2026) wordt verspreid over het jaar afgetrokken.
- **Water**: prijs per m³.
- **Salderen** (voor beide soorten contract): teruglevering wordt verrekend tegen de prijs die je op dat moment betaalt. Salderen stopt op 1 januari 2027; zet het dan uit. Zonder salderen levert teruglevering de terugleververgoeding (vast contract) of de marktprijs (dynamisch) op, min eventuele **terugleverkosten**.
- **Afname en teruglevering apart**: de app rekent afname en teruglevering elk met hun eigen prijs. Afname kost de marktprijs plus energiebelasting en opslag; teruglevering levert na salderen alleen de terugleververgoeding of de marktprijs op, zonder energiebelasting, min de terugleverkosten. Zo kloppen de bedragen ook na 2027, als de energiebelasting op teruglevering wegvalt.

De kosten worden per meterstand berekend met de prijs van dat moment, dus bij een dynamisch contract per uur. Het blok Kosten toont afname, teruglevering, gas, water en vaste kosten, en vergelijkt met de vorige periode tot hetzelfde moment. Het blok Stroomprijs toont bij een dynamisch contract de prijs die je echt betaalt, en wat je verbruik of teruglevering op dit moment per uur kost of oplevert.

## Jaarafrekening

Het blok **Jaarafrekening** schat of je bij de jaarafrekening moet bijbetalen of geld terugkrijgt. Vul daarvoor bij de instellingen je termijnbedrag per maand in en de datum waarop je afrekenjaar begint (de begindatum op je vorige jaarafrekening; leeg is 1 januari). De maanden die al voorbij zijn tellen zoals gemeten, de rest van het jaar wordt geschat met dezelfde maand vorig jaar (of, als die er niet is, zoals hieronder). Alles wordt gerekend met je contract uit de instellingen, inclusief vaste kosten. Het blok toont ook een passend termijnbedrag, en met een einddatum van je contract hoeveel dagen het nog loopt.

Zolang het dashboard nog geen heel jaar heeft gemeten, ontbreken maanden. Die worden geschat met dezelfde maand vorig jaar, of anders met je gemeten maanden: gas als een vast deel per dag plus een deel per graaddag, stroom met je gemiddelde dag. Een fit op zomermaanden onderschat het stoken in de winter. Vul daarom, als je hem hebt, ook het verbruik van je vorige jaarnota in (afname, teruglevering en gas). Wat daarvan overblijft na de gemeten maanden wordt over de ontbrekende maanden verdeeld, gas naar de graaddagen. Vul je ook de eindstanden van je vorige jaarnota in (normaal en dal opgeteld), dan telt alles van het begin van je afrekenjaar tot nu als gemeten: de meterstanden nu min die standen.

## Apparaat vervangen?

Het blok **Apparaat vervangen?** laat zien of een nieuwe koelkast, koel-vriescombinatie of vriezer zich terugverdient. Nodig is een slimme stekker of meter die de kWh van het apparaat meet. Kies die bij de instellingen onder *Apparaat vervangen?* (tot 8 apparaten) en voeg het blok toe via het potlood.

- **Meten**: na 14 dagen rekent de app het gemeten verbruik om naar een jaar. Gaten van meer dan 3 dagen tellen niet mee. In de zomer ligt het verbruik wat hoger dan het jaargemiddelde.
- **Vergelijken met echte modellen**: in de app zit een lijst koelkasten, koel-vriescombinaties en vriezers die te koop zijn, met het verbruik van hun EU-energielabel (uit [EPREL](https://eprel.ec.europa.eu), de Europese database van energielabels) en een indicatieve prijs. Vul je de **inhoud** of de **hoogte** in, dan kiest het blok de modellen die passen: dezelfde soort, vrijstaand of inbouw, een inhoud van 20% kleiner tot 25% groter, en bij inbouw passend in de nis (tot 8 cm lager dan de nishoogte). Bij een koel-vriescombinatie is de inhoud die van koel- en vriesdeel samen, zoals op het energielabel. Het blok toont het **zuinigste** model en het model dat zich het **snelst terugverdient**, met het type (soort, plaatsing, inhoud, hoogte en energielabel) en de prijs; een tik op de naam opent het officiële energielabel.
- **Ruimtetemperatuur**: het labelverbruik geldt voor een kamer van gemiddeld 24 °C. In een koelere ruimte, zoals een garage, gebruikt een nieuw apparaat ook minder. De app rekent het nieuwe apparaat daarom om naar de temperatuur van de ruimte, met een temperatuursensor in dezelfde zone als de stekker in Homey, of een sensor die je zelf kiest. Zonder sensor rekent hij zonder omrekening.
- **Oordeel**: verdient het snelste model zich binnen 8 jaar terug, dan staat er *Vervangen loont*. Tot 15 jaar: *Vervang pas als hij stuk gaat*. Duurt het langer: *Vervangen loont niet*. Gebruikt je apparaat niet meer dan 15% boven het zuinigste nieuwe model, dan staat er *Al zuinig*.
- **Prijs**: de besparing rekent met je gemiddelde stroomprijs van de afgelopen 12 maanden, of € 0,30 per kWh als die er niet is. Met zonnepanelen bespaar je overdag minder als je die stroom anders zou terugleveren. Prijzen van modellen staan alleen in euro.
- **Eigen apparaat**: heb je al een nieuw apparaat op het oog, vul dan de **prijs** en het **verbruik op het label** zelf in; dan rekent het blok met dat apparaat.
- **Geen passend model**: past er niets uit de lijst, of vul je geen inhoud of hoogte in, dan rekent het blok met gangbare waarden voor een nieuw zuinig apparaat, en toont het welk type dat is en wat het ongeveer kost. Voor Amerikaanse koelkasten, tafelmodellen en een paar nismaten staan er nog geen modellen in de lijst.

De lijst wordt bij elke nieuwe versie van de app bijgewerkt, met prijzen die bij die versie zijn nagekeken (de maand staat onder het blok). De app haalt hiervoor zelf niets op.

## Vocht en condens

Het blok **Vocht en condens** toont elke kamer (zone in Homey) met een vochtsensor. Veel thermostaten (zoals tado), luchtkwaliteitsmeters en weerstations hebben er een. Per kamer staan de luchtvochtigheid, de temperatuur en het dauwpunt: de temperatuur waaronder vocht uit de lucht neerslaat. Heeft het apparaat met de vochtsensor geen temperatuur, dan neemt de app een andere temperatuursensor in dezelfde kamer. Sensoren buiten (een naam of zone met buiten, tuin, balkon of weerstation), in een koelkast of in de boiler tellen niet mee. De kamer met het grootste risico staat bovenaan.

- **Condens op de ramen**: glas is kouder dan de kamer. Hoeveel kouder hangt af van het soort glas en de buitentemperatuur: het midden van het glas is binnen − (binnen − buiten) × U × 0,13, met U = 5,8 voor enkel glas, 2,8 voor dubbel glas, 1,8 voor HR, 1,1 voor HR++ en 0,6 voor triple glas (W/m²K). Ligt het dauwpunt boven die temperatuur, dan staat er *Condens op het glas*. Ligt het minder dan 2 °C eronder, dan *Kans op condens aan de randen*: de rand van het glas en het kozijn zijn kouder dan het midden. Boven je grens (standaard 70%) staat er *Vochtig*.
- **Buitentemperatuur**: van een buitensensor in Homey als je die hebt (of kiest bij de instellingen), anders van [Open-Meteo](https://open-meteo.com) voor de locatie van je Homey (gratis, zonder account). In de grafiek staat de bron tussen haakjes achter Buiten.
- **Wat helpt**: bevat de buitenlucht minder water per kubieke meter dan de lucht binnen (in de winter bijna altijd), dan staat er dat ventileren helpt, met beide hoeveelheden in g/m³. Bij kans op condens staat er ook bij welke kamertemperatuur het glas droog blijft, als dat hooguit 4 °C warmer is dan nu; anders helpt warmer stoken alleen niet genoeg.
- **Na het douchen of koken**: stijgt de vochtigheid binnen een half uur minstens 8 punten tot 60% of meer, dan telt de app dat als een piek. Hij meet hoe lang het duurt tot de kamer weer binnen 5 punten van het begin is, en het blok toont per kamer de mediaan van de afgelopen 14 dagen. Duurt dat lang, dan zuigt de afzuiging misschien te weinig af of staat hij te kort aan.
- **Grafiek**: tik op een kamer voor de luchtvochtigheid, de temperatuur, het dauwpunt en (bij 24 uur en 7 dagen) de buitentemperatuur en de geschatte temperatuur van het glas, over 24 uur, 7 dagen, 30 dagen of een jaar. Homey Insights bewaart fijne metingen maar kort; de app houdt daarom zelf elk uur het gemiddelde per kamer bij, tot 400 dagen terug.
- **Melding en Flows**: zet bij de instellingen *Melding in Homey* aan voor een melding als een kamer boven de grens komt of als er kans op condens is. Een volgende melding voor die kamer komt pas als de vochtigheid eerst weer 5 punten onder de grens is geweest (of het dauwpunt een graad onder de rand van het glas), zodat je rond de grens niet steeds een melding krijgt. Los daarvan starten de Flow-kaarten *Luchtvochtigheid in een kamer boven de grens* (met de kamer, vochtigheid, temperatuur en grens als tags) en *Kans op condens in een kamer* (kamer, vochtigheid, dauwpunt en temperatuur van het glas), bijvoorbeeld om de ventilatie hoger te zetten.

Het blijft een schatting: waar de sensor hangt maakt uit (bij een raam of buitenmuur is het kouder en vochtiger dan midden in de kamer), en de rand van het glas en het kozijn zijn kouder dan het midden. Kies daarom bij de instellingen het glas dat je echt hebt, en eventueel per kamer een ander glas of een eigen grens.

## Kamers opwarmen

Het blok **Kamers opwarmen** laat per kamer met een thermostaat of radiatorknop zien of hij op tijd warm wordt. Een kamer vraagt warmte zolang de ingestelde temperatuur minstens 0,5 °C boven de kamertemperatuur ligt: tado en de meeste andere thermostaten geven in Homey niet door of ze warmte vragen, dus de app kijkt naar dat verschil. Geeft de app van je thermostaat of radiatorknop wel een warmtevraag of klepstand door, dan staat die erbij in %. Het opwarmen is klaar als de kamer binnen 0,2 °C van de ingestelde temperatuur komt.

- **Nu**: per kamer de temperatuur en de ingestelde temperatuur, en terwijl hij opwarmt hoe lang al, hoeveel graden er nog bij moeten en hoe snel hij stijgt (°C per uur).
- **Afgelopen 30 dagen**: hoe vaak de kamer opwarmde, hoe snel (de mediaan in °C per uur), hoe lang het meestal duurde tot de ingestelde temperatuur, en hoe vaak het langer duurde dan het aantal uren bij de instellingen (standaard 2) of de kamer er niet kwam. Warmt een kamer veel trager op dan je andere kamers (minder dan 60% van hun mediaan), dan staat er hoeveel keer trager.
- **De eerste dag**: de app zoekt de opwarmmomenten van de afgelopen week op in Homey Insights (metingen per uur, dus wat grover). Daarna kijkt hij elke minuut.
- **Grafiek**: tik op een kamer voor de temperatuur, de ingestelde temperatuur en de buitentemperatuur over 24 uur of 7 dagen, met de tijden dat de kamer warmte vroeg gearceerd. Bij de lijn Buiten staat waar die vandaan komt: de buitensensor (te kiezen bij de instellingen onder Vocht en condens) of Open-Meteo.
- **Melding en Flows**: zet bij de instellingen *Melding in Homey* aan voor een melding als een kamer na het ingestelde aantal uren nog minstens 0,5 °C onder de ingestelde temperatuur is (één keer per keer opwarmen). De Flow-kaart *Een kamer wordt niet warm* start dan ook, met de kamer, temperatuur, ingestelde temperatuur en het aantal uren als tags.

**Wat je eraan kunt doen.** Warmt één kamer veel trager op dan de rest terwijl de thermostaat warmte vraagt, dan ligt het meestal niet aan de thermostaat:

- *Waterzijdig inregelen*: na een nieuwe cv-ketel of een verbouwing krijgen de radiatoren dicht bij de ketel vaak het meeste water, en die verderop te weinig. Met de voetventielen (onder het kapje aan de andere kant van de radiator dan de knop) verdeel je het water over de radiatoren; een installateur kan dit voor je doen.
- *Ontluchten*: een radiator die bovenin koud blijft, zit vol lucht. Ontlucht hem en vul daarna de cv-installatie bij tot de juiste druk.
- *Aanvoertemperatuur en pomp*: staat de stooklijn of maximale aanvoertemperatuur van de nieuwe ketel laag, of de pomp op een lage stand, dan halen grote kamers met kleine radiatoren het niet als het koud is. Vergelijk in het blok de opwarmsnelheid met de buitentemperatuur.
- *Plek van de thermostaat*: hangt de thermostaat bij een raam, een buitenmuur of in de zon, dan meet hij iets anders dan de kamer.

## Tags voor Flows

De app houdt tags bij die je in Flows kunt gebruiken:

- **Overschot naar het net (W)**: wat je nu teruglevert
- **Zonne-overschot (W)**: hoeveel de zonnepanelen nu meer geven dan het huis gebruikt
- **Thuisbatterij (%)**: het laadniveau van je thuisbatterij
- **Daltarief nu**: ja of nee, met een vast contract met daltarief
- **Kosten vandaag**: de kosten van vandaag tot nu, met je contract
- **Zon morgen (kWh)**: de verwachte opbrengst van morgen, van Forecast.Solar of de app PV Forecast
- **CO2 van het net (g/kWh)**: hoeveel CO2 er nu per kWh uit het stroomnet komt
- **Gasprijs nu (€/m³)**: de all-in gasprijs van vandaag, met een dynamisch gascontract
- Per groep in de meterkast: belasting (%) en vermogen (W)

Bijvoorbeeld: zet de boiler aan zodra het zonne-overschot boven 1500 W komt, of laad de batterij 's nachts bij als de zon morgen weinig geeft. Tags verschijnen alleen als de app de waarde kent (zonder zonnepanelen geen zonne-overschot).

Daarnaast zijn er Flow-kaarten die starten als een kamer boven je vochtgrens komt, als er kans op condens op de ramen is, of als een kamer niet op tijd warm wordt; zie *Vocht en condens* en *Kamers opwarmen*.

## Einde salderen

Het blok **Einde salderen** rekent uit wat het stoppen van salderen op 1 januari 2027 jou kost: per teruggeleverde kWh het verschil tussen de prijs die je dan niet meer vermijdt en wat teruglevering zonder salderen oplevert, met je eigen metingen van vorig jaar (of dit jaar tot nu, als vorig jaar te weinig gegevens heeft) en je contract uit de instellingen. Teruglevering boven je verbruik van dat jaar werd nooit gesaldeerd en telt niet mee. Het blok laat ook zien wat elke kWh die je zelf gebruikt in plaats van teruglevert na 2027 bespaart.

## Zonne-energie

Het blok **Zonne-energie** toont de opbrengst per uur, dag of maand. Met de zonneverwachting aan staat bij elke dag een streepje voor de verwachting, en vergelijkt het blok de opbrengst met de verwachting (vandaag: met de verwachting tot nu) en toont het de opbrengst per kWp. Verder de beste dag of maand en, bij meer omvormers, de opbrengst per omvormer. De app bewaart daarvoor elke dag de verwachte kWh (tot ruim een jaar terug); de vergelijking begint dus op de dag dat je de zonneverwachting aanzet.

## Gas per graaddag

Hoeveel gas je nodig hebt, hangt af van het weer. De app haalt daarom de gemiddelde buitentemperatuur per dag op bij [Open-Meteo](https://open-meteo.com) (gratis, zonder account, voor de locatie van je Homey) en rekent die om naar gewogen graaddagen. In de blokken Gas en Verwarming staat dan het gas per graaddag, en in Verwarming de verandering ten opzichte van dezelfde periode vorig jaar. Zo zie je of je echt zuiniger stookt, ook als de winter zachter was.

## Meldingen

Het blok **Meldingen** laat zien als:

- een apparaat ongewoon lang aan staat (meer dan 20 W, langer dan het aantal uren bij de instellingen; standaard 4). Apparaten die altijd aan staan, zoals een koelkast of netwerkkast, en verwarming, laadpaal, batterij en zonnepanelen tellen niet mee. Staat een apparaat bewust uren aan, zoals een WTW, vink het dan aan bij *Instellingen → Meldingen → Niet melden voor deze apparaten*;
- het sluipverbruik duidelijk hoger is dan normaal (de afgelopen twee weken);
- de P1-meter of een omvormer niet reageert;
- twee thuisbatterijen hetzelfde laadniveau en vermogen hebben: waarschijnlijk dezelfde batterij via twee apps (meerdere echte batterijen, zoals een groep stekkerbatterijen, geven geen melding);
- de stroomprijs negatief is terwijl je teruglevert (meer dan 100 W), zodat je iets kunt aanzetten of de panelen kunt terugregelen;
- met een capaciteitstarief ingevuld: het lopende kwartier boven je maandpiek uitkomt;
- een kamer boven je vochtgrens komt of er kans op condens op de ramen is (zie *Vocht en condens*);
- een kamer na het ingestelde aantal uren nog niet warm is (zie *Kamers opwarmen*).

Zet **Ook in de Homey-tijdlijn** aan om elke melding hooguit één keer per dag als melding in de Homey-app te krijgen. Vocht, condens en kamers die niet warm worden hebben hun eigen schakelaar *Melding in Homey* bij hun instellingen.

## Zonneverwachting

Met de zonneverwachting aan toont "Vermogen vandaag" een stippellijn met de verwachte opbrengst, en bovenin hoeveel kWh er vandaag en morgen verwacht wordt. De verwachting komt van [Forecast.Solar](https://forecast.solar) (gratis, zonder account) voor de locatie van je Homey, en wordt eens per uur opgehaald. Forecast.Solar rekent elk dakvlak apart en staat gratis 12 aanvragen per uur toe; met meer dan 10 dakvlakken haalt de app de verwachting daarom wat minder vaak op.

## Scherm (tablet aan de muur)

Met het **schermicoon** (het monitortje) rechtsboven stel je per scherm in. Deze keuzes bewaart de browser, dus elke tablet of browser heeft zijn eigen instellingen.

- **Volledig scherm**.
- **Scherm aan houden**, zodat de tablet niet op slot gaat (als de browser dat ondersteunt).
- **Periode exporteren (CSV)**: download de gekozen periode als spreadsheet.
- **Alle uren exporteren (CSV)** en **Back-up van alle gegevens**: zie *Eigen geschiedenis en back-up*.
- **Licht of donker**: **Automatisch** volgt het apparaat, **Licht** en **Donker** staan vast, en **Volgt de zon** is donker van zonsondergang tot zonsopkomst op de plek van je Homey.
- **Sfeerkleur achtergrond**: een zachte gloed achter de blokken in de kleur van waar de stroom nu vandaan komt: geel voor de zon, blauw voor het net, groen-blauw voor de batterij, en rood zonder verbinding. Gebeurt er weinig, dan is er geen gloed.
- **Beweging**: **Standaard** laat de stromen altijd bewegen (sierlijke effecten volgen de instelling "minder beweging" van je systeem), **Alle effecten** zet ook die aan, **Uit** zet alles stil.
- **Snelheid stromen**: **Sneller**, **Standaard**, **Trager** of **Kruipend** (tien keer zo traag). Deze keuze staat er niet als Beweging op Uit staat.
- **Nachtstand**: van een tijd tot een tijd het scherm **dimmen** of **zwart** maken. Tik op het zwarte scherm om het een minuut te wekken. Zolang het zwart is, vraagt het dashboard niets op bij Homey.

Een dashboard dat dagen aan staat, schuift af en toe een paar pixels op tegen inbranden. Na een update van de app laadt het dashboard zichzelf opnieuw, maar niet terwijl je de indeling bewerkt; dat gebeurt dan na Opslaan of Annuleren.

Staat het blok Meldingen in je indeling, dan verschijnt een waarschuwing ook bovenin naast "Live". Tik erop om naar het blok te gaan. Is het opgelost, dan verdwijnt hij vanzelf. Op een touchscreen zijn de knoppen groter.

## Eigen geschiedenis en back-up

Homey Insights bewaart oude metingen steeds grover. De app houdt daarom zelf een geschiedenis bij: elke nacht de uren van gisteren (energie en kosten) en de afgeronde maanden, tot 5 jaar terug. Zo blijven de uren bewaard, en rekenen salderen en de jaarafrekening sneller. Kies je een ander contract of andere apparaten, dan begint de geschiedenis opnieuw met de nieuwe keuze. Voor het blok Vocht en condens houdt de app daarnaast elk uur de luchtvochtigheid en temperatuur per kamer bij, tot 400 dagen terug.

Via het **schermicoon** op het dashboard download je **Alle uren exporteren (CSV)** voor een spreadsheet, of **Back-up van alle gegevens** voor alles wat de app bijhoudt (zonder je instellingen). Een back-up zet je terug bij de instellingen onder *Eigen geschiedenis en back-up*, ook op een andere Homey: de logs uit de back-up vervangen die van de app, en de geschiedenis wordt aangevuld.

## Meerdere indelingen

Elk scherm kan een eigen indeling hebben, bijvoorbeeld een compacte voor de tablet in de keuken. Kies in de bewerkmodus (potlood) bij de indeling **Nieuwe indeling…**, geef een naam en sla op. Een scherm onthoudt zijn indeling; je kunt er ook een kiezen met het adres, bijvoorbeeld `http://<ip-van-je-homey>:8686/?indeling=keuken`. De standaardindeling stel je ook in bij de instellingen van de app.

## Op je beginscherm

Op een telefoon of tablet kun je het dashboard met **Zet op beginscherm** als app installeren, met eigen icoon en zonder adresbalk. Op iPhone en iPad werkt dat altijd; Android opent het via een gewoon http-adres in je thuisnetwerk als snelkoppeling in de browser, en pas als echte app via https (bijvoorbeeld via een tunnel).

## Widget voor Homey Dashboards

De app heeft twee widgets voor de Dashboards in de Homey-app. **Energie nu** toont het schema zon, net, huis en batterij met het vermogen van dit moment; bij **Tonen** kies je in plaats daarvan de kWh van vandaag, of allebei. **Energiestromen** is de uitgebreide versie. Die toont live waar je stroom vandaan komt (zon, net, batterij), in welke ruimtes die gebruikt wordt, en de grootste verbruikers per ruimte. In de widget kies je hoeveel apparaten per ruimte je ziet en of de stromen bewegen. Bij **Tonen** kies je **Hele huis, compact** voor een rustiger beeld op een telefoon: dan gaan de stromen naar één blok Huis, met daarachter de grootste verbruikers van het hele huis in plaats van per ruimte. Apparaten zonder stroommeting vallen onder "Overig"; dat hangt onder je bovenste zone (meestal Thuis), naast de apparaten daarvan. De widget is licht: Homey stuurt alleen een klein lijstje met waarden, de widget tekent zelf.

## Veiligheid

De webpagina is alleen bereikbaar binnen je thuisnetwerk, niet vanaf internet (tenzij je zelf poorten doorstuurt in je router, doe dat niet). Zonder toegangscode kan iedereen op je wifi het dashboard bekijken; stel er een in bij de instellingen als je dat niet wilt (na 5 foute pogingen is inloggen een minuut geblokkeerd). De pagina kan niets bedienen. Zonder pincode kun je er alleen de indeling wijzigen. Met een pincode kun je op de webpagina ook de instellingen van de app wijzigen (apparaten, tarieven, groepen), maar alleen na het invullen van die pincode; kies daarom een pincode van minstens 6 cijfers. Poort, toegangscode en pincode wijzig je alleen via de Homey-app.

Maak je het dashboard via een tunnel of doorverwijzing bereikbaar vanaf internet, **stel dan altijd een toegangscode in**: anders kan iedereen die het adres vindt je verbruik zien, en daarmee ook wanneer je thuis bent.

Voor de prijzen gebruikt de app de prijzen die Homey zelf ophaalt, of haalt hij elk half uur de marktprijzen op bij EnergyZero, voor de zonneverwachting eens per uur de verwachting bij Forecast.Solar, en voor de graaddagen de buitentemperatuur bij Open-Meteo. Naar EnergyZero gaan geen gegevens over jouw huis. Naar Forecast.Solar en Open-Meteo gaan alleen de locatie van je Homey (afgerond) en, voor Forecast.Solar, de gegevens van je dakvlakken, geen verbruik.

## Problemen oplossen

Toont een blok geen gegevens, open dan `http://<ip-van-je-homey>:8686/api/diagnose`. Die pagina laat zien welke apparaten de app vond, welke metingen daarvan in Insights staan, hoeveel vermogensmetingen er vandaag zijn en welke meldingen er zijn. Plak die tekst bij een vraag op het forum (er staan geen wachtwoorden in).

Wordt een apparaat niet (goed) herkend, zoals een batterij of hybride omvormer? Gebruik dan **Diagnose delen**: met de **!**-knop naast het potlood op het dashboard (de **?** ernaast opent deze handleiding), of onderaan de instellingen van de app. Dat maakt een anoniem rapport: welke apps en metingen je apparaten hebben en hun huidige waarden, zonder namen, ruimtes, locatie of adres. Met **Kopiëren en mailen** opent je mailprogramma met een mail naar de maker van de app (geen account nodig). Het rapport staat erin, of op je klembord om te plakken als het te lang is, en verschijnt ook onder de knoppen. Opent de knop het verkeerde mailprogramma of geen, dan staat het mailadres eronder: mail het rapport dan zelf. Er gaat pas iets weg als jij de mail verstuurt. Klopt er iets niet in wat het dashboard laat zien, vink dan ook **Mijn dashboard meesturen** aan: dan kan de maker precies zien wat jij ziet. Dan gaan ook de apparaatnamen en het verbruik van vandaag mee.

Heeft je P1-meter geen vermogensmetingen (W) in Insights, dan rekent de app het vermogen voor "Vermogen vandaag" en het sluipverbruik uit met de kWh-tellers van de meter.

## Thuisbatterij

Heb je een thuisbatterij, dan staat er een eigen blok **Thuisbatterij** op het dashboard: het laadniveau, of hij laadt of ontlaadt en met hoeveel vermogen, hoeveel er in de gekozen periode geladen en ontladen is, welk deel met zon geladen is, het laadniveau door de dag heen, en bij Maand of Jaar het rendement. Met meerdere batterijen staat elke batterij er apart bij.

Het blok **Batterijgebruik** laat zien wanneer de batterij laadde (van de zon of het net) en leverde (aan huis of net), wat laden gemiddeld kostte en wat ontladen bespaarde.

Voeg de batterij in Homey toe met de app van je merk (bijvoorbeeld [Zendure Local](https://homey.app/en-us/app/com.tweakers.zendure/Zendure-Local/) voor een Zendure SolarFlow). Het dashboard vindt hem dan vanzelf als hij als batterij bij Homey Energie bekend is. Zo niet, vink hem aan bij de instellingen. Het dashboard heeft wel het vermogen of de kWh-tellers van de batterij nodig. Sommige apps geven Homey alleen het laadniveau en of hij laadt, zoals de officiële Zendure-app. Dan staat er bij de batterij een streepje met laden of ontladen in plaats van een vermogen, en tellen de stromen van en naar de batterij niet mee. Een app die het vermogen wel doorgeeft, zoals Zendure Local, lost dat op.

Verder verschijnen:

- een **batterij** onder in "Nu", met laadniveau en of hij laadt of ontlaadt;
- tegels voor **geladen** en **ontladen** kWh;
- in de elektriciteitsgrafiek **"Uit batterij"** boven de nul en **"Batterij geladen"** onder de nul;
- de batterij als bron en bestemming in de **Energiestromen**.

Zelfvoorzienend telt energie uit de batterij mee, net als in Home Assistant. Heeft de batterij ook een laadstatus (laden, ontladen, rust), dan leert de app zelf welke kant het vermogen op telt. Staan laden en ontladen toch omgedraaid, zet dan **"Batterij meet vermogen andersom"** aan.

Batterijen die hun vermogen op een andere manier doorgeven werken ook: met een apart laad- en ontlaadvermogen (zoals Indevolt), of met alleen kWh-tellers (zoals Enphase IQ Battery; het vermogen volgt dan uit hoe snel de tellers oplopen).

## Energiestromen (Sankey)

Met **Live** en **Periode** bovenin het blok kies je wat je ziet. Live toont het vermogen van dit moment in watt, met bewegende stippen over de stromen, net als bij "Nu". Periode toont de kWh van vandaag, gisteren, deze week, deze maand of dit jaar. Het dashboard onthoudt je keuze per scherm.

De grafiek toont:

1. **Bronnen**: zon, net en batterij.
2. **Bestemmingen**: het huis, teruglevering en het laden van de batterij.
3. **Verbruikers**: vanuit het huis per apparaat.

Apparaten verschijnen hier als ze een kWh-meter hebben (Periode) of hun vermogen meten (Live), bijvoorbeeld slimme stekkers. Wat niet per apparaat gemeten wordt, staat bij **Niet gemeten**. Er staan maximaal 15 verbruikers los in de grafiek. Apparaten die minder gebruiken dan de kleinste waarde uit de instellingen (kaart *Energiestromen*, standaard 0,5% van het verbruik van het huis), en de apparaten na de vijftiende, staan samen als **Andere apparaten**. Die waarde geldt live en voor elke periode: met bijvoorbeeld 5% zie je alleen de grote verbruikers.

Let op: meet een apparaat een groep van andere gemeten apparaten (bijvoorbeeld een tussenmeter op een groep), dan telt dat verbruik dubbel.

## Vergelijking met de vorige periode

De ▲/▼ in de tegels vergelijkt met de vorige periode tot hetzelfde moment: vandaag tot nu met gisteren tot hetzelfde uur, deze week met vorige week tot dezelfde dag, deze maand met vorige maand tot dezelfde dag. Groen betekent beter (minder verbruik, meer zon), rood slechter.

## Sluipverbruik

Het sluipverbruik is wat je huis gisteren de hele dag door verbruikte: het laagste vermogen, als alleen de apparaten aan staan die altijd aan staan (koelkast, router, standby). Het verbruik van het huis is wat de slimme meter afneemt plus wat de zonnepanelen leveren, min wat een thuisbatterij laadt (per 5 minuten). De app neemt daarvoor de waarde waar het verbruik maar 5% van de dag (ongeveer een uur) onder zat, niet het absolute minimum, zodat één afwijkende meting niet telt. Een apparaat dat de hele nacht draait, zoals een warmtepomp, telt zo niet mee als sluipverbruik zolang het ergens op de dag even uit staat.

Onder het getal staan de apparaten met een energiemeter die aan stonden op de stilste momenten van de dag, met hun gemiddelde vermogen toen. Boven die lijst staat het stilste moment: de tijden van gisteren waarop het verbruik zo laag was (hooguit twee stukken van de dag), zodat je in de Homey-app kunt kijken wat er toen nog meer aan stond. Het blok toont de drie grootste; met Meer zie je per stilste moment alle apparaten die toen aan stonden, met wat de meters niet verklaren als Niet gemeten. De (i) toont ze allemaal samen (tot veertig). Apparaten zonder meter waarvoor in Homey een verbruik is ingevuld (vast, of bij aan en uit), tellen mee met dat verbruik en staan er met ≈ bij. Zo zie je waar je sluipverbruik zit en wat je misschien uit kunt zetten. Blijft die lijst leeg, dan staat onder het getal waarom: geen apparaat met een vermogensmeter heeft metingen van gisteren in Homey Insights, of geen enkel apparaat met een meter stond aan op de stilste momenten, dus het sluipverbruik komt van wat Homey niet meet.

Draait een apparaat met een eigen meter de hele dag, zoals een warmtepomp in de winter, dan telt het wel mee. Wil je dat niet, vink het dan in de instellingen aan bij Verbruikers > Niet meetellen bij Sluipverbruik. Zijn vermogen gaat er dan per 5 minuten af, ook als het apparaat is uitgesloten van Energie in Homey. Het blok noemt het onder Niet meegeteld; heeft het apparaat gisteren niets in Insights gelogd, dan staat het onder Geen metingen van gisteren en gaat er niets af.

Levert je huis terug terwijl de zonnepanelen in Homey dat niet verklaren (bijvoorbeeld panelen zonder koppeling met Homey), dan rekent de app alleen met de uren dat de zon onder is, omdat de opbrengst van die panelen anders verbruik verbergt.

## Batterij kiezen

Het blok rekent per nacht, van 12:00 tot 12:00 de volgende dag, wat het huis verbruikt terwijl de zonnepanelen minder dan 200 W leveren. Het verbruik is wat de slimme meter afneemt plus wat de panelen leveren (min wat een eventuele thuisbatterij laadt). Het zonne-overschot is wat je die dag teruglevert: wat je in een batterij had kunnen laden.

- **Capaciteit voor 4 van de 5 nachten**: de batterijgrootte die in 80% van de nachten genoeg is, rekening houdend met het overschot van die dag.
- **Vermogen voor 90% van dat verbruik**: het vermogen waarmee een batterij 90% van het verbruik in het donker kan leveren.
- **Dekt**: per batterijgrootte het deel van je verbruik in het donker dat de batterij zou leveren, als je hem alleen met je eigen zonnestroom laadt. Laden van het net met een dynamisch contract telt niet mee.

**Onlogische of ontbrekende gegevens.** Een nacht telt niet mee als de metingen niet kloppen, en het blok toont hoeveel nachten zijn overgeslagen (de reden staat bij de (i)):

- *Ontbrekende metingen*: de slimme meter of de zonnepanelen-koppeling gaf te lang niets door (meer dan 10% van de nacht, of de panelen ontbraken terwijl de zon hoger dan 10° stond). Dat de omvormer 's nachts niets logt is normaal en telt als 0 W.
- *Meter bleef hangen*: de meter gaf zes uur lang precies hetzelfde vermogen, of bleef op 0 staan.
- *Teruglevering zonder zon*: je leverde terug terwijl de panelen niets zouden leveren, dus de zonnedata klopte niet.
- *Bijna geen verbruik* of *Veel lager dan normaal*: gemiddeld minder dan 25 W in het donker, of minder dan een vijfde van een gewone nacht.

Een kort gat in het donker (een uur zonder meting, of een onmogelijk hoge waarde door een tellersprong) wordt aangevuld met het gemiddelde vermogen van die nacht. Wat een laadpaal gebruikt telt niet mee: een thuisbatterij is niet bedoeld om de auto te laden.

De gegevens komen uit de dagrapporten van Homey Energy: daarin staat per 5 minuten wat de slimme meter en de zonnepanelen deden, zo ver terug als Homey Energy rapporten heeft. Elk dagrapport wordt eerst gecontroleerd: klopt de vermogenscurve niet met de kWh-totalen van dat rapport, dan telt die dag niet mee (*Vermogen klopt niet met kWh-totaal*). Wat de rapporten niet hebben, komt uit Homey Insights (alleen de laatste twee weken per uur). De eerste keer haalt de app alles in de achtergrond op; zolang staat er *wordt aangevuld* bij het aantal nachten. Daarna komt er elke dag een nacht bij, tot 365. Met een thuisbatterij gebruikt het blok alleen Insights, omdat de dagrapporten geen batterijvermogen bevatten.

**Een jaar terug met een HomeWizard-export.** Homey bewaart het verbruik per 5 minuten maar een maand. Heb je een HomeWizard P1-meter met Energy+, exporteer dan in de HomeWizard Energy-app een jaar per 15 minuten (Instellingen → Grafieken → elektriciteit → Grafiekgegevens exporteren, interval 15 minuten, periode tot 365 dagen) en kies dat bestand in de instellingen van de app bij *Geschiedenis voor Batterij kiezen*. Een bestand met kwartierwaarden van je energieleverancier of netbeheerder werkt ook, als het een kolom met de tijd en een kolom met de afname heeft: de datum mag met de dag voorop staan (01-09-2026 00:00) of datum en tijd in twee kolommen, de waarden gescheiden door puntkomma's, komma's of tabs, als meterstanden of als verbruik per kwartier. Lukt het inlezen niet, dan noemt de foutmelding de kolommen die de app in het bestand zag. De export bevat alleen het net, niet wat de panelen leverden. Daarom telt een kwartier als donker als de zon lager staat dan een hoek die de app ijkt op de nachten die Homey zelf meet, en er niets wordt teruggeleverd. Gemeten nachten gaan altijd voor. Overlappen de export en de metingen een week of meer, dan worden de geschatte nachten gecorrigeerd met de gemeten verhouding; bij de (i) staat hoe groot het verschil was. Het blok toont hoeveel nachten geschat zijn.

**Model voor maanden zonder metingen.** Ontbreken er van het afgelopen jaar maanden (bijvoorbeeld de winter, omdat je HomeWizard-export pas in april begint), dan vult de app die aan met een model op basis van de maandtotalen van Homey Energy:

- *Zonne-overschot per dag*: de teruglevering van die maand gedeeld door het aantal dagen (gemeten, maar zonder verschil tussen zonnige en grijze dagen).
- *Verbruik in het donker*: het dagverbruik van die maand × het deel dat in het donker valt. Dat deel hangt af van het aantal donkere uren, die de app berekent uit de zonnestand en de zonneopbrengst van die maand. Het verband wordt gefit op de maanden waarvan wel nachten bekend zijn; bij de (i) staat hoe ver het model op die maanden afweek.
- Gemodelleerde maanden staan als lichtere balken in de grafiek, en het blok noemt hoeveel nachten gemodelleerd zijn. Gemodelleerde nachten hebben geen piekvermogen.

Bovenaan het blok kies je per scherm wat meetelt: **Gemeten** (alleen nachten die Homey mat), **+ export** (ook de nachten uit je meterexport) of **+ model** (ook de gemodelleerde maanden). Een keuze die niets toevoegt, wordt niet getoond.

Het vermogen is een gemiddelde per 5 minuten (of per uur uit Insights), dus korte pieken zoals een waterkoker vallen weg: kies het vermogen van een batterij liever wat ruimer.

## Hoe de doucheminuten berekend worden

```
liters douchewater = boilerinhoud × (T_boiler − T_koud) / (T_douche − T_koud)
doucheminuten      = liters douchewater / liters per minuut
```

80 L op 55 °C, koud water 10 °C, douchen op 40 °C en 8 L/min geeft 80 × 45 / 30 = 120 L, dus ongeveer 15 minuten. Dit is een schatting, omdat het water niet overal in de tank even warm is. Het aantal douchebeurten komt rechtstreeks van de Lydos.

## Waar de gegevens vandaan komen

- **Live waarden** komen van de apparaten zelf en worden elke 10 seconden ververst.
- **Totalen en grafieken** worden berekend uit de Insights van de meterstanden: stroom van en naar het net en gas van de P1-meter, en de opgewekte kWh van de omvormer. Ze worden elke minuut ververst.
- **Blijven de grafieken leeg?** Controleer of Insights aan staat voor die meters (*Apparaat → Instellingen → Insights*).

## Ontwikkelen

Zie [DEVELOPMENT.md](../DEVELOPMENT.md).
