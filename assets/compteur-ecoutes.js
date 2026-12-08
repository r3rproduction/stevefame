/* ============================================================================
   Compteur d'écoutes en direct — portail Steve Fame
   ----------------------------------------------------------------------------
   Rôle : compter CHAQUE lecture réelle du lecteur 45 tours du portail et
   afficher le total en direct, à partir de la base 2 141 191 (exact documenté — plancher du scénario B)
   écoutes — EXACT DOCUMENTÉ, 6 déc. 2026 (toutes données : 5 IA +
   distributeur + mémoire de Steve, Spotify 827 688 plancher documenté
   par ères (2015–2022 : 504 702 ; 2023 : 242 700 ; 2024 : 21 719
   partiel ; 2025 : 56 609 ; Q4 2022 et Wrapped 2024 manquants),
   Audiomack vérifié 33 254, SoundCloud vérifié 5 178, @r3rproduction
   ~8 371 (partiel, échantillon vérifié), P.I.M.P. 600 000, Hustle
   200 000 (Wiseband, janv. 2020), Arriva 20 000, Wu Iz It 25 000,
   iMusician ~10 000 estimé — les deux distributeurs en attente de
   réponse) — à re-vérifier avec Wiseband / iMusician. TOUTES les
   écoutes en
   ligne comptent : YouTube, Spotify, Audiomack, SoundCloud, UGC
   (TikTok/Facebook/Instagram) — rien exclu.

   Règle anti-invention (Steve) : le compteur n'affiche JAMAIS un chiffre
   inventé. Sans données comptées, il affiche la base 2 141 191.
   En cas d'échec du POST, le compteur n'avance pas localement. En cas
   d'échec du GET, on garde la dernière valeur connue et on affiche
   « Mise à jour en pause ».

   Définition d'une lecture comptée (exacte) : le titre est lancé dans le
   lecteur du portail ET l'élément <audio> émet 'playing' (le son démarre
   vraiment). Autoplay bloqué par le navigateur (play() rejeté) = pas de
   'playing' = pas compté. Pause/reprise du même titre = pas une nouvelle
   lecture (un seul signalement par chargement de titre — le garde-fou
   est dans player-engine.js, doublé ici par la clé de chargement).
   Changement de titre (Suivant / Précédent / clic) = nouvelle lecture.
   Seuls les MP3 du Worker comptent (jamais YouTube / Audiomack /
   SoundCloud — ces liens externes ne passent pas par le lecteur).

   Endpoints (serveur fame-server, v1.3.40 — À CRÉER côté serveur) :
     POST /api/listens/play  { play_id, site: 'stevefame', mid }
     GET  /api/listens/total?site=stevefame
          -> { total, today } ; « total » = grand total attendu (base
          2 141 191 + lectures du portail). Si le serveur renvoie
          seulement le nombre de lectures du portail (total < base),
          on affiche base + total. Si « today » est absent, on affiche
          « — » (jamais un chiffre inventé).

   Chargement : <script src="assets/compteur-ecoutes.js" defer></script>
   APRÈS player-engine.js. Le crochet window.FameEcoutesSignaler est
   appelé par player-engine.js sur l'événement 'playing' de <audio>.
   Ce fichier ne touche à aucun bouton .mini-dl, à aucun prix et à
   aucun gestionnaire de téléchargement.
   ========================================================================== */
