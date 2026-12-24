/* Visites guidées : un clic sur une fonction ouvre une petite démonstration animée, étape par étape. */
(function(){
  if (typeof HTMLDialogElement === "undefined") return;

  /* ====== CONTENU À MODIFIER ======
     Chaque fonction a des étapes. Dans "v" (la fausse fenêtre) on peut mettre :
     {row:"Libellé", val:"Valeur", hl:true, sum:true}  une ligne
     {search:"gol", found:"GOLF"}                     une recherche qui se tape toute seule
     {chips:["Caisse","Banque"], sel:1}               des choix, dont un sélectionné
     {btn:"Valider"}                                  un bouton
     {ok:"Texte"}                                     une confirmation
     {stats:[["Titre","Valeur"], ...]}                des chiffres clés                      */
  var FEATURES = {
    "Factures et règlements": {
      title: "Facturer et encaisser", bar: ["Nouvelle vente", ""],
      steps: [
        { t: "Choisissez le client", d: "Tapez les premières lettres : la liste se filtre tout de suite, même avec des centaines de clients.",
          v: [{search:"gol", found:"GOLF"}, {row:"GOLF", val:"Client", hl:true}] },
        { t: "Ajoutez vos articles", d: "Quantité, prix et TVA : les totaux se calculent seuls.",
          v: [{row:"Article A · 10 × 50 000", val:"500 000"}, {row:"Article B · 5 × 100 000", val:"500 000"}, {row:"Total HT", val:"1 000 000 Ar"}, {row:"TVA 20 %", val:"200 000 Ar"}, {row:"Total TTC", val:"1 200 000 Ar", sum:true}] },
        { t: "Validez : l'écriture se fait toute seule", d: "Plus besoin de saisir la comptabilité à la main. Exemple d'écriture générée.",
          v: [{btn:"Valider la facture"}, {row:"Débit · Clients", val:"1 200 000"}, {row:"Crédit · Ventes", val:"1 000 000"}, {row:"Crédit · TVA collectée", val:"200 000"}, {ok:"Écriture équilibrée"}] },
        { t: "Enregistrez le règlement", d: "Caisse, banque ou Mobile Money : le solde du client se met à jour.",
          v: [{chips:["Caisse","Banque","Mobile Money"], sel:2}, {row:"Reste dû", val:"1 200 000 → 0 Ar", hl:true}, {ok:"Facture soldée"}] }
      ]
    },
    "Comptabilité PCG 2005": {
      title: "De la saisie aux états financiers", bar: ["Comptabilité", "PCG 2005"],
      steps: [
        { t: "Chaque opération crée une écriture", d: "Ventes, achats, règlements et stock alimentent le journal automatiquement.",
          v: [{row:"Journal des ventes", val:"Facture V-0001"}, {row:"Journal des achats", val:"Facture A-0001"}, {row:"Journal de trésorerie", val:"Règlement R-0001"}] },
        { t: "Le grand livre classe par compte", d: "Retrouvez tous les mouvements d'un compte, avec son solde à chaque ligne.",
          v: [{row:"Compte Clients", val:"1 200 000 Dr"}, {row:"Compte Ventes", val:"1 000 000 Cr"}, {row:"Compte TVA collectée", val:"200 000 Cr"}] },
        { t: "La balance vérifie l'équilibre", d: "Le total des débits doit être égal au total des crédits.",
          v: [{row:"Total débit", val:"2 750 000 Ar"}, {row:"Total crédit", val:"2 750 000 Ar"}, {ok:"Débit = crédit"}] },
        { t: "Bilan, résultat et export Excel", d: "Les états financiers se calculent à partir des écritures, et s'exportent en un clic.",
          v: [{row:"Bilan", val:"Prêt", hl:true}, {row:"Compte de résultat", val:"Prêt", hl:true}, {btn:"Exporter vers Excel"}] }
      ]
    },
    "Stocks": {
      title: "Suivre vos stocks au CUMP", bar: ["Stocks", "Articles"],
      steps: [
        { t: "Créez vos articles", d: "Un nom, une unité, un prix : c'est tout ce qu'il faut pour commencer.",
          v: [{row:"Article", val:"Ciment 50 kg"}, {row:"Unité", val:"sac"}, {row:"Stock initial", val:"0"}] },
        { t: "Un achat entre en stock", d: "À chaque entrée, le coût unitaire moyen pondéré (CUMP) est recalculé.",
          v: [{row:"Achat 1 · 10 sacs × 5 000", val:"50 000"}, {row:"Achat 2 · 10 sacs × 6 000", val:"60 000"}, {row:"CUMP recalculé", val:"5 500 Ar", hl:true}] },
        { t: "Une vente sort au CUMP", d: "La sortie de stock est valorisée au coût moyen, sans calcul de votre part.",
          v: [{row:"Vente · 5 sacs", val:"-5"}, {row:"Sortie valorisée · 5 × 5 500", val:"27 500 Ar"}, {row:"Reste en stock", val:"15 sacs", sum:true}] },
        { t: "La valeur du stock reste à jour", d: "Retrouvez-la sur le tableau de bord et dans le bilan.",
          v: [{stats:[["Quantité","15 sacs"],["Valeur du stock","82 500 Ar"]]}, {ok:"Stock cohérent avec la comptabilité"}] }
      ]
    },
    "Trésorerie": {
      title: "Caisse, banque et Mobile Money", bar: ["Trésorerie", ""],
      steps: [
        { t: "Un compte par moyen de paiement", d: "Suivez séparément votre caisse, vos comptes bancaires et vos portefeuilles Mobile Money.",
          v: [{stats:[["Caisse","250 000"],["Banque","0"],["Mobile Money","0"]]}] },
        { t: "Choisissez le compte au règlement", d: "À chaque encaissement ou paiement, indiquez par où l'argent est passé.",
          v: [{row:"Règlement client", val:"300 000 Ar"}, {chips:["Caisse","Banque","Mobile Money"], sel:1}] },
        { t: "Les soldes restent à jour", d: "Chaque compte affiche son solde immédiatement, sans rapprochement manuel.",
          v: [{stats:[["Caisse","250 000"],["Banque","300 000"],["Mobile Money","0"]]}, {ok:"Règlement enregistré"}] }
      ]
    },
    "Contrôles automatiques": {
      title: "Vérifiez votre comptabilité en un clic", bar: ["Contrôles", ""],
      steps: [
        { t: "Lancez les contrôles", d: "Un seul bouton lance toutes les vérifications sur votre comptabilité.",
          v: [{btn:"Actualiser les contrôles"}, {row:"Vérifications en cours…", val:"12"}] },
        { t: "Douze vérifications automatiques", d: "Équilibre, numérotation, doublons, TVA : chaque anomalie est expliquée.",
          v: [{ok:"Balance générale équilibrée"}, {ok:"Numérotation sans trou"}, {ok:"Aucun doublon détecté"}, {row:"Situation de TVA", val:"0 Ar à décaisser"}] },
        { t: "Le résultat en un coup d'œil", d: "Erreurs, alertes et contrôles conformes sont comptés pour vous.",
          v: [{stats:[["Erreurs","0"],["Alertes","0"],["Conformes","12"]]}, {ok:"Aucune anomalie détectée"}] }
      ]
    },
    "Clôture d'exercice": {
      title: "Clôturer l'exercice pas à pas", bar: ["Clôture", "Exercice"],
      steps: [
        { t: "Comptez votre stock", d: "Saisissez les quantités réellement comptées : l'écart avec le stock théorique est calculé.",
          v: [{row:"Stock théorique", val:"15 sacs"}, {row:"Stock compté", val:"14 sacs"}, {row:"Écart constaté", val:"-1 sac", hl:true}] },
        { t: "Passez les régularisations", d: "Les opérations qui concernent plusieurs exercices sont rattachées à la bonne période.",
          v: [{row:"Factures non parvenues", val:"Charges"}, {row:"Factures à établir", val:"Produits"}, {row:"Charges constatées d'avance", val:"Report"}, {row:"Produits constatés d'avance", val:"Report"}] },
        { t: "Clôturez : le résultat est calculé", d: "Les comptes de gestion sont soldés et le résultat passe au bilan.",
          v: [{btn:"Clôturer l'exercice"}, {row:"Comptes de gestion", val:"Soldés"}, {row:"Résultat de l'exercice", val:"Au bilan", hl:true}, {ok:"Exercice clôturé"}] },
        { t: "Le nouvel exercice s'ouvre", d: "Les soldes du bilan sont reportés : vous pouvez continuer sans interruption.",
          v: [{row:"Soldes du bilan", val:"Reportés"}, {row:"Nouvelle période", val:"Créée"}, {ok:"Prêt pour le nouvel exercice"}] }
      ]
    },
    "Production": {
      title: "Fabriquer et connaître son coût de revient", bar: ["Production", "Ordre de fabrication"],
      steps: [
        { t: "Activez la Production", d: "Dans Paramètres, section Activités : un interrupteur. Le commerce reste exactement comme avant.",
          v: [{row:"Activité Production", val:"Activée", hl:true}, {ok:"Volet Production disponible"}] },
        { t: "Choisissez vos matières", d: "Tapez le nom de la matière : elle sort du stock au coût moyen pondéré, le montant se calcule seul.",
          v: [{search:"far", found:"FARINE"}, {row:"Farine · 100 kg × 2 000", val:"200 000"}, {row:"Sucre · 40 kg × 3 000", val:"120 000"}] },
        { t: "Ajoutez les autres charges", d: "Main-d'œuvre, énergie, frais généraux : saisissez un montant pour chaque ligne.",
          v: [{row:"Main-d'œuvre", val:"150 000"}, {row:"Électricité", val:"30 000"}, {row:"Coût total de production", val:"500 000 Ar", sum:true}] },
        { t: "Tapez la quantité produite", d: "Le coût de production unitaire se déduit tout seul : coût total divisé par la quantité.",
          v: [{row:"Quantité produite", val:"400 pains"}, {row:"Coût unitaire", val:"1 250 Ar", hl:true}, {btn:"Valider l'ordre"}, {ok:"Stock et écriture mis à jour"}] },
        { t: "L'analyse se fait automatiquement", d: "Coût par nature de charge, par produit, marge : rien à ressaisir.",
          v: [{stats:[["Matières","64 %"],["Main-d'œuvre","30 %"],["Énergie","6 %"]]}, {ok:"Concordance avec la comptabilité"}] }
      ]
    },
    "Prestations de services": {
      title: "Vendre des prestations et mesurer la marge", bar: ["Prestations", "Catalogue"],
      steps: [
        { t: "Créez votre catalogue", d: "Une prestation est un article sans stock : nom, unité (forfait, heure) et prix.",
          v: [{row:"Prestation", val:"Installation"}, {row:"Unité", val:"forfait"}, {row:"Prix", val:"150 000 Ar"}] },
        { t: "Facturez comme d'habitude", d: "La facture de vente se fait normalement ; la vente est classée en prestations de services.",
          v: [{search:"ins", found:"Installation"}, {row:"Installation · 2 × 150 000", val:"300 000"}, {btn:"Valider la facture"}] },
        { t: "Rattachez vos frais", d: "Déplacement, sous-traitance, fournitures : rattachez un frais à la prestation, depuis une facture d'achat ou en saisie libre.",
          v: [{row:"Déplacement", val:"40 000"}, {row:"Sous-traitance", val:"60 000"}, {row:"Total des frais", val:"100 000 Ar", sum:true}] },
        { t: "Lisez la marge de chaque prestation", d: "Ventes nettes moins frais : la marge et son pourcentage, par année.",
          v: [{stats:[["Ventes","300 000"],["Frais","100 000"],["Marge","67 %"]]}, {ok:"Marge calculée sans saisie supplémentaire"}] }
      ]
    }
  };
  var STEP_MS = 5500;   // durée d'une étape en lecture automatique
  /* ====== FIN DU CONTENU ====== */

  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/></svg>';
  var LENS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function renderMock(feature, step){
    var i = 0, out = '<div class="mk"><div class="mk-bar"><span>' + esc(feature.bar[0]) + '</span><small>' + esc(feature.bar[1]) + '</small></div><div class="mk-body">';
    step.v.forEach(function(it){
      var st = ' style="--i:' + (i++) + '"';
      if (it.search !== undefined) {
        out += '<div class="mk-i mk-search"' + st + '>' + LENS + '<span class="mk-type" style="--n:' + it.search.length + '">' + esc(it.search) + '</span></div>';
      } else if (it.chips) {
        out += '<div class="mk-i mk-chips"' + st + '>' + it.chips.map(function(c,k){ return '<span class="mk-chip' + (k === it.sel ? ' sel' : '') + '">' + esc(c) + '</span>'; }).join("") + '</div>';
      } else if (it.btn) {
        out += '<div class="mk-btn"' + st + '>' + esc(it.btn) + '</div>';
      } else if (it.ok) {
        out += '<div class="mk-i mk-ok"' + st + '>' + CHECK + '<span>' + esc(it.ok) + '</span></div>';
      } else if (it.stats) {
        out += '<div class="mk-i mk-stats"' + st + '>' + it.stats.map(function(s){ return '<div class="mk-stat"><small>' + esc(s[0]) + '</small><b>' + esc(s[1]) + '</b></div>'; }).join("") + '</div>';
      } else {
        out += '<div class="mk-i mk-row' + (it.hl ? ' hl' : '') + (it.sum ? ' sum' : '') + '"' + st + '><span>' + esc(it.row) + '</span><b>' + esc(it.val || "") + '</b></div>';
      }
    });
    return out + '</div></div>';
  }

  /* ---- Fenêtre ---- */
  var dlg = document.createElement("dialog");
  dlg.className = "fx";
  dlg.setAttribute("aria-labelledby", "fx-title");
  dlg.innerHTML =
    '<div class="fx-head"><div><div class="fx-eyebrow">Comment ça marche</div><h3 id="fx-title"></h3></div>' +
    '<button type="button" class="fx-x" aria-label="Fermer">×</button></div>' +
    '<div class="fx-stage" aria-live="polite"></div>' +
    '<div class="fx-text"><div class="fx-count"></div><h4></h4><p></p></div>' +
    '<div class="fx-bar"><button type="button" class="fx-b" data-a="prev">Précédent</button>' +
    '<div class="fx-dots" role="group" aria-label="Étapes"></div>' +
    '<button type="button" class="fx-b" data-a="play"></button>' +
    '<button type="button" class="fx-b main" data-a="next">Suivant</button></div>' +
    '<div class="fx-prog"><i></i></div>';
  document.body.appendChild(dlg);

  var q = function(s){ return dlg.querySelector(s); };
  var feat = null, idx = 0, playing = false, timer = null, lastFocus = null;

  function stopTimer(){ clearTimeout(timer); timer = null; q(".fx-prog").classList.remove("run"); }
  function startTimer(){
    stopTimer();
    if (!playing || reduce) return;
    var bar = q(".fx-prog"); bar.style.setProperty("--fxms", STEP_MS + "ms");
    void bar.offsetWidth; bar.classList.add("run");
    timer = setTimeout(function(){
      if (idx < feat.steps.length - 1) { show(idx + 1); } else { playing = false; syncPlay(); stopTimer(); }
    }, STEP_MS);
  }
  function syncPlay(){ q('[data-a="play"]').textContent = playing ? "Pause" : "Lecture"; }

  function show(n){
    idx = n;
    var step = feat.steps[n], last = feat.steps.length - 1;
    q(".fx-stage").innerHTML = renderMock(feat, step);
    q(".fx-count").textContent = "Étape " + (n + 1) + " sur " + feat.steps.length;
    q(".fx-text h4").textContent = step.t;
    q(".fx-text p").textContent = step.d;
    q('[data-a="prev"]').disabled = n === 0;
    q('[data-a="next"]').textContent = n === last ? "Recommencer" : "Suivant";
    var dots = q(".fx-dots"); dots.innerHTML = "";
    feat.steps.forEach(function(_, k){
      var b = document.createElement("button"); b.type = "button";
      b.setAttribute("aria-label", "Étape " + (k + 1));
      if (k === n) b.setAttribute("aria-current", "true");
      b.addEventListener("click", function(){ playing = false; syncPlay(); stopTimer(); show(k); });
      dots.appendChild(b);
    });
    startTimer();
  }

  function open(name, from){
    feat = FEATURES[name]; if (!feat) return;
    lastFocus = from || null;
    q("#fx-title").textContent = feat.title;
    playing = !reduce; syncPlay();
    show(0);
    if (!dlg.open) dlg.showModal();
  }

  dlg.addEventListener("click", function(e){
    if (e.target === dlg) { dlg.close(); return; }                 // clic sur le fond
    var a = e.target.getAttribute && e.target.getAttribute("data-a");
    if (e.target.classList.contains("fx-x")) { dlg.close(); return; }
    if (a === "next") { playing = false; syncPlay(); stopTimer(); show(idx === feat.steps.length - 1 ? 0 : idx + 1); }
    if (a === "prev") { playing = false; syncPlay(); stopTimer(); show(Math.max(0, idx - 1)); }
    if (a === "play") {
      playing = !playing; syncPlay();
      if (playing && idx === feat.steps.length - 1) show(0); else startTimer();
      if (!playing) stopTimer();
    }
  });
  dlg.addEventListener("keydown", function(e){
    if (e.key === "ArrowRight" && idx < feat.steps.length - 1) { playing = false; syncPlay(); stopTimer(); show(idx + 1); }
    if (e.key === "ArrowLeft" && idx > 0) { playing = false; syncPlay(); stopTimer(); show(idx - 1); }
  });
  dlg.addEventListener("close", function(){ stopTimer(); q(".fx-stage").innerHTML = ""; if (lastFocus && lastFocus.focus) lastFocus.focus(); });

  /* ---- Cartes de fonctions cliquables ---- */
  document.querySelectorAll(".f").forEach(function(card){
    var h = card.querySelector("h3"); if (!h) return;
    var name = h.textContent.trim();
    if (!FEATURES[name]) return;
    card.setAttribute("data-fx", name);
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-label", name + " : voir comment ça marche");
    var hint = document.createElement("span");
    hint.className = "fx-hint";
    hint.innerHTML = "Voir comment ça marche " + ARROW;
    card.appendChild(hint);
    card.addEventListener("click", function(){ open(name, card); });
    card.addEventListener("keydown", function(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(name, card); } });
  });
})();
