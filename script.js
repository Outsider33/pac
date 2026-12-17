
var CONFIG = {
  GTM_ID: "GTM-K6MDKHMX"
};

(function () {
  "use strict";


  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  /* ---- consentement ---- */
  var consentBanner = $("#consentBanner");
  var btnAcc = $("#btnConsentAcc"), btnRef = $("#btnConsentRef"), linkManage = $("#linkManageCookies");

  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}

  // Consent Mode v2 par défaut
  gtag('consent', 'default', {
    'ad_storage': 'denied',
    'ad_user_data': 'denied',
    'ad_personalization': 'denied',
    'analytics_storage': 'denied'
  });

  var btnCust = $("#btnConsentCust"), btnSave = $("#btnConsentSave");
  var chkAds = $("#chkAds"), chkAnalytics = $("#chkAnalytics"), consentOpts = $("#consentOptions");

  function applyConsent(ads, analytics) {
    gtag('consent', 'update', {
      'ad_storage': ads ? 'granted' : 'denied',
      'ad_user_data': ads ? 'granted' : 'denied',
      'ad_personalization': ads ? 'granted' : 'denied',
      'analytics_storage': analytics ? 'granted' : 'denied'
    });
    localStorage.setItem("pac_consent", JSON.stringify({ ad: ads, analytics: analytics }));
    if(consentBanner) consentBanner.style.transform = "translateY(100%)";
  }

  var savedConsentStr = localStorage.getItem("pac_consent");
  if (savedConsentStr) {
    try {
      var saved = JSON.parse(savedConsentStr);
      applyConsent(!!saved.ad, !!saved.analytics);
    } catch(e) {
      applyConsent(savedConsentStr === "1", savedConsentStr === "1"); // Fallback migration
    }
  } else if (consentBanner) {
    setTimeout(function() { consentBanner.style.transform = "translateY(0)"; }, 1000);
  }

  /* ---- GTM INJECTION ---- */
  // Après le consentement par défaut ET le choix déjà enregistré. Guide Consent Mode de Google :
  // « The order of the code here is vital. If your consent code is called out of order,
  // consent defaults won't work. »
  // 27/10 : chargé après l'affichage, pour ne pas disputer la bande passante au titre sur mobile (150 Ko).
  // L'ordre du consentement ne change pas : défauts et choix enregistré sont déjà dans dataLayer.
  if (CONFIG.GTM_ID && CONFIG.GTM_ID !== 'GTM-XXXXXXX') {
    var loadGtm = function () {
    (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer',CONFIG.GTM_ID);
    };
    // 27/10 au soir : 3 s après load, ou au premier geste du visiteur. PageSpeed comptait les ~150 Ko de Google
    // dans le temps du titre. Les événements du formulaire attendent dans dataLayer et partent à l'arrivée.
    var gtmStarted = false;
    var startGtm = function () { if (gtmStarted) return; gtmStarted = true; loadGtm(); };
    var armGtm = function () {
      setTimeout(startGtm, 3000);
      ["pointerdown", "keydown", "touchstart", "scroll"].forEach(function (ev) { window.addEventListener(ev, startGtm, { once: true, passive: true }); });
    };
    if (document.readyState === "complete") armGtm(); else window.addEventListener("load", armGtm);
  }

  if (btnAcc) btnAcc.addEventListener("click", function() { applyConsent(true, true); });
  if (btnRef) btnRef.addEventListener("click", function() { applyConsent(false, false); });
  if (btnCust) btnCust.addEventListener("click", function() {
    if (consentOpts) consentOpts.style.display = "block";
    btnAcc.style.display = "none";
    btnRef.style.display = "none";
    btnCust.style.display = "none";
    if (btnSave) btnSave.style.display = "inline-block";
  });
  if (btnSave) btnSave.addEventListener("click", function() {
    applyConsent(chkAds && chkAds.checked, chkAnalytics && chkAnalytics.checked);
  });
  
  if (linkManage) linkManage.addEventListener("click", function(e) {
    e.preventDefault();
    if(consentBanner) consentBanner.style.transform = "translateY(0)";
    if(btnCust) btnCust.click(); // Rouvrir direct le panneau avancé
  });

  /* ---- header solid au scroll ---- */
  var hdr = $(".hdr");
  function onScroll() { if (hdr) hdr.classList.toggle("solid", (scrollY || 0) > 40); }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---- reveals / stagger / mech ---- */
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ob = "IntersectionObserver" in window ? new IntersectionObserver(function (es, obs) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        var el = e.target; el.classList.add("in"); obs.unobserve(el);
        if (el.classList.contains("stagger")) $$("li, .card, .step, .gar-card", el).forEach(function (c, i) { setTimeout(function () { c.classList.add("in"); }, i * (reduce ? 0 : 100)); });
      }
    });
  }, { threshold: 0.1 }) : null;
  if (ob) $$(".reveal, .stagger").forEach(function (el) { ob.observe(el); });
  else $$(".reveal, .stagger, .step, .card, .gar-card, li").forEach(function (el) { el.classList.add("in"); });

  /* ---- sticky CTA mobile ---- */
  var sticky = $("#stickyCta"), hero = $(".hero"), formSec = $("#formulaire");
  if (sticky && hero && formSec && "IntersectionObserver" in window) {
    var heroOut = false, formIn = false;
    function syncSticky() { sticky.classList.toggle("on", heroOut && !formIn); }
    new IntersectionObserver(function (es) { heroOut = !es[0].isIntersecting; syncSticky(); }, { threshold: 0.15 }).observe(hero);
    new IntersectionObserver(function (es) { formIn = es[0].isIntersecting; syncSticky(); }, { threshold: 0.1 }).observe(formSec);
  }

  /* ---- Message Match / UTM Fields ---- */
  var urlParams = new URLSearchParams(window.location.search);
  var hiddenFields = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid"];
  hiddenFields.forEach(function(key) {
    var val = urlParams.get(key);
    var el = document.getElementById(key);
    if (el && val && !el.value) el.value = val;
  });
  var pUrl = document.getElementById("page_url"); if (pUrl && !pUrl.value) pUrl.value = window.location.href.split('?')[0];
  var pRef = document.getElementById("referrer"); if (pRef && !pRef.value && document.referrer) pRef.value = document.referrer;

  var heroSub = $(".hero h1");
  if (heroSub) {
    var camp = (urlParams.get("utm_campaign") || "").toLowerCase();
    var term = (urlParams.get("utm_term") || "").toLowerCase();
    var combined = camp + " " + term;
    if (combined.indexOf("fioul") !== -1) {
      heroSub.textContent = "Remplacez votre chaudière fioul. Prime CEE déduite de votre devis.";
    } else if (combined.indexOf("gaz") !== -1) {
      heroSub.textContent = "Remplacez votre chaudière gaz. Prime CEE déduite de votre devis.";
    } else if (combined.indexOf("aide") !== -1 || combined.indexOf("prime") !== -1) {
      heroSub.textContent = "Vérifiez les aides et votre reste à charge.";
    }
  }

  /* ---- FORMULAIRE ---- */
  var form = $("#qual"); if (!form) return;
  var steps = ["qStep1", "qStep2", "qStep3", "qStep4", "qStep5", "qStep6"];
  var cur = 0;
  var elNow = $("#qNow"), bar = $("#qBar"), barSpan = $("#qBar span"), status = $("#qStatus");
  var answers = {};
  var formStarted = false;

  function setStatus(msg, err) {
    if (!status) return;
    status.textContent = msg;
    status.style.color = err ? "var(--ocre-500)" : "inherit";
    status.classList.toggle("err", !!err);
  }

  function pad(n) { return n < 10 ? "0" + n : n; }

  function show(i, moveFocus) {
    if(!formStarted) {
      formStarted = true;
      dataLayer.push({ event: "form_start" });
    }
    dataLayer.push({ event: "form_step_" + (i + 1) });

    cur = i;
    steps.forEach(function (id, idx) {
      var el = $("#" + id);
      if (el) el.hidden = (idx !== i);
    });
    if (elNow) elNow.textContent = pad(i + 1);
    if (barSpan) barSpan.style.width = ((i + 1) / steps.length) * 100 + "%";
    if (bar) { bar.classList.toggle("full", i === steps.length - 1); bar.setAttribute("aria-valuenow", i + 1); }
    setStatus("");
    
    // l'écran du résultat est la dernière étape
    if (i === steps.length - 1) {
      if (!answers.statut || !answers.chauffage || !answers.logement || !$("#fSurface").value) {
        $("#qReward").hidden = true;
        $("#qRewardFail").hidden = false;
      } else {
        $("#qReward").hidden = false;
        $("#qRewardFail").hidden = true;
        
        var chaufItem = $("#rwdChaufItem");
        if (answers.chauffage === "Électrique") {
            chaufItem.innerHTML = "<span class=\"mono\" style=\"color:var(--ink-500);margin-right:.5rem;\">01</span><b>Votre logement</b> : compatible avec un Système Solaire Combiné";
        } else {
            chaufItem.innerHTML = "<span class=\"mono\" style=\"color:var(--ink-500);margin-right:.5rem;\">01</span><b>Chaudière " + answers.chauffage.toLowerCase() + "</b> : prioritaire pour le remplacement";
        }
        
        var aideTxt = (answers.statut === "Locataire") ? "Information Locataire : Les aides sont versées à votre propriétaire, pas directement à vous. Si vous êtes motivé, on peut vous envoyer un dossier à lui transmettre." : (answers.chauffage === "Électrique") ? "Prime CEE déduite de votre devis, montant confirmé lors de l'étude." : "Prime CEE déduite de votre devis, selon vos revenus : Sabrina calcule avec vous ce qui resterait à payer.";
        $("#rwdAidesTxt").textContent = aideTxt;
        $("#rwdAides").style.display = "list-item";
      }

      var first = $("#btnAppelResultat"); // B1, 10/12 : le focus va à l'appel, pas au champ du nom (le clavier du téléphone cachait le bouton)
      if (first && moveFocus !== false) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) {} }, 360);
    } else if (moveFocus) {
      var s = $("#" + steps[i]);
      var legend = s ? s.querySelector("legend") : null;
      if (legend) setTimeout(function () { try { legend.focus({ preventScroll: true }); } catch (e) {} }, 360);
    }
  }

  function showHorsCible(msg, reason, revenus) {
    steps.forEach(function (id) { var el = document.getElementById(id); if(el) el.hidden = true; });
    var top = document.querySelector(".qual-top"); if(top) top.hidden = true;
    var out = document.getElementById("qHorsCible");
    if(out) {
      var m = document.getElementById("hcMsg");
      if(m && msg) m.textContent = msg;
      var ti = document.getElementById("hcTitre");
      if (ti) ti.innerHTML = revenus ? 'Votre foyer <span class="it">ne correspond pas à notre offre.</span>' : 'Votre profil <span class="it">ne correspond pas.</span>';
      var fr = document.getElementById("hcRenov"); if (fr) fr.hidden = !revenus;
      var bi = document.getElementById("btnRevIdf"); if (bi) bi.hidden = !(revenus && !revIdf);
      out.hidden = false; 
      try { out.focus({ preventScroll: true }); } catch (e) {}
    }
    if (revenus) return; // les revenus ne partent dans aucun événement (promesse de l'étape 5)
    dataLayer.push({ event: "lead_hors_cible", reason: reason || answers.logement || answers.statut || answers.chauffage });
  }

  /* ---- étape 5 : revenus (E5 du 10/12) ----
     Plafonds MaPrimeRénov' 2026 du revenu fiscal de référence, parcours par geste, par nombre de personnes (1 à 5) :
     [bleu, jaune, violet]. Source : service-public.gouv.fr/particuliers/vosdroits/F35083 (vérifiée le 01/09/2026).
     17/12 : bleu, jaune et violet passent au résultat ; « Je ne sais pas » aussi (Sabrina
     vérifie au téléphone) ; seul rose s'arrête sur France Rénov'. Depuis le 11/12, la prime CEE des revenus
     intermédiaires reprend les plafonds violets de MaPrimeRénov' (JeChange, arrêté du 8/12/2026). Pour « 5 ou plus »,
     les montants affichés sont ceux de 5 personnes : chaque personne en plus relève le plafond violet (+ 9 357 € hors
     Île-de-France, + 12 257 € en Île-de-France), donc aucune tranche n'arrête. Aucune de ces réponses ne part dans un
     événement d'analyse. */
  var PLAF = {
    hors: [[17363, 22259, 31185], [25393, 32553, 45842], [30540, 39148, 55196], [35676, 45735, 64550], [40835, 52348, 73907]],
    idf:  [[24031, 29253, 40851], [35270, 42933, 60051], [42357, 51564, 71846], [49455, 60208, 84562], [56580, 68877, 96817]]
  };
  var COUL = ["bleu", "jaune", "violet", "rose"];
  var revIdf = false, revKey = "";
  function eur(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") + "\u00a0€"; }
  function foyerIdx() { var v = answers.foyer; return v ? Math.min(5, parseInt(v, 10)) - 1 : -1; }
  function renderRevenus() {
    var i = foyerIdx(), bloc = $("#revBloc");
    if (!bloc) return;
    if (i < 0) { bloc.hidden = true; return; }
    bloc.hidden = false;
    var key = (revIdf ? "idf" : "hors") + i;
    if (key !== revKey) { // les montants changent : une tranche déjà cochée ne veut plus rien dire
      revKey = key;
      var c = form.querySelector("input[name=revenus]:checked");
      if (c && c.getAttribute("data-tranche") !== "nsp") c.checked = false;
    }
    var p = PLAF[revIdf ? "idf" : "hors"][i];
    var txt = ["Jusqu'à " + eur(p[0]), "De " + eur(p[0] + 1) + " à " + eur(p[1]), "De " + eur(p[1] + 1) + " à " + eur(p[2]), "Plus de " + eur(p[2])];
    var lieu = revIdf ? "maison en Île-de-France" : "maison hors Île-de-France";
    var pers = answers.foyer === "5 ou plus" ? "5 personnes ou plus" : (i + 1) + (i ? " personnes" : " personne");
    $$("#revOpts input[name=revenus]").forEach(function (r) {
      var k = r.getAttribute("data-tranche");
      if (k === "nsp") return;
      k = parseInt(k, 10);
      r.nextElementSibling.textContent = txt[k];
      r.value = COUL[k] + " : " + txt[k] + " (" + pers + ", " + lieu + ")";
    });
    var ctx = $("#revCtx"); if (ctx) ctx.textContent = "Montants pour " + pers + ", " + lieu + ".";
    var b = $("#btnIdf"); if (b) b.textContent = revIdf ? "Maison hors Île-de-France ? Voir les autres montants" : "Maison en Île-de-France ? Voir les montants d'Île-de-France";
  }
  var btnIdf = $("#btnIdf");
  if (btnIdf) btnIdf.addEventListener("click", function () { revIdf = !revIdf; renderRevenus(); });
  function revenusArrete() {
    var r = form.querySelector("input[name=revenus]:checked");
    if (!r) return false;
    var k = r.getAttribute("data-tranche");
    if (k === "nsp") return false;
    k = parseInt(k, 10);
    return answers.foyer === "5 ou plus" ? false : k === 3;
  }
  var btnRevIdf = $("#btnRevIdf");
  if (btnRevIdf) btnRevIdf.addEventListener("click", function () {
    revIdf = true; renderRevenus();
    var out = $("#qHorsCible"); if (out) out.hidden = true;
    var top = document.querySelector(".qual-top"); if (top) top.hidden = false;
    show(4, true);
  });


  function showSsc() {
    steps.forEach(function (id) { var el = document.getElementById(id); if(el) el.hidden = true; });
    var top = document.querySelector(".qual-top"); if(top) top.hidden = true;
    var ssc = document.getElementById("qSsc");
    if(ssc) { ssc.hidden = false; try { ssc.focus({ preventScroll: true }); } catch (e) {} }
  }

  

  var btnContinueSsc = document.getElementById("btnContinueSsc");
  if(btnContinueSsc) {
    btnContinueSsc.addEventListener("click", function() {
      var ssc = document.getElementById("qSsc"); if(ssc) ssc.hidden = true;
      var top = document.querySelector(".qual-top"); if(top) top.hidden = false;
      show(2, true);
    });
  }

  // clicks
  form.addEventListener("click", function (e) {
    var b = e.target.closest("[data-back]"); 
    if (b) { 
      // Si on est sur l'écran SSC et qu'on fait retour
      var ssc = b.closest("#qSsc");
      if (ssc) {
        ssc.hidden = true;
        var top = document.querySelector(".qual-top"); if(top) top.hidden = false;
        show(1, true);
        return;
      }
      show(Math.max(0, cur - 1), true); 
      return; 
    }
    
    var n = e.target.closest("[data-next]"); 
    if (n) {
      var step = n.closest(".qstep");
      var fields = step.querySelectorAll("input[required], select[required]");
      for (var i = 0; i < fields.length; i++) {
        if (!fields[i].checkValidity()) {
          fields[i].reportValidity();
          var box = fields[i].closest(".field, label");
          if (box) { box.classList.add("shake"); setTimeout(function(bx){return function(){bx.classList.remove("shake")}}(box), 400); }
          return;
        }
      }
      // 04/12 (Madina, question 8) : une maison de moins de 90 m2, ou construite il y a moins de 15 ans,
      // s'arrete ici, avant le numero de telephone
      if (step.id === "qStep4") {
        if (parseInt($("#fSurface").value, 10) < 90) { showHorsCible("Nos installateurs partenaires interviennent sur des maisons de 90 m² habitables ou plus.", "surface_moins_90"); return; }
        if (answers.anciennete === "Moins de 15 ans") { showHorsCible("Nos installateurs partenaires interviennent sur des maisons construites il y a plus de 15 ans.", "maison_moins_15_ans"); return; }
      }
      if (step.id === "qStep5" && revenusArrete()) {
        showHorsCible("Nos installateurs partenaires prennent les foyers aux revenus très modestes, modestes et intermédiaires.", "revenus", true);
        return;
      }
      show(Math.min(steps.length - 1, cur + 1), true);
    }
  });

  // Radios
  $$("input[type=radio]", form).forEach(function (r) {
    r.addEventListener("change", function () {
      answers[r.name] = r.value;
      if (r.name === "foyer") renderRevenus();
      
      if (r.name === "statut") {
        // 07/10 : un locataire suit la même fiche que le propriétaire (demande de Madina : il faut tous les avoir au téléphone)
        setTimeout(function () { show(1, true); }, 240);
      }

      if (r.name === "chauffage") {
        if (answers.chauffage === "Autre") {
          setTimeout(function() { showHorsCible("Malheureusement, au vu de vos réponses, vous ne remplissez pas les conditions d'éligibilité pour cette aide.", "chauffage_autre"); }, 240);
        } else {
          setTimeout(function () { show(2, true); }, 240);
        }
      }

      if (r.name === "logement") {
        if (answers.logement === "Appartement") {
          setTimeout(function() { showHorsCible("La pompe à chaleur air/eau nécessite l'installation d'une unité extérieure encombrante et est très rarement compatible ou autorisée en appartement.", "appartement"); }, 240);
        } else {
          setTimeout(function () { show(3, true); }, 240);
        }
      }

      
    });
  });

  /* ---- quick-start depuis le hero : pré-sélectionne le statut (restauré de b703122, 3 statuts) ---- */
  $$("[data-qs]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-qs");
      var radio = form.querySelector('input[name="statut"][value="' + v + '"]');
      if (radio) { radio.checked = true; answers.statut = v; }
      ["qSsc", "qHorsCible"].forEach(function (id) { var el = document.getElementById(id); if (el) el.hidden = true; });
      var top = document.querySelector(".qual-top"); if (top) top.hidden = false;
      show(1, false);
      if (formSec) formSec.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      var legend = $("#qStep2 legend");
      if (legend) setTimeout(function () { try { legend.focus({ preventScroll: true }); } catch (e) {} }, reduce ? 0 : 600);
    });
  });

  // Validation Surface : au-dela de 250 m2, le message laisse une porte de sortie (le telephone).
  // En dessous de 90 m2, le test s'arrete au clic sur Suivant (Madina, 04/12, question 8 : « on les arrete »).
  var fSurf = $("#fSurface");
  var surfErr = $("#surfErr");
  if(fSurf) fSurf.addEventListener("input", function() {
    var v = parseInt(this.value, 10);
    if (v > 250) {
      this.setCustomValidity("Au-delà de 250 m², votre projet demande une étude à part : appelez-nous.");
      this.setAttribute("aria-invalid", "true");
      if (surfErr) surfErr.innerHTML = "Au-delà de <strong>250 m²</strong> habitables, votre projet demande une étude à part : appelez-nous au <a href='tel:+33780948205' style='color:inherit;text-decoration:underline;'>07 80 94 82 05</a>.";
    } else {
      this.setCustomValidity("");
      this.removeAttribute("aria-invalid");
      if (surfErr) surfErr.textContent = "";
    }
  });

  /* ---- masque téléphone +33 ---- */
  var tel = $("#tel");
  if (tel) tel.addEventListener("input", function () {
    var d = tel.value.replace(/\D/g, "").replace(/^0/, "").slice(0, 9);
    tel.value = d ? d.charAt(0) + (d.slice(1).match(/.{1,2}/g) || []).map(function (p) { return " " + p; }).join("") : "";
  });

  /* ---- BAN autocomplete ---- */
  var ban = $("#ban"), banList = $("#banList"), banTimer, banIdx = -1, banItems = [];
  function closeBan() {
    if (!banList) return;
    banList.hidden = true; banList.innerHTML = ""; banIdx = -1; banItems = [];
    if (ban) { ban.setAttribute("aria-expanded", "false"); ban.removeAttribute("aria-activedescendant"); }
  }
  function markActive(divs) {
    divs.forEach(function (x, i) { x.classList.toggle("act", i === banIdx); x.setAttribute("aria-selected", i === banIdx ? "true" : "false"); });
    if (divs[banIdx]) ban.setAttribute("aria-activedescendant", divs[banIdx].id);
  }
  if (ban) {
    ban.addEventListener("input", function () {
      var q = ban.value.trim(); clearTimeout(banTimer);
      if (q.length < 3) { closeBan(); return; }
      banTimer = setTimeout(function () {
        fetch("https://api-adresse.data.gouv.fr/search/?q=" + encodeURIComponent(q) + "&limit=5&autocomplete=1")
          .then(function (r) { return r.json(); })
          .then(function (j) {
            banItems = (j.features || []);
            if (!banItems.length) { closeBan(); return; }
            banList.innerHTML = banItems.map(function (f, i) {
              var p = f.properties;
              return '<div role="option" id="ban-opt-' + i + '" aria-selected="false" data-i="' + i + '"><b>' + p.label + '</b><div class="ctx">' + (p.context || "") + '</div></div>';
            }).join("");
            banList.hidden = false; banIdx = -1;
            ban.setAttribute("aria-expanded", "true");
          }).catch(closeBan);
      }, 220);
    });
    banList.addEventListener("click", function (e) {
      var d = e.target.closest("[data-i]"); if (!d) return;
      ban.value = banItems[+d.getAttribute("data-i")].properties.label; closeBan();
    });
    ban.addEventListener("keydown", function (e) {
      if (banList.hidden) return;
      var divs = $$("div[data-i]", banList);
      if (e.key === "ArrowDown") { e.preventDefault(); banIdx = Math.min(divs.length - 1, banIdx + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); banIdx = Math.max(0, banIdx - 1); }
      else if (e.key === "Enter" && banIdx >= 0) { e.preventDefault(); divs[banIdx].click(); return; }
      else if (e.key === "Escape") { closeBan(); return; } else return;
      markActive(divs);
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".ban")) closeBan(); });
  }

  /* ---- submit ---- */
  // 07/10 (demande de Madina) : un seul parcours, par téléphone, pour tous les statuts.
  // L'offre « email seulement » et le dossier locataire envoyé par email sont retirés.
  var isSubmitting = false;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (isSubmitting) return;

    if (form.action.indexOf("__FORMSPREE_ID__") !== -1) { setStatus("Configurez Formspree (remplacez __FORMSPREE_ID__).", true); return; }

    var visibleFieldset = document.querySelector(".qstep:not([hidden])");
    var fields = visibleFieldset ? $$("input[required], select[required]", visibleFieldset) : [];
    for (var i = 0; i < fields.length; i++) {
      if (!fields[i].checkValidity()) {
        var f = fields[i], box = f.closest(".field, label");
        f.reportValidity();
        if (box) { box.classList.add("shake"); setTimeout(function () { box.classList.remove("shake"); }, 400); }
        return;
      }
    }
    if (!/^[1-9](\s?\d){8}$/.test(tel.value)) { tel.closest(".field").classList.add("shake"); setTimeout(function () { tel.closest(".field").classList.remove("shake"); }, 400); setStatus("Numéro de téléphone invalide.", true); return; }

    // 27/10 : le formulaire du 26/10 portait un numéro non attribué. Avant le premier envoi, on montre le
    // numéro tel qu'il sera rappelé ; un second appui sur le bouton le confirme. Un numéro modifié redemande.
    if (tel.dataset.confirme !== tel.value) {
      tel.dataset.confirme = tel.value;
      var telLu = ("0" + tel.value.replace(/\D/g, "").replace(/^0/, "")).replace(/(\d{2})(?=\d)/g, "$1 ");
      setStatus("Nous vous rappellerons au " + telLu + ". Si c'est bien votre numéro, appuyez de nouveau sur « Recevoir mon estimation » ; sinon, corrigez-le.", false);
      dataLayer.push({ event: "tel_confirmation_demandee" });
      try { tel.focus(); } catch (e3) {}
      return;
    }

    var btn = $(".qsubmit", visibleFieldset || form); var orig = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "Envoi…"; }
    isSubmitting = true;

    // Normalisation téléphone en format E.164
    var rawTel = tel.value.replace(/\D/g, "");
    if (rawTel.startsWith("0")) rawTel = rawTel.slice(1);

    var fd = new FormData(form);
    fd.set("telephone", "+33" + rawTel);

    // Art. R223-4 c. consommation : horodater la demande du consommateur.
    // C'est la justification de « la réalité de la demande d'information », à archiver 3 ans.
    fd.set("demande_horodatage", new Date().toISOString());

    fetch(form.action, { method: "POST", body: fd, headers: { Accept: "application/json" } })
      .then(function (r) {
        if (r.ok) {
          steps.forEach(function (id) { $("#" + id).hidden = true; });
          $(".qual-top", form).hidden = true;
          var ok = $("#qSuccess"); ok.hidden = false;
          try { ok.focus({ preventScroll: true }); } catch (e2) {}

          // Un locataire ne peut pas engager les travaux sans son propriétaire : c'est un vrai
          // contact à rappeler, mais pas la conversion que Google Ads doit apprendre à acheter.
          // Événement distinct, pour pouvoir le suivre sans qu'il pilote les enchères.
          var locataire = answers.statut === "Locataire";
          dataLayer.push({ event: locataire ? "lead_locataire" : "form_submit_success",
            lead_canal: "telephone",
            lead_statut: answers.statut || "", lead_chauffage: answers.chauffage || "", lead_logement: answers.logement || "" });

          // 18/12 : Umami ne comptait que les visites. Ce signal compte les tests envoyés et dit de quelle page du site
          // venait la personne (chemin seulement). Aucune donnée personnelle : ni nom, ni téléphone, ni adresse.
          try {
            var depuis = "";
            if (document.referrer.indexOf(location.origin + "/") === 0) depuis = document.referrer.slice(location.origin.length).split("#")[0].split("?")[0];
            if (window.umami && window.umami.track) window.umami.track(locataire ? "test-envoye-locataire" : "test-envoye", { chauffage: answers.chauffage || "", depuis: depuis || "(entree directe)" });
          } catch (e4) {}
        }
        else { setStatus("Une erreur est survenue. Réessayez ou appelez-nous.", true); }
      })
      .catch(function () { setStatus("Connexion impossible. Appelez-nous directement.", true); })
      .finally(function () {
        isSubmitting = false;
        if (btn) { btn.disabled = false; btn.textContent = orig; }
      });
  });

  /* ---- Générateur ICS ---- */
  // 07/10 : l'événement d'agenda reprend le créneau choisi ; sans préférence, 9 h le jour ouvré suivant.
  var btnIcs = $("#btnIcs");
  if (btnIcs) {
    btnIcs.addEventListener("click", function () {
      var d = new Date();
      d.setDate(d.getDate() + 1);
      // Sauter samedi/dimanche
      if (d.getDay() === 6) d.setDate(d.getDate() + 2); // Si samedi -> lundi
      else if (d.getDay() === 0) d.setDate(d.getDate() + 1); // Si dimanche -> lundi

      var sel = $("#fCreneau");
      var m = sel ? /^(\d{1,2})\D+(\d{1,2})/.exec(sel.value) : null;
      var debut = m ? +m[1] : 9, fin = m ? +m[2] : null;
      d.setHours(debut, 0, 0, 0); // heure locale
      var end = fin ? new Date(d.getTime() + (fin - debut) * 3600000) : new Date(d.getTime() + 30 * 60000);

      // format YYYYMMDDTHHMMSSZ (en UTC)
      function fmt(dt) { return dt.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z"; }

      var ics = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//GROUPE ACCORDEUR//NONSGML v1.0//EN\nBEGIN:VEVENT\n";
      ics += "UID:" + Date.now() + "@groupeaccordeur.fr\n";
      ics += "DTSTAMP:" + fmt(new Date()) + "\n";
      ics += "DTSTART:" + fmt(d) + "\n";
      ics += "DTEND:" + fmt(end) + "\n";
      ics += "SUMMARY:Appel d'estimation Groupe Accordeur\n";
      ics += "DESCRIPTION:Un conseiller vous rappelle depuis le 07 80 94 82 05 pour votre estimation" + (fin ? ", entre " + debut + " h et " + fin + " h" : "") + ".\n";
      ics += "END:VEVENT\nEND:VCALENDAR";

      var blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      btnIcs.href = url;
    });
  }

  show(0, false);
})();