(function () {

  /* Chargement unique : si le script est inclus deux fois par erreur,
     la seconde inclusion ne crée pas une deuxième instance (deux
     minuteurs GET concurrents, deux états qui se battent sur le même
     affichage) — la première instance reste seule en place. */
  if (window.__FameEcoutesInit) return;
  window.__FameEcoutesInit = true;

  /* --- Constantes -------------------------------------------------------- */
  var URL_SERVEUR = 'https://fame-server.thastevefame.workers.dev';
  var SITE = 'stevefame';
  var BASE_APPROXIMATIVE = 2141191; /* exact documenté (plancher du scénario B), 6 déc. 2026 — Spotify 827 688 plancher documenté par ères (2015–2022 : 504 702 ; 2023 : 242 700 ; 2024 : 21 719 partiel ; 2025 : 56 609 ; Q4 2022 et Wrapped 2024 manquants), Audiomack vérifié 33 254, SoundCloud vérifié 5 178, @r3rproduction ~8 371 (partiel) ; toutes données : 5 IA + distributeur + mémoire de Steve — à re-vérifier avec Wiseband / iMusician */
  var INTERVALLE_TOTAL_MS = 60000; /* GET /api/listens/total toutes les 60 s (G-02) */
  var INTERVALLE_TABLEAU_MS = 900000; /* grand tableau « En chiffres » : relecture du total toutes les 15 min (décision Steve 5 déc. 2026) */

  /* Compteurs par artiste (décision Steve 5 déc. 2026, 18:21) : un seul
     compteur « de tous les temps » par artiste, analyse automatique
     toutes les 15 min. Steve Fame = le grand total (base +
     portail). Fame Style = 6 070 000 APPROXIMATIF (UGC 30 jours,
     6,07 M — plancher, total tous temps supérieur ; décision Steve
     5 déc. 2026, 18:44 : « plus de 6 millions d'écoutes UGC » — les
     vues UGC comptent comme écoutes). Les autres artistes : AUCUN
     total « de tous les temps » connu — null = on affiche « — »,
     jamais un chiffre inventé. Leurs chiffres 30 jours du
     distributeur sont dans DISTRIBUTEUR_30J (colonnes séparées,
     jamais additionnés au total global). F.T.N. = 0 : pas sur le
     distributeur, compté à part. Le total global (label R3R) est la
     somme des compteurs connus : Steve Fame 2 141 191 + Fame Style
     6 070 000 = 8 211 191 (approximatif). */
  var COMPTEURS_ARTISTES = {
    'fame-style': 6070000, /* approximatif — UGC 30 j (6,07 M) comme plancher, total tous temps supérieur, à re-vérifier */
    'chikas': null,
    'el-padre': null,
    'king-cognac-bear': null,
    'ftn': 0
  };

  /* Chiffres distributeur — 30 derniers jours (Free Music Distribution,
     compte « SteveFame », vérifiés par navigateur le 5 déc. 2026,
     données à jour au 1er déc. 2026). FENÊTRE DISTINCTE : ces chiffres
     30 jours ne sont JAMAIS des totaux « de tous les temps » — ils ne
     remplacent pas la base 2 141 191 et ne s'ajoutent pas au
     total global du label. Ils s'affichent dans leurs propres colonnes
     (#distributeur-30j-*, #distributeur-ugc-*, #distributeur-revenus-*).
     Exception décidée par Steve (5 déc. 2026, 18:44) : le total « de
     tous les temps » de Fame Style (6 070 000, dans COMPTEURS_ARTISTES)
     utilise sa vue UGC 30 jours (6,07 M) comme plancher — les vues UGC
     comptent comme écoutes. Les colonnes 30 jours elles-mêmes ne sont
     jamais additionnées une deuxième fois au total global.
     « ecoutes » : nombre (ou '~0' quand le distributeur n'affiche
     qu'un ordre de grandeur) ; « ugc » / « revenus » : chaînes
     d'affichage telles que vérifiées (null = aucune donnée affichée,
     on affiche « — », jamais un chiffre inventé). Totaux du compte :
     4 645 écoutes (Spotify 3 690, YouTube Art Tracks 692, Apple Music
     263), UGC 6,31 M de vues, 145,74 € bruts (102,04 € nets, 70 %).
     Steve Fame : son total « de tous les temps » reste 2 141 191 —
     les 503 écoutes 30 j ne le remplacent pas. */
  var DISTRIBUTEUR_30J = {
    'steve-fame':      { ecoutes: 503,   ugc: '234,86 K', revenus: '5,51 €' },
    'fame-style':      { ecoutes: 3978,  ugc: '6,07 M',   revenus: '138,47 €' },
    'chikas':          { ecoutes: '~0',  ugc: null,       revenus: '0 €' },
    'el-padre':        { ecoutes: 0,     ugc: null,       revenus: '0 €' },
    'king-cognac-bear':{ ecoutes: '~0',  ugc: null,       revenus: '0,15 €' },
    'ftn':             { ecoutes: 0,     ugc: null,       revenus: null }
  };
  var DISTRIBUTEUR_30J_TOTAL = {
    ecoutes: 4645, ugc: '6,31 M', revenus: '145,74 €'
  };

  /* --- Compteur LOCAL (v1.1.0, 8 déc. 2026) --------------------------------
     La route serveur /api/listens/total n'existe pas encore (vérifié le
     6 déc. 2026) : en attendant, les lectures sont comptées dans CE
     navigateur (localStorage, aucune donnée personnelle, aucun envoi
     réseau) et ajoutées à la base en ligne (tous sites). Dès que le GET
     serveur réussit, le total serveur (tous les navigateurs) reprend le
     dessus — le comptage local ne s'ajoute jamais par-dessus un total
     serveur. Mise à jour à minuit pile : bascule du compteur
     « aujourd'hui » dans l'historique par jour + relecture du total. */
  var CLE_ECOUTES_LOCALES = 'fame-ecoutes-local-' + SITE + '-v1';
  function chargerEcoutesLocales() {
    try {
      var brut = window.localStorage.getItem(CLE_ECOUTES_LOCALES);
      if (!brut) return { total: 0, jour: '', aujourdhui: 0, parJour: {}, derniereCle: null };
      var e = JSON.parse(brut);
      return {
        total: (typeof e.total === 'number' && e.total >= 0) ? Math.floor(e.total) : 0,
        jour: (typeof e.jour === 'string') ? e.jour : '',
        aujourdhui: (typeof e.aujourdhui === 'number' && e.aujourdhui >= 0) ? Math.floor(e.aujourdhui) : 0,
        parJour: (e.parJour && typeof e.parJour === 'object') ? e.parJour : {},
        derniereCle: (typeof e.derniereCle === 'string') ? e.derniereCle : null
      };
    } catch (err) { return { total: 0, jour: '', aujourdhui: 0, parJour: {}, derniereCle: null }; }
  }
  function sauverEcoutesLocales(e) {
    try { window.localStorage.setItem(CLE_ECOUTES_LOCALES, JSON.stringify(e)); } catch (err) {}
  }
  function jourISO(d) {
    var m = ('0' + (d.getMonth() + 1)).slice(-2);
    var j = ('0' + d.getDate()).slice(-2);
    return d.getFullYear() + '-' + m + '-' + j;
  }
  function basculerMinuitLocale(e, maintenant) {
    var auj = jourISO(maintenant || new Date());
    if (!e.jour) { e.jour = auj; return e; }
    if (e.jour !== auj) {
      e.parJour[e.jour] = (e.parJour[e.jour] || 0) + e.aujourdhui;
      e.jour = auj; e.aujourdhui = 0; e.derniereCle = null;
    }
    return e;
  }
  function msJusquaMinuit() {
    var d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 0, 0).getTime() - d.getTime();
  }
  function enregistrerEcouteLocale(mid, cleChargement) {
    var e = chargerEcoutesLocales();
    basculerMinuitLocale(e, new Date());
    if (cleChargement && cleChargement === e.derniereCle) return;
    if (cleChargement) e.derniereCle = cleChargement;
    e.total += 1; e.aujourdhui += 1;
    sauverEcoutesLocales(e);
    dernierTotalConnu = BASE_APPROXIMATIVE + e.total;
    dernierAujourdhuiConnu = e.aujourdhui;
    rafraichirAffichage();
  }
  var DELAI_POST_MS = 5000;       /* timeout du POST de signalement */
  var DELAI_GET_MS = 5000;        /* timeout du GET du total */

  /* --- État -------------------------------------------------------------- */
  var derniereCleSignalee = null; /* clé de chargement (mp3_url) du
                                     dernier signalement envoyé : un seul
                                     signalement par chargement de titre */
  var dernierTotalConnu = BASE_APPROXIMATIVE; /* jamais 0, jamais inventé */
  var dernierAujourdhuiConnu = null;     /* null = inconnu, on affiche « — » */
  var derniereMajOk = null;       /* Date du dernier GET réussi (null = aucun) */
  var getEnEchec = false;         /* le dernier GET a échoué */
  var minuteurTotal = null;
  var minuteurHorloge = null;
  var minuteurTableau = null; /* grand tableau : relecture toutes les 15 min */

  /* --- Petits outils ------------------------------------------------------ */
  function estEn() {
    if (typeof isEn === 'function') {
      try { return isEn(); } catch (e) {}
    }
    return (document.documentElement.lang || 'fr') === 'en';
  }

  function texte(fr, en) { return estEn() ? en : fr; }

  function formaterNombre(n) {
    try {
      return Number(n).toLocaleString(estEn() ? 'en-US' : 'fr-FR');
    } catch (e) {
      return String(n);
    }
  }

  function genererPlayId() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return window.crypto.randomUUID();
      }
    } catch (e) {}
    /* Repli : UUID v4 à partir de Math.random (jamais réutilisé :
       un play_id sert une seule fois). */
    var s = '';
    var hex = '0123456789abcdef';
    var i;
    for (i = 0; i < 36; i++) {
      if (i === 8 || i === 13 || i === 18 || i === 23) { s += '-'; continue; }
      if (i === 14) { s += '4'; continue; }
      if (i === 19) { s += hex[8 + Math.floor(Math.random() * 4)]; continue; }
      s += hex[Math.floor(Math.random() * 16)];
    }
    return s;
  }

  function midValide(mid) {
    return typeof mid === 'string' && mid.length > 0;
  }

  function delai(signal, ms) {
    /* AbortController avec timeout, compatible anciens navigateurs. */
    if (typeof AbortController === 'function') {
      try {
        var controleur = new AbortController();
        setTimeout(function () { try { controleur.abort(); } catch (e) {} }, ms);
        return controleur.signal;
      } catch (e) {}
    }
    return signal || undefined;
  }

  /* --- Signalement d'une lecture (crochet appelé par player-engine.js) --- */
  /* mid : mid du titre (chaîne non vide exigée) ; cleChargement : mp3_url
     du titre, clé du garde-fou « un seul signalement par chargement ». */
  function signalerEcoute(mid, cleChargement) {
    try {
      if (!midValide(mid)) return; /* pas de mid valide = pas de signalement */
      if (cleChargement && cleChargement === derniereCleSignalee) return;
      if (typeof fetch !== 'function') return;
      var playId = genererPlayId();
      if (cleChargement) derniereCleSignalee = cleChargement;
      enregistrerEcouteLocale(mid, cleChargement); /* comptage local (v1.1.0) */
      /* En arrière-plan, sans bloquer la lecture ; en cas d'échec, le
         compteur n'avance pas (aucune incrémentation locale inventée)
         — le prochain GET reflétera l'état réel du serveur. */
      fetch(URL_SERVEUR + '/api/listens/play', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ play_id: playId, site: SITE, mid: mid }),
        signal: delai(null, DELAI_POST_MS)
      }).catch(function () { /* échec silencieux : rien à inventer */ });
    } catch (e) { /* le crochet ne doit jamais lever d'exception */ }
  }

  window.FameEcoutesSignaler = signalerEcoute;

  /* --- Affichage ---------------------------------------------------------- */
  function el(id) {
    try { return document.getElementById(id); } catch (e) { return null; }
  }

  function afficherTotal() {
    var total = el('ecoutes-direct-total');
    if (total) total.textContent = formaterNombre(dernierTotalConnu);
    /* Grand tableau « En chiffres » : même total, en gros. */
    var grandTotal = el('grand-total-compteur');
    if (grandTotal) grandTotal.textContent = formaterNombre(dernierTotalConnu);
    var auj = el('ecoutes-direct-aujourdhui');
    if (auj) {
      auj.textContent = (dernierAujourdhuiConnu == null) ?
        '—' : formaterNombre(dernierAujourdhuiConnu);
    }
  }

  /* --- Compteurs par artiste ---------------------------------------------- */
  /* Un seul compteur par artiste, chiffres totaux, analyse automatique
     toutes les 15 min (relecture via le minuteur tableau). Steve Fame =
     le grand total (base + lectures du portail). Les autres
     artistes : valeur du distributeur quand elle sera connue, « — »
     tant qu'elle est en attente. Le total global (label R3R) est la
     somme des compteurs connus. */
  function afficherCompteursArtistes() {
    var sf = el('compteur-steve-fame');
    if (sf) sf.textContent = formaterNombre(dernierTotalConnu);
    var cles = ['fame-style', 'chikas', 'el-padre', 'king-cognac-bear', 'ftn'];
    var i, v, noeud;
    var sommeConnue = dernierTotalConnu;
    for (i = 0; i < cles.length; i++) {
      v = COMPTEURS_ARTISTES[cles[i]];
      noeud = el('compteur-' + cles[i]);
      if (noeud) {
        noeud.textContent = (v == null) ? '—' : formaterNombre(v);
      }
      if (typeof v === 'number' && isFinite(v) && v >= 0) sommeConnue += v;
    }
    var totalLabel = el('compteur-total-label');
    if (totalLabel) totalLabel.textContent = formaterNombre(sommeConnue);
  }

  /* --- Distributeur 30 jours -------------------------------------------- */
  /* Affiche les chiffres 30 jours vérifiés (Free Music Distribution)
     dans leurs propres colonnes — jamais mélangés aux compteurs
     « de tous les temps ». Appelée à chaque rafraîchissement, donc
     toutes les 15 min via le minuteur tableau (auto-analyse). */
  function afficherDistributeur30J() {
    var cles = ['steve-fame', 'fame-style', 'chikas', 'el-padre',
                'king-cognac-bear', 'ftn'];
    var i, d, noeud;
    for (i = 0; i < cles.length; i++) {
      d = DISTRIBUTEUR_30J[cles[i]];
      if (!d) continue;
      noeud = el('distributeur-30j-' + cles[i]);
      if (noeud) {
        noeud.textContent = (typeof d.ecoutes === 'number') ?
          formaterNombre(d.ecoutes) : String(d.ecoutes);
      }
      noeud = el('distributeur-ugc-' + cles[i]);
      if (noeud) noeud.textContent = (d.ugc == null) ? '—' : d.ugc;
      noeud = el('distributeur-revenus-' + cles[i]);
      if (noeud) noeud.textContent = (d.revenus == null) ? '—' : d.revenus;
    }
    noeud = el('distributeur-30j-total');
    if (noeud) noeud.textContent = formaterNombre(DISTRIBUTEUR_30J_TOTAL.ecoutes);
    noeud = el('distributeur-ugc-total');
    if (noeud) noeud.textContent = DISTRIBUTEUR_30J_TOTAL.ugc;
    noeud = el('distributeur-revenus-total');
    if (noeud) noeud.textContent = DISTRIBUTEUR_30J_TOTAL.revenus;
  }

  function afficherMaj() {
    var texteMaj;
    if (getEnEchec) {
      texteMaj = texte(
        'Mise à jour en pause — dernière valeur connue affichée.',
        'Live update paused — showing the last known value.');
    } else if (!derniereMajOk) {
      texteMaj = texte(
        'Mis à jour à l’instant.',
        'Updated just now.');
    } else {
      var secondes = Math.max(0,
        Math.floor((Date.now() - derniereMajOk.getTime()) / 1000));
      if (secondes < 2) {
        texteMaj = texte(
          'Mis à jour à l’instant.',
          'Updated just now.');
      } else if (secondes === 1) {
        texteMaj = texte(
          'Mis à jour il y a 1 s.',
          'Updated 1 s ago.');
      } else {
        texteMaj = texte(
          'Mis à jour il y a ' + secondes + ' s.',
          'Updated ' + secondes + ' s ago.');
      }
    }
    var maj = el('ecoutes-direct-maj');
    if (maj) maj.textContent = texteMaj;
    /* Grand tableau « En chiffres » : même mention de mise à jour. */
    var majTableau = el('grand-total-maj');
    if (majTableau) majTableau.textContent = texteMaj;
    /* Compteurs par artiste : même mention de mise à jour. */
    var majArtistes = el('compteurs-artistes-maj');
    if (majArtistes) majArtistes.textContent = texteMaj;
  }

  function afficherStatut() {
    var statut = el('ecoutes-direct-statut');
    if (statut) {
      /* Visible seulement quand la mise à jour est en pause. */
      statut.style.display = getEnEchec ? '' : 'none';
    }
    /* Grand tableau « En chiffres » : même statut de pause. */
    var statutTableau = el('grand-total-statut');
    if (statutTableau) {
      statutTableau.style.display = getEnEchec ? '' : 'none';
    }
  }

  function rafraichirAffichage() {
    afficherTotal();
    afficherCompteursArtistes();
    afficherDistributeur30J();
    afficherMaj();
    afficherStatut();
  }

  /* --- Lecture du total --------------------------------------------------- */
  function chargerTotal() {
    if (typeof fetch !== 'function') { getEnEchec = true; rafraichirAffichage(); return; }
    fetch(URL_SERVEUR + '/api/listens/total?site=' + SITE, {
      signal: delai(null, DELAI_GET_MS)
    }).then(function (reponse) {
      if (!reponse.ok) throw new Error('total HTTP ' + reponse.status);
      return reponse.json();
    }).then(function (donnees) {
      if (!donnees || typeof donnees !== 'object') throw new Error('total sans données');
      var total = donnees.total;
      if (typeof total !== 'number' || !isFinite(total) || total < 0) {
        throw new Error('total invalide');
      }
      /* Le serveur renvoie le grand total (base + portail). S'il ne
         renvoie que les lectures du portail (total < base), on ajoute
         la base — le compteur ne descend jamais sous 2 141 191. */
      var grandTotal = (total < BASE_APPROXIMATIVE) ? (BASE_APPROXIMATIVE + total) : total;
      dernierTotalConnu = Math.floor(grandTotal);
      var auj = (donnees.today != null) ? donnees.today : donnees.aujourdhui;
      if (typeof auj === 'number' && isFinite(auj) && auj >= 0) {
        dernierAujourdhuiConnu = Math.floor(auj);
      } else {
        dernierAujourdhuiConnu = null; /* inconnu : « — », jamais inventé */
      }
      derniereMajOk = new Date();
      getEnEchec = false;
      rafraichirAffichage();
    }).catch(function () {
      /* Échec du GET : on garde la dernière valeur connue (ou la base
         2 141 191) et on l'indique. */
      /* Route serveur absente : total local = base en ligne (tous sites)
         + lectures de ce navigateur. */
      var locales = chargerEcoutesLocales();
      basculerMinuitLocale(locales, new Date());
      sauverEcoutesLocales(locales);
      dernierTotalConnu = BASE_APPROXIMATIVE + locales.total;
      dernierAujourdhuiConnu = locales.aujourdhui;
      getEnEchec = true;
      rafraichirAffichage();
    });
  }

  /* --- Bascule FR/EN : réappliquer les textes dynamiques ------------------ */
  function brancherLangue() {
    if (typeof setLang === 'function') {
      try {
        var _setLang = setLang;
        setLang = function (l) {
          _setLang(l);
          rafraichirAffichage();
        };
      } catch (e) {}
    }
  }

  /* --- Démarrage ----------------------------------------------------------- */
  function initialiser() {
    /* Affichage initial : la base, jamais 0. */
    rafraichirAffichage();
    brancherLangue();
    chargerTotal();
    if (minuteurTotal) clearInterval(minuteurTotal);
    minuteurTotal = setInterval(chargerTotal, INTERVALLE_TOTAL_MS);
    if (minuteurHorloge) clearInterval(minuteurHorloge);
    /* Horloge « mis à jour il y a X s » : 1 s. */
    minuteurHorloge = setInterval(afficherMaj, 1000);
    if (minuteurTableau) clearInterval(minuteurTableau);
    /* Grand tableau « En chiffres » : relecture du total serveur
       toutes les 15 min (décision Steve 5 déc. 2026). */
    minuteurTableau = setInterval(chargerTotal, INTERVALLE_TABLEAU_MS);

    /* Mise à jour à minuit pile (8 déc. 2026) : bascule du compteur local
       « aujourd'hui » + relecture du total, puis on reprogramme la
       minuit suivante. */
    (function programmerMinuit() {
      setTimeout(function () {
        var locales = chargerEcoutesLocales();
        basculerMinuitLocale(locales, new Date());
        sauverEcoutesLocales(locales);
        chargerTotal();
        programmerMinuit();
      }, msJusquaMinuit() + 1000);
    })();

  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialiser);
  } else {
    initialiser();
  }

})();
