# Vaste Prik met Astro

Gebruik Node.js 22.12 of nieuwer. Run vanuit de projectmap:

```sh
npm ci
npm run dev
```

Open [localhost:4321](http://localhost:4321). Met `npm run build` genereer je de statische site in `dist/`. Met `npm run preview` test je die build.

## Inhoud bewerken

Open dezelfde projectmap in [Stacki Desktop](https://github.com/flowtricks/stacki-releases/releases/latest). Open **Pages** om de homepage en de Astro-componenten te bekijken. Onder **CMS** staat `data/content.json` met de site-inhoud, waaronder de agenda. De site leest die inhoud via `/content.json`.

Pages CMS gebruikt via `.pages.yml` hetzelfde bronbestand, `src/data/content.json`. Foto's die Pages CMS toevoegt komen in `public/assets/`. Pages CMS slaat wijzigingen in GitHub op. Haal die commits op voordat je lokaal in Stacki bewerkt. Wijzigingen uit Stacki worden beschikbaar voor Pages CMS zodra de commits op dezelfde GitHub-branch staan.

### Online wijzigingen ophalen vóór het bewerken

Gebruik de Git-checkout van het project. Wil je tijdens de migratie een aparte lokale kopie van de branch met de publicatieworkflow, clone die dan eenmalig:

```sh
git clone -b astro-stacki-publicatie https://github.com/larsboesenach/Vaste-prik.git Vaste-prik-astro
cd Vaste-prik-astro
npm ci
```

Draai vóór je in Stacki begint `npm run sync` in de projectterminal (**⌘J** op Mac). Dit haalt de laatste commits van GitHub op en voegt de wijzigingen uit je gekoppelde werkbranch en `origin/main` samen met je lokale branch. Tijdens de migratie worden nieuwe agenda-items uit het huidige `content.json` op `main` meegenomen naar `src/data/content.json`. Open of herlaad Stacki na het synchroniseren.

Het commando stopt bij openstaande lokale wijzigingen. Als jij en de klant dezelfde regels hebben aangepast, toont Git een mergeconflict. Los dat op of gebruik `git merge --abort` en behoud je huidige versie. Synchroniseren is een lokale handeling en publiceert niets.

### Wijzigingen uit Stacki publiceren

1. Draai `npm run sync` voordat je bewerkt. Gebruik een werkbranch voor wijzigingen die je eerst wilt laten controleren.
2. Bewerk teksten en agenda-items onder **CMS → data/content.json**. Bewerk de opmaak via de Astro-componenten onder **Pages**.
3. Bekijk de wijzigingen in Stacki’s **Git**-paneel, maak een commit en push de werkbranch naar GitHub. Open op GitHub een pull request naar `main` en wacht op de Astro-build.
4. Merge de pull request als de build geslaagd is. Na de overstap naar GitHub Actions publiceert een merge naar `main` automatisch. Rechtstreeks pushen naar `main` via Stacki kan na de overstap als je GitHub-rechten dat toestaan.

## Publiceren op GitHub Pages

Tijdens de migratie publiceert GitHub Pages de bestaande site vanuit de hoofdmap van `main`. Laat de migratie-PR open tot de Astro-build slaagt en de overstap is afgestemd. Kies bij de overstap in GitHub **Settings → Pages → Build and deployment → Source → GitHub Actions**. Merge vervolgens de migratie-PR en controleer de eerste publicatie op [www.vaste-prik.nl](https://www.vaste-prik.nl/).

De workflow bouwt pull requests ter controle. Publicaties draaien vanaf `main`, ook direct na de dagelijkse agenda-opruiming. Pages CMS blijft vanuit GitHub tekst, agenda en afbeeldingen opslaan. [Astro-handleiding voor GitHub Pages](https://docs.astro.build/en/guides/deploy/github/)
