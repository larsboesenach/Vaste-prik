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

Gebruik de Git-checkout van het project. Heb je de proefversie als Git-bundel gedownload, maak dan eenmalig een checkout:

```sh
git clone -b astro-stacki-proef Vaste-prik-astro.bundle Vaste-prik-astro
cd Vaste-prik-astro
git remote set-url origin https://github.com/larsboesenach/Vaste-prik.git
```

Draai vóór je in Stacki begint `npm run sync` vanuit die map. Dit haalt de laatste commits van `origin/main` op en voegt ze samen met je huidige branch. Tijdens de proef komt een nieuwe agenda-invoer van Pages CMS vanuit `content.json` op GitHub terecht in `src/data/content.json` in Astro. Open of herlaad Stacki na het synchroniseren.

Het commando stopt bij openstaande lokale wijzigingen. Als jij en de klant dezelfde regels hebben aangepast, toont Git een mergeconflict. Los dat op of gebruik `git merge --abort` en behoud je huidige versie. Synchroniseren is een lokale handeling en publiceert niets.

## Publiceren op GitHub Pages

De huidige productieversie wordt gepubliceerd vanaf `main` en is bereikbaar op [www.vaste-prik.nl](https://www.vaste-prik.nl/). Bij een overstap naar Astro kan GitHub Actions de map `dist/` op hetzelfde domein publiceren. Plan daarbij ook een build na de automatische agenda-opruiming, zodat de opgeschoonde inhoud live komt. [Astro-handleiding voor GitHub Pages](https://docs.astro.build/en/guides/deploy/github/)
