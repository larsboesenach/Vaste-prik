/* ──────────────────────────────────────────────────────────
   Vaste Prik — inhoud + agenda logica

   • Alle teksten, foto's en contactgegevens staan in content.json
     (te bewerken via Pages CMS). Dit script laadt dat bestand en
     vult de pagina. De tekst die al in de Astro-pagina staat blijft
     als vangnet staan voor het geval content.json niet laadt.
   • De agenda werkt zichzelf bij: alleen de datum van vandaag
     is nodig. Welke activiteit op welke dag valt (bijv. "eerste
     dinsdag van de maand") staat hieronder in activiteitenOpDag().
   ────────────────────────────────────────────────────────── */

(function () {
  "use strict";

  const MAANDNAMEN = [
    "januari", "februari", "maart", "april", "mei", "juni",
    "juli", "augustus", "september", "oktober", "november", "december",
  ];

  const DAGNAMEN = ["ma", "di", "wo", "do", "vr", "za", "zo"];

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = lightbox.querySelector(".lightbox-image");
  const lightboxClose = lightbox.querySelector(".lightbox-close");
  let lightboxTrigger;

  function sluitLightbox() {
    lightbox.close();
    if (lightboxTrigger) lightboxTrigger.focus();
  }

  function openLightbox(image) {
    lightboxTrigger = image;
    lightboxImage.src = image.dataset.lightboxSrc || image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    lightbox.showModal();
  }

  document.querySelectorAll("[data-lightbox]").forEach((image) => {
    image.addEventListener("click", () => openLightbox(image));
    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(image);
      }
    });
  });

  lightboxClose.addEventListener("click", sluitLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) sluitLightbox();
  });
  lightbox.addEventListener("close", () => {
    lightboxImage.removeAttribute("src");
  });

  /* ── Inhoud uit content.json ───────────────────────────── */

  let INHOUD = {};

  // Haal een waarde op via een pad als "hero.titel" of "agenda.activiteiten.koffie.tijd"
  function haal(pad) {
    return pad.split(".").reduce(
      (o, k) => (o !== undefined && o !== null ? o[k] : undefined),
      INHOUD
    );
  }

  // {dagen}, {dagen_kort}, {dagen_titel}, {van}, {tot} → openingstijden uit content.json
  function vervangTokens(tekst) {
    const o = INHOUD.openingstijden || {};
    return String(tekst).replace(/\{(\w+)\}/g, (m, k) =>
      typeof o[k] === "string" ? o[k] : m
    );
  }

  function tekstElt(tag, className, tekst) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    e.textContent = tekst;
    return e;
  }

  function parseDatum(iso) {
    // "2026-10-15" → lokale datum (geen tijdzone-verschuiving)
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "").trim());
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
  }

  function zoekParam(adres) {
    return encodeURIComponent(adres).replace(/%20/g, "+");
  }

  function vulTeksten() {
    document.querySelectorAll("[data-c]").forEach((el) => {
      const w = haal(el.dataset.c);
      if (typeof w !== "string") return;
      let t = vervangTokens(w);
      if (el.hasAttribute("data-c-quotes") && t) t = "\u201C" + t + "\u201D";
      el.textContent = t;
    });

    document.querySelectorAll("[data-tpl]").forEach((el) => {
      el.textContent = vervangTokens(el.dataset.tpl);
    });

    document.querySelectorAll("[data-c-src]").forEach((el) => {
      const w = haal(el.dataset.cSrc);
      if (typeof w === "string" && w) el.setAttribute("src", w);
    });
    document.querySelectorAll("[data-c-alt]").forEach((el) => {
      const w = haal(el.dataset.cAlt);
      if (typeof w === "string") el.setAttribute("alt", w);
    });
    document.querySelectorAll("[data-c-lightbox-src]").forEach((el) => {
      const w = haal(el.dataset.cLightboxSrc);
      if (typeof w === "string" && w) {
        el.dataset.lightboxSrc = w;
      } else {
        delete el.dataset.lightboxSrc;
      }
    });

    // Lijsten van alinea's
    document.querySelectorAll("[data-c-lijst]").forEach((el) => {
      const lijst = haal(el.dataset.cLijst);
      if (!Array.isArray(lijst)) return;
      el.replaceChildren(
        ...lijst.filter(Boolean).map((t) => tekstElt("p", "", vervangTokens(t)))
      );
    });
  }

  function vulLinks() {
    const c = INHOUD.contact;
    if (!c) return;
    const zoek = zoekParam(c.adres_zoek || c.adres || "");
    const links = {
      mail: c.email && "mailto:" + c.email,
      tel: c.telefoon && "tel:" + c.telefoon.replace(/[^\d+]/g, ""),
      maps: zoek && "https://www.google.com/maps/search/?api=1&query=" + zoek,
      route: zoek && "https://www.google.com/maps/dir/?api=1&destination=" + zoek,
    };
    Object.keys(links).forEach((k) => {
      if (!links[k]) return;
      document.querySelectorAll('[data-link="' + k + '"]').forEach((a) => {
        a.setAttribute("href", links[k]);
      });
    });
    const kaart = document.querySelector('[data-link="mapembed"]');
    if (kaart && zoek) {
      kaart.setAttribute("src", "https://www.google.com/maps?q=" + zoek + "&output=embed");
    }
  }

  function vulRecept() {
    const grid = document.getElementById("recept-grid");
    const kaarten = haal("recept.kaarten");
    if (!grid || !Array.isArray(kaarten) || !kaarten.length) return;
    grid.replaceChildren();
    kaarten.forEach((k, i) => {
      const kaart = elt("div", "recept-card");
      const kop = elt("div", "recept-head");
      kop.appendChild(tekstElt("span", "recept-icon", k.icoon || ""));
      kop.appendChild(tekstElt("span", "recept-num", String(i + 1).padStart(2, "0")));
      kaart.appendChild(kop);
      kaart.appendChild(tekstElt("h3", "", k.titel || ""));
      kaart.appendChild(tekstElt("p", "", k.tekst || ""));
      grid.appendChild(kaart);
    });
  }

  function vulMarquee() {
    const track = document.querySelector(".marquee-track");
    const items = haal("marquee");
    if (!track || !Array.isArray(items) || !items.length) return;
    track.replaceChildren();
    // Twee identieke groepen zodat de animatie naadloos doorloopt
    for (let i = 0; i < 2; i++) {
      const groep = elt("div", "marquee-group");
      items.filter(Boolean).forEach((t) => {
        groep.appendChild(tekstElt("span", "", t + " \u00A0\u2022"));
      });
      track.appendChild(groep);
    }
  }

  function vulFaq() {
    const lijst = document.getElementById("faq-list");
    if (!lijst) return;
    const items = Array.isArray(haal("faq")) ? haal("faq") : [];
    lijst.replaceChildren();

    if (!items.length) {
      lijst.innerHTML = "";
      return;
    }

    items.forEach((item, index) => {
      const details = document.createElement("details");
      if (index === 0) details.setAttribute("open", "open");
      const summary = document.createElement("summary");
      summary.textContent = vervangTokens(item.vraag || "Vraag");
      const p = document.createElement("p");
      p.textContent = vervangTokens(item.antwoord || "");
      details.appendChild(summary);
      details.appendChild(p);
      lijst.appendChild(details);
    });
  }

  let testimonialIndex = 0;
  let testimonialTimer = null;

  function getVerhalenItems() {
    const items = haal("verhalen");
    if (Array.isArray(items)) {
      return items.filter((item) => item && (item.quote || item.naam));
    }
    if (items && (items.quote || items.naam)) {
      return [items];
    }
    return [];
  }

  function zetTestimonial(index) {
    const slider = document.querySelector("[data-testimonials]");
    if (!slider) return;
    const slides = slider.querySelectorAll(".testimonial-slide");
    const dots = slider.querySelectorAll(".testimonial-dot");
    const totaal = slides.length || 1;
    testimonialIndex = ((index % totaal) + totaal) % totaal;
    slides.forEach((slide, i) => slide.classList.toggle("active", i === testimonialIndex));
    dots.forEach((dot, i) => dot.classList.toggle("active", i === testimonialIndex));
  }

  function startTestimonialCarousel() {
    const items = getVerhalenItems();
    if (!items.length || items.length < 2) {
      clearTimeout(testimonialTimer);
      testimonialTimer = null;
      return;
    }
    clearTimeout(testimonialTimer);
    testimonialTimer = setTimeout(() => {
      zetTestimonial(testimonialIndex + 1);
      startTestimonialCarousel();
    }, 8000);
  }

  function vulVerhalen() {
    const slider = document.querySelector("[data-testimonials]");
    if (!slider) return;

    const items = getVerhalenItems();
    const track = slider.querySelector(".testimonial-track");
    const dots = slider.querySelector(".testimonial-dots");

    if (!track || !dots) return;

    if (!items.length) {
      slider.hidden = true;
      clearTimeout(testimonialTimer);
      testimonialTimer = null;
      return;
    }

    slider.hidden = false;
    track.replaceChildren();
    dots.replaceChildren();

    items.forEach((item, index) => {
      const slide = elt("article", index === 0 ? "testimonial-slide active" : "testimonial-slide");
      const quote = tekstElt("p", "testimonial-quote", item.quote || "");
      if (item.quote) quote.textContent = "“" + vervangTokens(item.quote) + "”";
      const name = tekstElt("p", "testimonial-name", item.naam || "");
      slide.appendChild(quote);
      slide.appendChild(name);
      track.appendChild(slide);

      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = index === 0 ? "testimonial-dot active" : "testimonial-dot";
      dot.setAttribute("aria-label", "Bekijk testimonial " + (index + 1));
      dot.addEventListener("click", () => zetTestimonial(index));
      dots.appendChild(dot);
    });

    testimonialIndex = 0;
    zetTestimonial(0);
    startTestimonialCarousel();
  }

  function vulActiviteiten() {
    Object.keys(ACTIVITEITEN).forEach((k) => {
      vulActiviteit(ACTIVITEITEN[k], haal("agenda.activiteiten." + k));
    });
    vulActiviteit(BEWEEGSPREEKUUR, haal("agenda.activiteiten.beweeg"));
  }

  function vulActiviteit(activiteit, instellingen) {
    if (!instellingen) return;
    ["kort", "label", "tijd"].forEach((veld) => {
      if (typeof instellingen[veld] === "string" && instellingen[veld]) {
        activiteit[veld] = vervangTokens(instellingen[veld]);
      }
    });
  }

  function vulBeweegmededeling(dialoog, datums) {
    const afspraken = haal("agenda.beweegspreekuur.afspraken");
    if (!Array.isArray(datums) || !Array.isArray(afspraken)) return;

    const formatter = new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long" });
    const rijen = datums.flatMap((datum) => {
      const afspraak = afspraken.find((item) => item?.datum === datum && !item.afgelast);
      const dag = parseDatum(datum);
      if (!afspraak || !dag) return [];

      const rij = document.createElement("li");
      rij.append(
        tekstElt("strong", "", formatter.format(dag)),
        tekstElt("strong", "", afspraak.tijd || BEWEEGSPREEKUUR.tijd)
      );
      return [rij];
    });
    if (!rijen.length) return;

    const blok = dialoog.querySelector(".mededeling-beweeg");
    const label = blok.querySelector(".mededeling-label");
    label.textContent = BEWEEGSPREEKUUR.label;
    label.style.backgroundColor = BEWEEGSPREEKUUR.kleur;
    blok.querySelector(".mededeling-beweegdata").replaceChildren(...rijen);
    blok.hidden = false;
  }

  function toonMededeling() {
    const dialoog = document.getElementById("hero-mededeling");
    const tekst = haal("hero.mededeling.tekst");
    if (!dialoog || typeof tekst !== "string" || !tekst.trim()) return;

    const totEnMet = haal("hero.mededeling.tot_en_met");
    const vandaag = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Amsterdam" }).format(new Date());
    if (totEnMet && vandaag > totEnMet) return;

    const sleutel = "vaste-prik.mededeling-gesloten";
    const beweegdata = haal("hero.mededeling.beweegdata");
    const versie = JSON.stringify([haal("hero.mededeling.titel"), tekst, totEnMet, beweegdata]);
    try {
      if (sessionStorage.getItem(sleutel) === versie) return;
      dialoog.addEventListener("close", () => {
        try {
          sessionStorage.setItem(sleutel, versie);
        } catch {
          // De bezoeker kan de dialoog ook sluiten als opslag geblokkeerd is.
        }
      }, { once: true });
    } catch {
      // De mededeling blijft beschikbaar als opslag geblokkeerd is.
    }

    vulBeweegmededeling(dialoog, beweegdata);
    dialoog.showModal();
  }

  function vulInhoud() {
    vulTeksten();
    vulLinks();
    vulRecept();
    vulMarquee();
    vulFaq();
    vulVerhalen();
    vulActiviteiten();
    toonMededeling();
  }

  // Deze maand en volgende maand worden automatisch berekend vanaf
  // vandaag — dus de knoppen en maandnamen rollen vanzelf door.
  // Niets aan te passen.
  function maandVanaf(offset) {
    const nu = new Date();
    const d = new Date(nu.getFullYear(), nu.getMonth() + offset, 1);
    return { jaar: d.getFullYear(), maand: d.getMonth() };
  }

  function tijdLabel(van, tot) {
    const start = typeof van === "string" ? van.trim() : "";
    const eind = typeof tot === "string" ? tot.trim() : "";
    if (start && eind) return start + "–" + eind;
    if (start) return start;
    if (eind) return eind;
    return "";
  }

  // Losse, wisselende extra's staan in content.json onder
  // agenda.losse_activiteiten, elk met een datum en optioneel een tijdstip.
  function losseActiviteitenVoorMaand(jaar, maand) {
    const lijst = haal("agenda.losse_activiteiten");
    if (!Array.isArray(lijst)) return [];
    const uit = [];
    lijst.forEach((l) => {
      const d = l && parseDatum(l.datum);
      if (!d || !l || !l.titel) return;
      if (d.getFullYear() !== jaar || d.getMonth() !== maand) return;
      const tijd = tijdLabel(l.van || l.tijd || "", l.tot || "");
      uit.push({
        dag: d.getDate(),
        titel: l.titel,
        tijd: tijd || "Extra activiteit",
        afgelast: l.afgelast === true
      });
    });
    return uit;
  }

  function beweegspreekuurVoorMaand(jaar, maand) {
    const afspraken = haal("agenda.beweegspreekuur.afspraken");
    if (!Array.isArray(afspraken)) return [];

    return afspraken.flatMap((afspraak) => {
      const datum = afspraak && parseDatum(afspraak.datum);
      if (!datum || datum.getFullYear() !== jaar || datum.getMonth() !== maand) return [];
      return [{
        ...BEWEEGSPREEKUUR,
        dag: datum.getDate(),
        tijd: afspraak.tijd || BEWEEGSPREEKUUR.tijd,
        afgelast: afspraak.afgelast === true
      }];
    });
  }

  function afsprakenVoorMaand(cfg, jaar, maand, fallbackLabel, fallbackKort, fallbackVan, fallbackTot, kleur, onderwerpPerAfspraak = false) {
    if (!cfg) return [];

    const sessies = Array.isArray(cfg.afspraken) ? cfg.afspraken : [];

    const uit = [];
    sessies.forEach((sessie) => {
      const d = sessie && parseDatum(sessie.datum);
      if (!d) return;
      if (d.getFullYear() !== jaar || d.getMonth() !== maand) return;

      const label = cfg.label || fallbackLabel;
      const onderwerp = typeof sessie.onderwerp === "string" ? sessie.onderwerp.trim() : "";
      const titel = onderwerpPerAfspraak
        ? onderwerp || label
        : label;
      const kort = onderwerpPerAfspraak
        ? titel
        : cfg.kort || fallbackKort || label;
      const tijd = tijdLabel(
        sessie.van || cfg.van || fallbackVan,
        sessie.tot || cfg.tot || fallbackTot
      );
      uit.push({
        dag: d.getDate(),
        titel,
        label: titel,
        kort,
        tijd,
        kleur,
        afgelast: sessie.afgelast === true
      });
    });
    return uit;
  }

  function gezondeOntmoetingVoorMaand(jaar, maand) {
    return afsprakenVoorMaand(
      haal("agenda.gezonde_ontmoeting"), jaar, maand,
      "🌿 Gezonde Ontmoeting", "Gezonde Ontmoeting", "14:00", "16:00", "rgb(113 182 45)", true
    );
  }

  function diabetesSpreekuurVoorMaand(jaar, maand) {
    return afsprakenVoorMaand(
      haal("agenda.diabetes_spreekuur"), jaar, maand,
      "🥣 Diabetes spreekuur", "Diabetes spreekuur", "13:30", "15:00", "rgb(98 145 203)", true
    );
  }

  // key → weergave. kleur verwijst naar een palet-variabele.
  // kort/label/tijd worden overschreven door content.json (agenda.activiteiten).
  const ACTIVITEITEN = {
    koffie: { kort: "Koffie & Inloop", label: "☕ Koffie & Inloop", tijd: "11:00–15:00", kleur: "var(--vp-green)" },
  };

  const BEWEEGSPREEKUUR = {
    kort: "Beweegspreekuur",
    label: "💪 Beweegspreekuur (met studenten)",
    tijd: "15:00–17:00",
    kleur: "var(--vp-orange)"
  };

  function activiteitSleutel(naam) {
    const zoek = String(naam || "").trim().toLocaleLowerCase("nl-NL");
    const aliassen = { koffie: ["Inloop & koffie", "☕ Inloop & koffie"] };
    return Object.entries(ACTIVITEITEN).find(([sleutel, activiteit]) =>
      [sleutel, activiteit.kort, activiteit.label, ...aliassen[sleutel]].some((waarde) => waarde.toLocaleLowerCase("nl-NL") === zoek)
    )?.[0];
  }

  function datumSleutel(jaar, maand, dag) {
    return `${jaar}-${String(maand + 1).padStart(2, "0")}-${String(dag).padStart(2, "0")}`;
  }

  function datumKort(datum) {
    const parsed = new Date(`${datum}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return datum;
    return new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short" }).format(parsed);
  }

  function vasteActiviteitenMetAfwijkingen(jaar, maand, dag) {
    const datum = datumSleutel(jaar, maand, dag);
    const afwijkingen = haal("agenda.afwijkingen");
    const lijst = Array.isArray(afwijkingen) ? afwijkingen : [];
    const items = activiteitenOpDag(jaar, maand, dag).map((sleutel) => {
      const activiteit = ACTIVITEITEN[sleutel];
      const wijziging = lijst.find((item) => item?.datum === datum && activiteitSleutel(item.activiteit) === sleutel);
      if (!wijziging) return { ...activiteit, sleutel, status: "gepland" };
      if (wijziging.afgelast === true) {
        return { ...activiteit, sleutel, status: "afgelast" };
      }
      if (wijziging.nieuwe_datum) {
        return {
          ...activiteit,
          sleutel,
          status: "verplaatst-van",
          statusTekst: `Verplaatst naar ${datumKort(wijziging.nieuwe_datum)}`
        };
      }
      return {
        ...activiteit,
        sleutel,
        tijd: wijziging.tijd || activiteit.tijd,
        status: wijziging.tijd ? "tijd-aangepast" : "gepland"
      };
    });

    lijst.forEach((wijziging) => {
      if (wijziging?.nieuwe_datum !== datum || wijziging.datum === datum || wijziging.afgelast === true) return;
      const sleutel = activiteitSleutel(wijziging.activiteit);
      const activiteit = sleutel && ACTIVITEITEN[sleutel];
      if (!activiteit) return;
      const bestaandeIndex = items.findIndex((item) =>
        item.sleutel === sleutel && item.status !== "afgelast" && item.status !== "verplaatst-van"
      );
      if (bestaandeIndex !== -1) {
        const bestaand = items[bestaandeIndex];
        items[bestaandeIndex] = {
          ...bestaand,
          tijd: wijziging.tijd || bestaand.tijd,
          status: "verplaatst-naar"
        };
        return;
      }
      items.push({
        ...activiteit,
        sleutel,
        tijd: wijziging.tijd || activiteit.tijd,
        status: "verplaatst-naar"
      });
    });

    return items;
  }

  function activiteitenVoorDag(jaar, maand, dag, spreekuren) {
    return [
      ...vasteActiviteitenMetAfwijkingen(jaar, maand, dag),
      ...spreekuren.filter((afspraak) => afspraak.dag === dag)
    ];
  }

  // Welke activiteiten vallen op een bepaalde datum?
  function activiteitenOpDag(jaar, maand, dag) {
    const d = new Date(jaar, maand, dag);
    const wd = d.getDay(); // 0 = zo … 6 = za
    const keys = [];

    const isDinsdag = wd === 2;
    const isVrijdag = wd === 5;
    if (isDinsdag || isVrijdag) keys.push("koffie");

    return keys;
  }

  function elt(tag, className, html) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  function agendaStatus(item) {
    if (item.afgelast === true || item.status === "afgelast") return "afgelast";
    return item.status || "gepland";
  }

  function agendaStatusTekst(item) {
    const status = agendaStatus(item);
    if (status === "afgelast") return "Afgelast";
    if (status === "verplaatst-van") return item.statusTekst;
    if (status === "verplaatst-naar") return `Verplaatst · ${item.tijd}`;
    if (status === "tijd-aangepast") return `Aangepaste tijd · ${item.tijd}`;
    return item.tijd || "";
  }

  function agendaTooltip(item) {
    const titel = item.label || item.titel;
    const status = agendaStatus(item);
    if (status === "afgelast") return `${titel} · Afgelast`;
    if (status === "verplaatst-van") return `${titel} · ${item.statusTekst}`;
    if (status === "verplaatst-naar") return `${titel} · Verplaatst · ${item.tijd}`;
    if (status === "tijd-aangepast") return `${titel} · Aangepaste tijd · ${item.tijd}`;
    return [titel, item.tijd].filter(Boolean).join(" · ");
  }

  function agendaTitel(item, compact = false) {
    const titel = compact ? item.kort || item.label || item.titel : item.label || item.titel;
    const status = agendaStatus(item);
    if (status === "afgelast") return `${titel} · afgelast`;
    if (status === "verplaatst-van" || status === "verplaatst-naar") return `${titel} · verplaatst`;
    if (status === "tijd-aangepast") return `${titel} · tijd gewijzigd`;
    return titel;
  }

  function agendaRijKlassen(item, basis) {
    const classes = [basis];
    const status = agendaStatus(item);
    if (status === "afgelast" || status === "verplaatst-van") classes.push("is-inactive");
    if (status === "verplaatst-naar") classes.push("is-rescheduled");
    if (status === "tijd-aangepast") classes.push("is-changed");
    return classes.join(" ");
  }

  let mobileShowPastDays = false;

  function renderKalender(jaar, maand) {
    const grid = document.getElementById("calendar-grid");
    const legend = document.getElementById("calendar-legend");
    const calendarWrap = document.querySelector(".calendar-wrap");
    if (!grid || !legend || !calendarWrap) return;
    const mobileAgenda = window.matchMedia("(max-width: 1030px)").matches;
    grid.innerHTML = "";
    legend.innerHTML = "";

    const losse = losseActiviteitenVoorMaand(jaar, maand);
    const gezonde = gezondeOntmoetingVoorMaand(jaar, maand);
    const diabetes = diabetesSpreekuurVoorMaand(jaar, maand);
    const spreekuren = beweegspreekuurVoorMaand(jaar, maand);
    const extraActiviteiten = [...losse, ...gezonde, ...diabetes];
    const dagenInMaand = new Date(jaar, maand + 1, 0).getDate();
    const vandaag = new Date();
    const dagNamen = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
    const sluiting = haal("agenda.sluiting");
    const sluitingsmelding = document.getElementById("agenda-sluiting");
    const toontSluiting = Boolean(sluiting?.titel && parseDatum(sluiting.van) && parseDatum(sluiting.tot_en_met) &&
      sluiting.van <= sluiting.tot_en_met &&
      sluiting.van <= datumSleutel(jaar, maand, dagenInMaand) &&
      sluiting.tot_en_met >= datumSleutel(jaar, maand, 1));
    const isSluitingsdag = (dag) => {
      const datum = datumSleutel(jaar, maand, dag);
      return toontSluiting && sluiting.van <= datum && datum <= sluiting.tot_en_met;
    };

    if (sluitingsmelding) {
      sluitingsmelding.hidden = !toontSluiting;
      if (toontSluiting) {
        sluitingsmelding.querySelector("#agenda-sluiting-titel").textContent =
          `${sluiting.titel} · ${datumKort(sluiting.van)} t/m ${datumKort(sluiting.tot_en_met)}`;
        sluitingsmelding.querySelector("#agenda-sluiting-tekst").textContent = sluiting.tekst || "";
      }
    }

    if (mobileAgenda) {
      let toggle = document.getElementById("mobile-past-toggle");
      if (!toggle) {
        toggle = document.createElement("button");
        toggle.id = "mobile-past-toggle";
        toggle.type = "button";
        calendarWrap.insertBefore(toggle, grid);
      }
      toggle.className = "btn btn-ghost mobile-past-toggle";
      toggle.textContent = mobileShowPastDays ? "verberg afgelopen dagen" : "toon afgelopen dagen";
      toggle.onclick = () => {
        mobileShowPastDays = !mobileShowPastDays;
        renderKalender(jaar, maand);
      };

      const dagenMetActiviteit = [];

      const vandaagStart = new Date(vandaag.getFullYear(), vandaag.getMonth(), vandaag.getDate());

      for (let dag = 1; dag <= dagenInMaand; dag++) {
        const acts = activiteitenVoorDag(jaar, maand, dag, spreekuren);
        const extras = extraActiviteiten.filter((l) => l.dag === dag);
        if (!acts.length && !extras.length) continue;

        const date = new Date(jaar, maand, dag);
        dagenMetActiviteit.push({ date, acts, extras, isPast: date < vandaagStart && !(vandaag.getFullYear() === jaar && vandaag.getMonth() === maand && vandaag.getDate() === date.getDate()) });
      }

      const zichtbareDagen = dagenMetActiviteit.filter(({ isPast }) => mobileShowPastDays || !isPast);

      if (!zichtbareDagen.length) {
        const empty = elt("div", "day-cell empty mobile-day-card");
        const emptyText = elt("div", "mobile-empty-state", mobileShowPastDays ? "Geen activiteiten in deze maand" : "Geen komende activiteiten in deze maand");
        empty.appendChild(emptyText);
        grid.appendChild(empty);
      } else {
        zichtbareDagen.forEach(({ date, acts, extras, isPast }) => {
          const isVandaag =
            vandaag.getFullYear() === jaar &&
            vandaag.getMonth() === maand &&
            vandaag.getDate() === date.getDate();

          const cellClasses = ["day-cell", "mobile-day-card"];
          if (acts.length || extras.length) cellClasses.push("has-events");
          if (isVandaag) cellClasses.push("is-today");
          if (isPast) cellClasses.push("is-past");
          const sluitingsdag = isSluitingsdag(date.getDate());
          if (sluitingsdag) cellClasses.push("is-sluitingsdag");

          const cell = elt("div", cellClasses.join(" "));
          const header = elt("div", "mobile-day-header");
          const formattedDate = new Intl.DateTimeFormat("nl-NL", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
          }).format(date);
          header.appendChild(elt("span", "mobile-day-date", formattedDate));
          if (sluitingsdag) header.appendChild(elt("span", "agenda-sluiting-label", sluiting.titel));
          cell.appendChild(header);

          const eventsWrap = elt("div", "day-events mobile-day-events");
          acts.forEach((a) => {
            const row = elt("div", agendaRijKlassen(a, "day-event mobile-day-event"));
            row.title = agendaTooltip(a);
            const dot = elt("span", "day-event-dot");
            dot.style.backgroundColor = a.kleur;
            const textWrap = elt("div", "mobile-event-text");
            textWrap.appendChild(elt("span", "mobile-event-title", agendaTitel(a)));
            textWrap.appendChild(elt("span", "mobile-event-time", agendaStatusTekst(a)));
            row.appendChild(dot);
            row.appendChild(textWrap);
            eventsWrap.appendChild(row);
          });
          extras.forEach((e) => {
            const row = elt("div", agendaRijKlassen(e, "day-event mobile-day-event"));
            row.title = agendaTooltip(e);
            const dot = elt("span", "day-event-dot");
            dot.style.backgroundColor = e.kleur || "var(--vp-mustard)";
            const textWrap = elt("div", "mobile-event-text");
            textWrap.appendChild(elt("span", "mobile-event-title", agendaTitel(e)));
            textWrap.appendChild(elt("span", "mobile-event-time", agendaStatusTekst(e) || "Extra activiteit"));
            row.appendChild(dot);
            row.appendChild(textWrap);
            eventsWrap.appendChild(row);
          });
          cell.appendChild(eventsWrap);
          grid.appendChild(cell);
        });
      }
    } else {
      const mobileToggle = document.getElementById("mobile-past-toggle");
      if (mobileToggle && mobileToggle.parentNode) {
        mobileToggle.parentNode.removeChild(mobileToggle);
      }

      const start = (new Date(jaar, maand, 1).getDay() + 6) % 7; // ma = 0

      // Lege cellen vóór de eerste dag van de maand
      for (let i = 0; i < start; i++) {
        grid.appendChild(elt("div", "day-cell empty"));
      }

      const vandaagStart = new Date(vandaag.getFullYear(), vandaag.getMonth(), vandaag.getDate());

      for (let dag = 1; dag <= dagenInMaand; dag++) {
        const acts = activiteitenVoorDag(jaar, maand, dag, spreekuren);
        const extras = extraActiviteiten.filter((l) => l.dag === dag);
        const date = new Date(jaar, maand, dag);
        const isVandaag =
          vandaag.getFullYear() === jaar &&
          vandaag.getMonth() === maand &&
          vandaag.getDate() === dag;
        const isPast = date < vandaagStart && !isVandaag;

        const cellClasses = ["day-cell"];
        if (acts.length || extras.length) cellClasses.push("has-events");
        if (isVandaag) cellClasses.push("is-today");
        if (isPast) cellClasses.push("is-past");
        if (isSluitingsdag(dag)) cellClasses.push("is-sluitingsdag");

        const cell = elt("div", cellClasses.join(" "));
        cell.appendChild(elt("div", "day-number", String(dag)));

        const eventsWrap = elt("div", "day-events");
        acts.forEach((a) => {
          const row = elt("div", agendaRijKlassen(a, "day-event"));
          row.title = agendaTooltip(a);
          const dot = elt("span", "day-event-dot");
          dot.style.backgroundColor = a.kleur;
          row.appendChild(dot);
          row.appendChild(elt("span", "day-event-label", agendaTitel(a, true)));
          eventsWrap.appendChild(row);
        });
        extras.forEach((e) => {
          const row = elt("div", agendaRijKlassen(e, "day-event"));
          row.title = agendaTooltip(e);
          const dot = elt("span", "day-event-dot");
          dot.style.backgroundColor = e.kleur || "var(--vp-mustard)";
          row.appendChild(dot);
          row.appendChild(elt("span", "day-event-label", agendaTitel(e, true)));
          eventsWrap.appendChild(row);
        });
        cell.appendChild(eventsWrap);
        grid.appendChild(cell);
      }
    }

    // Legenda
    function voegLegendaItemToe(a) {
      const item = elt("span", "legend-item");
      const dot = elt("span", "legend-dot");
      dot.style.backgroundColor = a.kleur;
      item.appendChild(dot);
      item.appendChild(elt("span", "legend-label", a.label));
      item.appendChild(elt("span", "legend-time", a.tijd));
      legend.appendChild(item);
    }

    Object.keys(ACTIVITEITEN).forEach((k) => voegLegendaItemToe(ACTIVITEITEN[k]));
    voegLegendaItemToe(BEWEEGSPREEKUUR);

    [
      {
        cfg: haal("agenda.gezonde_ontmoeting"),
        label: "🌿 Gezonde Ontmoeting - Goed oud worden",
        van: "14:00",
        tot: "16:00",
        kleur: "rgb(113 182 45)"
      },
      {
        cfg: haal("agenda.diabetes_spreekuur"),
        label: "🥣 Diabetes spreekuur",
        van: "13:30",
        tot: "15:00",
        kleur: "rgb(98 145 203)"
      }
    ].forEach(({ cfg, label, van, tot, kleur }) => {
      voegLegendaItemToe({
        label: cfg?.label || label,
        tijd: tijdLabel(cfg?.van || van, cfg?.tot || tot),
        kleur
      });
    });

    const wisselItem = elt("span", "legend-item");
    const wisselDot = elt("span", "legend-dot");
    wisselDot.style.backgroundColor = "var(--vp-mustard)";
    wisselItem.appendChild(wisselDot);
    wisselItem.appendChild(elt("span", "legend-label", "🌻 Wisselende activiteit"));
    legend.appendChild(wisselItem);
  }

  function renderMaandKnoppen(actieveOffset) {
    const knoppen = document.querySelectorAll(".month-btn");
    knoppen.forEach((btn) => {
      const offset = Number(btn.dataset.offset);
      const m = maandVanaf(offset);
      btn.querySelector(".month-btn-sub").textContent = `${MAANDNAMEN[m.maand]} ${m.jaar}`;
      btn.classList.toggle("active", offset === actieveOffset);
    });
  }

  function zetKaartFallback() {
    const iframe = document.getElementById("map-embed");
    const fallback = document.querySelector(".map-fallback");
    if (!iframe || !fallback) return;
    iframe.hidden = true;
    fallback.hidden = false;
  }

  let actieveOffset = 0;

  function toonMaand(offset) {
    actieveOffset = offset;
    mobileShowPastDays = false;
    const m = maandVanaf(offset);
    renderMaandKnoppen(offset);
    renderKalender(m.jaar, m.maand);
  }

  document.querySelectorAll(".month-btn").forEach((btn) => {
    btn.addEventListener("click", () => toonMaand(Number(btn.dataset.offset)));
  });

  const mapEmbed = document.getElementById("map-embed");
  if (mapEmbed) {
    let heeftFallbackGetoond = false;
    const fallbackTimer = window.setTimeout(() => {
      if (!heeftFallbackGetoond) zetKaartFallback();
    }, 1800);

    mapEmbed.addEventListener("error", () => {
      heeftFallbackGetoond = true;
      window.clearTimeout(fallbackTimer);
      zetKaartFallback();
    });

    mapEmbed.addEventListener("load", () => {
      try {
        const doc = mapEmbed.contentDocument || mapEmbed.contentWindow?.document;
        if (doc && doc.body && doc.body.innerText && doc.body.innerText.trim() !== "") {
          heeftFallbackGetoond = true;
          window.clearTimeout(fallbackTimer);
        } else {
          heeftFallbackGetoond = false;
        }
      } catch (error) {
        heeftFallbackGetoond = true;
        window.clearTimeout(fallbackTimer);
        zetKaartFallback();
      }
    });
  }

  // Weekdag-headers (ma..zo) staan al vast in de HTML, maar mochten ze ooit
  // dynamisch moeten zijn, dan zit de volgorde hier klaar: DAGNAMEN.

  // Init: meteen de kalender tonen (met standaardwaarden), daarna
  // content.json laden en alles opnieuw vullen.
  toonMaand(0);
  document.getElementById("footer-year").textContent = "© " + new Date().getFullYear();

  fetch("content.json", { cache: "no-cache" })
    .then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then((data) => {
      INHOUD = data || {};
      vulInhoud();
      toonMaand(actieveOffset);
    })
    .catch((err) => {
      // Geen ramp: de tekst uit de Astro-pagina blijft gewoon staan.
      console.warn("content.json kon niet worden geladen:", err);
    });
})();
