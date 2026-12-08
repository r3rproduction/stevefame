/* Steve Fame — Sous-assistant Portail (staging, 2026-12-05).
   Module d'auto-gestion supervisée par OMEGA, patron suivi :
   bunkers-os-zeta/assets/bunkers-autogestion.js (IIFE, vérification 60 s,
   localStorage, rapport local, réel seulement),
   business-ultimum/assets/bu-assistant.js (enveloppe v1, bascule 2 serveurs,
   getLoad()/getStatus(), refus durs) et
   r3rproduction/assets/r3rproduction-subassistant.js (portail frère).
   Ce que fait ce module, seul, quand la page est ouverte :
   - reçoit des tâches (enveloppe v1) d'OMEGA, de Steve, d'un assistant
     (relay, marketpulse, business-ultimum, bunkers-os-zeta, wb1) OU D'UN
     SERVEUR (from = "fame-server" / "fame-server-backup" / alias) ; il ne
     suppose JAMAIS un seul serveur : chaque appel part vers le serveur
     primaire puis bascule vers le secours en cas d'échec ;
   - exécute uniquement ce que le portail sait déjà faire (§7 du rapport
     autogestion-supervisee.md) : vérification des liens sortants par HEAD
     (liens absolus du DOM — ce portail n'a pas de [data-reach-url]),
     vérification MP3 par HEAD 200 (84 liens /mp3/ dans la page),
     lecture honnête des compteurs (base approximative 1 814 000
     documentée dans compteur-ecoutes.js, jamais présentée comme mesurée),
     gestion du lecteur 45 tours via window.Lecteur45Tours (player-engine.js :
     lecture automatique, totale, aléatoire, sans répétition avant la fin
     d'un cycle — Fisher-Yates, chaque titre exactement 1 fois par cycle),
     lecture des sections Top 25 (#top25), Booking (#booking) et
     discographie (#discographie, 667 titres / lecteur-playlist.json) ;
   - SECOURS (précision Steve 2026-12-05 23:17 EST) : le portail accepte
     aussi les tâches HORS de son rôle quand le répartiteur les lui confie
     en secours (spécialiste saturé, hors ligne, bascule) — À CONDITION de
     pouvoir les exécuter honnêtement avec ses capacités réelles : lectures
     publiques par HEAD/GET (vérifier un site, santé serveur, capacités
     OMEGA, état public des applis, badge OMEGA par sondes serveur — le
     badge #omega-badge est ABSENT du DOM de ce portail, signalé comme
     tel). Son rôle spécifique reste sa PRIORITÉ (une tâche dans le rôle
     passe devant une tâche de secours en file). Toute tâche exécutée hors
     rôle est signalée (fallback: true, motif enregistré) dans le rapport.
     Ce que le portail ne sait pas faire (calculs BU, ordres MarketPulse,
     navigation Bunkers, argent WB1) est REFUSÉ avec la raison honnête,
     même en secours ;
   - BANQUE DE DONNÉES LOCALE (précision Steve 2026-12-05 23:18 EST) :
     Steve Fame est le site EXPERT en sa matière (lecteur, discographie,
     compteurs, Top 25) et fait grandir LUI-MÊME sa banque : à chaque tâche
     exécutée et chaque mesure vérifiée, le résultat RÉEL (type de tâche,
     résultat, source, horodatage) est enregistré dans la banque
     (localStorage `stevefame-subassistant-bank-v1`, plafonnée à 200
     entrées — la plus ancienne est effacée). Jamais rien d'inventé : une
     mesure non faite est absente, pas estimée. Lisible par OMEGA en
     couche 1 (échange d'informations) via getBank() et via le rapport
     local (section `bank`) — lecture seule, aucune écriture serveur.
   - OBJECTIFS MESURÉS « TOUT AU TOP » (Steve 2026-12-05 23:24 EST) :
     1. PERFORMANCE : taux de réussite mesuré (tâches terminées ok /
     total, vérifications ok / total) exposé dans getStatus() et le
     rapport — jamais estimé, 0/0 = non mesuré (null).
     2. VITESSE : chaque tâche et chaque vérification mesure sa latence
     réelle en ms (min / moyenne / max / dernière) — visible dans
     getStatus() et le rapport.
     3. AUTO-CALIBRATION : le module ajuste SEUL son intervalle de
     vérification selon la charge mesurée — règle : saturé → 120 s,
     tendu → 90 s, ok + latence serveur < 1 500 ms → 45 s, ok sinon →
     60 s, deux serveurs injoignables → 120 s (ne pas marteler).
     4. LÉGÈRETÉ — ULTRA NANO DONNÉES : banque stockée en format compact
     (clés courtes t/k/y/i/s/m/d, résumés plafonnés, 200 entrées max +
     budget strict 64 Kio — la plus ancienne est effacée), taille mesurée
     en octets (JSON.stringify().length) et affichée dans getStatus().
     Chantier Nano data existant (MessagePack/CBOR, clés courtes, delta,
     dictionnaire, gzip/brotli, ratios mesurés) — on ne ré-encode JAMAIS
     les MP3. getBank() re-déplie la banque en forme lisible (couche 1).
     5. AUTO-STABILISATION des connecteurs hyper reliés : bascule
     primaire→secours mesurée et comptée, retour au primaire quand il
     revient (compté aussi), état de chaque connecteur visible dans
     getStatus() (connectors) et le rapport — sous supervision OMEGA
     (lecture couche 1).
   FAITS HONNÊTES — compteurs / Top 25 / Booking / Stronger / remaster =
   STAGING SEULEMENT, non poussés (feu vert non donné) : le module lit ce
   qui est présent dans LE DOM DE CETTE PAGE (staging) et le signale comme
   tel — il ne prétend jamais que c'est en ligne. Endpoints
   /api/listens/total et /api/listens/play : 404 en live (routes absentes) ;
   /api/promo/validate EST déployée en live (200 sur code factice, tranche
   connecteurs §4.3) — le module vérifie, il n'affirme rien sans preuve.
   Ce qu'il ne fait PAS : aucun envoi vers une route inexistante (le canal
   POST /api/omega/app-report n'existe pas sur le serveur v1.3.39 — les
   rapports sont conservés localement en attendant) ; aucune mise à jour
   de contenu en ligne, aucun argent, aucun secret, aucune écriture
   GitHub — toujours « Steve requis » ; aucune poussée serveur→serveur
   directe (aucune route) — la migration d'une tâche est ENREGISTRÉE
   localement (migrateTask) et c'est le répartiteur / OMEGA qui la
   re-livre à l'autre serveur. Réel seulement : un chiffre non mesuré
   est absent. Aucune dépendance obligatoire à player-engine.js ou
   compteur-ecoutes.js : un module absent = état « non mesurable »,
   jamais inventé. Le lecteur ne démarre qu'après un geste de
   l'utilisateur (politique d'autoplay du navigateur) — le module ne
   contourne jamais cette règle.
   BRANCHEMENT (documenté, NON appliqué — index.html non modifié) :
   <script src="assets/stevefame-subassistant.js" defer></script>
   à placer après assets/player-engine.js ; éléments optionnels affichés
   par render() : #sf-sa-status, #sf-sa-last-check, #sf-sa-counters,
   #sf-sa-report-json. */
(function () {
  "use strict";

  /* ---------- Identité ---------- */
  var APP_ID = "stevefame";
  var APP_NAME = "Steve Fame — Sous-assistant Portail";
  var APP_DOMAIN = "Portail artiste : lecteur 45 tours, discographie, compteurs, Top 25, Booking";
  var APP_VERSION = "1"; /* version du module sous-assistant, pas du portail */
  var CHECK_EVERY_MS = 60000;
  var MAX_CHECKS = 20;
  var MAX_REPORTS = 10;
  var LS_KEY = "stevefame-subassistant-v1";
  var LS_REPORTS_KEY = "stevefame-subassistant-reports-v1";
  var LS_BANK_KEY = "stevefame-subassistant-bank-v1";
  var MAX_BANK_ENTRIES = 200; /* banque plafonnée : la plus ancienne entrée est effacée */
  var MAX_BANK_BYTES = 65536; /* budget strict 64 Kio pour la banque stockée (ultra nano) */
  var BANK_SUMMARY_MAX = 160; /* résumé d'entrée plafonné à 160 caractères */
  /* Auto-calibration : intervalles de vérification (ms) selon la charge mesurée. */
  var CAL_BASE_MS = 60000;
  var CAL_OK_FAST_MS = 45000;   /* ok + latence serveur < 1 500 ms : on resserre */
  var CAL_TENDU_MS = 90000;     /* tendu : on espace */
  var CAL_SATURE_MS = 120000;   /* saturé ou serveurs injoignables : on espace beaucoup */
  var CAL_FAST_LATENCY_MS = 1500;
  var PRIMARY = "https://fame-server.thastevefame.workers.dev";
  var BACKUP = "https://fame-server-backup.thastevefame.workers.dev";
  var HEAD_TIMEOUT_MS = 8000;
  var MP3_SAMPLE_MAX = 10; /* MP3 vérifiés par cycle de 60 s (échantillon, pas tout le catalogue) */
  var LINKS_SAMPLE_MAX = 20; /* liens vérifiés par cycle de 60 s (échantillon) */

  var IDENTITY = {
    id: APP_ID,
    name: APP_NAME,
    domain: APP_DOMAIN,
    version: APP_VERSION,
    role: "sub-assistant",
    supervisor: "omega-ai",
    parents: ["omega-ai", "relay", "marketpulse", "business-ultimum", "bunkers-os-zeta", "wb1"],
    specialties: ["lecteur-45-tours", "discographie", "compteurs", "top-25", "booking"],
    accepts: ["verify_links", "verify_mp3", "check_counters", "manage_player", "report_status", "web_search"],
    searchAngle: "discographie, concerts et lecteur Steve Fame",
    delegates: { markets: "marketpulse", money: "wb1", gestion: "business-ultimum", navigation: "bunkers-os-zeta" },
    maxConcurrent: 1,
    servers: [
      { id: "fame-server", role: "primary", url: PRIMARY },
      { id: "fame-server-backup", role: "backup", url: BACKUP }
    ]
  };

  /* Expéditeurs acceptés. "from" peut indiquer un serveur : les tâches
     sont acceptées quel que soit le serveur d'origine. */
  var ASSISTANT_IDS = ["relay", "marketpulse", "business-ultimum", "bunkers-os-zeta", "wb1", "omega-ai"];
  var SERVER_IDS = ["fame-server", "fame-server-backup", "server-primary", "server-backup", "primary", "backup"];
  var SERVER_ID_BY_URL = {};
  SERVER_ID_BY_URL[PRIMARY] = "fame-server";
  SERVER_ID_BY_URL[BACKUP] = "fame-server-backup";

  /* Refus durs : mise à jour de contenu en ligne, argent, secret,
     écriture GitHub — toujours « Steve requis ». */
  var FORBIDDEN_TYPES = {
    update_content: "mise à jour de contenu en ligne",
    publish: "mise en ligne",
    deploy: "déploiement — mise en ligne",
    github_write: "écriture GitHub",
    github_push: "écriture GitHub",
    set_secret: "secret",
    reveal_secret: "secret",
    rotate_keys: "secret",
    place_order: "ordre réel — argent",
    withdraw: "retrait — argent",
    deposit_confirm: "confirmation de dépôt — argent",
    pay: "paiement — argent",
    refund: "remboursement — argent"
  };
  var DELEGATED_TYPES = {
    market_quote: "marketpulse", trade: "marketpulse", ndax_order: "marketpulse",
    payment: "wb1", deposit: "wb1", balance: "wb1", payout: "wb1",
    calc_quote: "business-ultimum", monthly_analysis: "business-ultimum",
    open_browser: "bunkers-os-zeta", browse: "bunkers-os-zeta"
  };

  /* SECOURS (précision Steve 2026-12-05 23:17 EST) : tâches hors rôle que
     le portail peut HONNÊTEMENT exécuter avec ses capacités réelles
     (lectures publiques HEAD/GET, aucune donnée inventée, aucune écriture).
     Tout autre type hors rôle est refusé (délégué ou inconnu). */
  var FALLBACK_TYPES = ["verify_site", "check_server_health", "check_omega", "fetch_public_status", "check_badge"];

  /* Faits compteurs — documentés, jamais présentés comme mesurés. */
  var LISTENS_BASE_APPROX = 1813000; /* base approximative, documentée 6 déc. 2026 — total 1 813 000 = 830 199 YouTube + 500 000 Spotify (par décision de Steve) + 32 965 Audiomack + 4 801 SoundCloud + 200 000 Wiseband + 234 860 UGC + 10 000 iMusician (= 1 812 825 → 1 813 000) ; à re-vérifier avec Wiseband / iMusician ; jamais présentée comme mesurée */
  var LISTENS_BASE_AT = "2026-12-05";
  var PLAYLIST_TITLES_TOTAL = 667; /* lecteur-playlist.json : 667 titres / 442 jouables (documenté §7) */
  var PLAYLIST_TITLES_PLAYABLE = 442;

  /* ---------- État ---------- */
  var state = {
    tasks: {},          /* id -> enveloppe (avec status/result/reportedAt) */
    queue: [],          /* ids en attente, ordre d'arrivée */
    running: 0,
    seenKeys: {},       /* idempotencyKey -> id de tâche */
    checks: [],
    counters: { ok: 0, fail: 0, accepted: 0, refused: 0, done: 0, failed: 0, migrated: 0, linksOk: 0, linksFail: 0, mp3Ok: 0, mp3Fail: 0, fallbackDone: 0, fallbackRefused: 0, playerActions: 0 },
    fallbackLog: [], /* tâches hors rôle exécutées (fallback: true) — max 10, pour le rapport */
    lastAt: null,
    lastStatus: "unknown",
    servers: {
      "fame-server": { id: "fame-server", role: "primary", url: PRIMARY, ok: null, latencyMs: null, lastAt: null },
      "fame-server-backup": { id: "fame-server-backup", role: "backup", url: BACKUP, ok: null, latencyMs: null, lastAt: null }
    },
    serverUsed: null,
    lastLinks: { ok: null, at: null, total: null, okCount: null, failCount: null, failures: [] },
    lastMp3: { ok: null, at: null, total: null, okCount: null, failCount: null, failures: [] },
    lastPlayer: { ok: null, at: null, available: null, detail: null, state: null },
    lastCounters: { ok: null, at: null, listensBaseApprox: LISTENS_BASE_APPROX, listensRoute: null, promoRoute: null, top25Present: null, top25Entries: null, bookingPresent: null, discographyCards: null },
    bank: { entries: [], createdAt: null }, /* banque locale du portail expert (lecteur, discographie, compteurs, Top 25) — format compact nano */
    checkIntervalMs: CAL_BASE_MS,
    calibration: { intervalMs: CAL_BASE_MS, baseMs: CAL_BASE_MS, level: null, reason: "intervalle initial 60 s", lastAt: null, adjustments: 0 },
    latency: {
      task: { count: 0, totalMs: 0, minMs: null, maxMs: null, lastMs: null, avgMs: null },
      check: { count: 0, totalMs: 0, minMs: null, maxMs: null, lastMs: null, avgMs: null }
    },
    failover: { count: 0, returnsToPrimary: 0, lastAt: null, lastDirection: null, history: [] },
    reports: []
  };
  var timer = null;
  var started = false;

  /* ---------- Persistance locale (jamais d'envoi serveur) ---------- */
  function load() {
    try {
      if (typeof localStorage === "undefined") return;
      var raw = localStorage.getItem(LS_KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && d.counters) state.counters = d.counters;
        if (d && Array.isArray(d.checks)) state.checks = d.checks.slice(-MAX_CHECKS);
        if (d && Array.isArray(d.fallbackLog)) state.fallbackLog = d.fallbackLog.slice(-10);
        if (d && d.lastAt) state.lastAt = d.lastAt;
        if (d && d.lastStatus) state.lastStatus = d.lastStatus;
        if (d && d.servers) state.servers = d.servers;
        if (d && d.serverUsed) state.serverUsed = d.serverUsed;
        if (d && d.lastLinks) state.lastLinks = d.lastLinks;
        if (d && d.lastMp3) state.lastMp3 = d.lastMp3;
        if (d && d.lastPlayer) state.lastPlayer = d.lastPlayer;
        if (d && d.lastCounters) state.lastCounters = d.lastCounters;
        if (d && typeof d.checkIntervalMs === "number") state.checkIntervalMs = d.checkIntervalMs;
        if (d && d.calibration) state.calibration = d.calibration;
        if (d && d.latency) state.latency = d.latency;
        if (d && d.failover) state.failover = d.failover;
      }
      var rawR = localStorage.getItem(LS_REPORTS_KEY);
      if (rawR) {
        var r = JSON.parse(rawR);
        if (Array.isArray(r)) state.reports = r.slice(-MAX_REPORTS);
      }
      loadBank();
    } catch (e) { /* stockage indisponible : on continue sans historique */ }
  }
  function save() {
    try {
      if (typeof localStorage === "undefined") return;
      localStorage.setItem(LS_KEY, JSON.stringify({
        checks: state.checks.slice(-MAX_CHECKS),
        counters: state.counters,
        fallbackLog: state.fallbackLog.slice(-10),
        lastAt: state.lastAt, lastStatus: state.lastStatus,
        servers: state.servers, serverUsed: state.serverUsed,
        lastLinks: state.lastLinks, lastMp3: state.lastMp3,
        lastPlayer: state.lastPlayer, lastCounters: state.lastCounters,
        checkIntervalMs: state.checkIntervalMs, calibration: state.calibration,
        latency: state.latency, failover: state.failover,
        updatedAt: new Date().toISOString()
      }));
      localStorage.setItem(LS_REPORTS_KEY, JSON.stringify(state.reports.slice(-MAX_REPORTS)));
    } catch (e) { /* stockage indisponible : on continue sans persistance */ }
    saveBank();
  }

  /* ---------- Banque de données locale — ULTRA NANO (portail expert) ---------- */
  /* Stockage compact : clés courtes { t: at, k: kind, y: taskType,
     i: taskId, s: source, m: summary (≤160 car.), d: data }. Une entrée =
     un fait réel mesuré. kinds Steve Fame : "player", "discography",
     "counter", "top25", "mp3_verified", "link_verified", "badge", "task",
     "fallback". Jamais d'invention : une mesure non faite n'a pas
     d'entrée. Plafonds stricts : 200 entrées max + 64 Kio max (la plus
     ancienne est effacée). getBank() re-déplie en forme lisible pour OMEGA
     (couche 1). Les MP3 ne sont JAMAIS ré-encodés (chantier Nano data —
     seuls les métadonnées sont compactées). */
  function bankBytes(entries) {
    try { return JSON.stringify(entries || state.bank.entries).length; }
    catch (e) { return null; }
  }
  function loadBank() {
    try {
      if (typeof localStorage === "undefined") return;
      var raw = localStorage.getItem(LS_BANK_KEY);
      if (!raw) return;
      var d = JSON.parse(raw);
      if (d && Array.isArray(d.entries)) {
        state.bank.entries = d.entries.slice(-MAX_BANK_ENTRIES);
        state.bank.createdAt = d.createdAt || null;
      }
    } catch (e) { /* stockage indisponible : banque en mémoire seulement */ }
  }
  function saveBank() {
    try {
      if (typeof localStorage === "undefined") return;
      localStorage.setItem(LS_BANK_KEY, JSON.stringify({
        app: APP_ID,
        createdAt: state.bank.createdAt,
        updatedAt: new Date().toISOString(),
        maxEntries: MAX_BANK_ENTRIES,
        maxBytes: MAX_BANK_BYTES,
        entries: state.bank.entries.slice(-MAX_BANK_ENTRIES)
      }));
    } catch (e) { /* stockage indisponible : on continue sans persistance */ }
  }
  function compactBankEntry(kind, taskType, taskId, source, summary, data) {
    var m = (summary === null || summary === undefined) ? null : String(summary);
    if (m && m.length > BANK_SUMMARY_MAX) m = m.slice(0, BANK_SUMMARY_MAX - 1) + "…";
    return {
      t: isoNow(), k: kind,
      y: taskType || null, i: taskId || null,
      s: source || null, m: m,
      d: (data && typeof data === "object") ? data : null
    };
  }
  function expandBankEntry(e) {
    if (!e || typeof e !== "object") return e;
    if (e.t !== undefined) {
      return { at: e.t, kind: e.k, taskType: e.y, taskId: e.i, source: e.s, summary: e.m, data: e.d,
        result: (e.d && typeof e.d === "object") ? e.d : { summary: e.m },
        measuredAt: e.t };
    }
    return e; /* déjà en forme lisible (compatibilité) */
  }
  function recordBank(kind, taskType, taskId, source, summary, data) {
    if (!state.bank.createdAt) state.bank.createdAt = isoNow();
    state.bank.entries.push(compactBankEntry(kind, taskType, taskId, source, summary, data));
    while (state.bank.entries.length > MAX_BANK_ENTRIES) state.bank.entries.shift();
    /* Budget strict 64 Kio : on efface les plus anciennes jusqu'à rentrer. */
    while (state.bank.entries.length > 1 && bankBytes() > MAX_BANK_BYTES) state.bank.entries.shift();
    saveBank();
    return expandBankEntry(state.bank.entries[state.bank.entries.length - 1]);
  }
  /* Lecture couche 1 (OMEGA) : copie dépliée de la banque, jamais l'original. */
  function getBank() {
    var entries = state.bank.entries.map(expandBankEntry);
    var byKind = {};
    entries.forEach(function (e) { byKind[e.kind] = (byKind[e.kind] || 0) + 1; });
    return {
      app: APP_ID,
      name: APP_NAME,
      expertise: ["player", "discography", "counter", "top25"],
      format: "ultra-nano (clés courtes t/k/y/i/s/m/d, 200 entrées max, 64 Kio max)",
      createdAt: state.bank.createdAt,
      maxEntries: MAX_BANK_ENTRIES,
      maxBytes: MAX_BANK_BYTES,
      bytes: bankBytes(),
      total: entries.length,
      byKind: byKind,
      oldestAt: entries.length ? entries[0].at : null,
      newestAt: entries.length ? entries[entries.length - 1].at : null,
      entries: entries
    };
  }
  function bankSummary() {
    var b = getBank();
    return {
      total: b.total, maxEntries: b.maxEntries, maxBytes: b.maxBytes,
      bytes: b.bytes, createdAt: b.createdAt, byKind: b.byKind,
      newestAt: b.newestAt, lastEntries: b.entries.slice(-5)
    };
  }

  /* ---------- Performance, latence, auto-calibration, auto-stabilisation ---------- */
  /* Taux de réussite mesurés. 0/0 = non mesuré (null), jamais 0 inventé. */
  function computePerformance() {
    var tTotal = state.counters.done + state.counters.failed;
    var cTotal = state.counters.ok + state.counters.fail;
    function rate(ok, total) {
      if (!total) return null;
      return Math.round(ok / total * 1000) / 10; /* 1 décimale */
    }
    return {
      tasks: { done: state.counters.done, failed: state.counters.failed, total: tTotal, rate: rate(state.counters.done, tTotal) },
      checks: { ok: state.counters.ok, fail: state.counters.fail, total: cTotal, rate: rate(state.counters.ok, cTotal) }
    };
  }
  function noteLatency(bucket, ms) {
    var b = state.latency[bucket];
    if (!b || typeof ms !== "number" || isNaN(ms)) return;
    b.count++;
    b.totalMs += ms;
    b.lastMs = ms;
    if (b.minMs === null || ms < b.minMs) b.minMs = ms;
    if (b.maxMs === null || ms > b.maxMs) b.maxMs = ms;
    b.avgMs = Math.round(b.totalMs / b.count * 10) / 10;
  }
  function getLatency() {
    return {
      task: { count: state.latency.task.count, lastMs: state.latency.task.lastMs, avgMs: state.latency.task.avgMs, minMs: state.latency.task.minMs, maxMs: state.latency.task.maxMs },
      check: { count: state.latency.check.count, lastMs: state.latency.check.lastMs, avgMs: state.latency.check.avgMs, minMs: state.latency.check.minMs, maxMs: state.latency.check.maxMs }
    };
  }
  /* Règle d'auto-calibration (documentée, pure, testable) :
     saturé → 120 s ; tendu → 90 s ; ok + latence serveur < 1 500 ms → 45 s ;
     ok sinon → 60 s ; deux serveurs injoignables → 120 s (ne pas marteler). */
  function computeCheckInterval(level, primaryLatencyMs, primaryOk, backupOk) {
    if (primaryOk === false && backupOk === false) return { ms: CAL_SATURE_MS, reason: "deux serveurs injoignables — vérifications espacées à 120 s (ne pas marteler)" };
    if (level === "sature") return { ms: CAL_SATURE_MS, reason: "charge saturée (point dur 10 %) — vérifications espacées à 120 s" };
    if (level === "tendu") return { ms: CAL_TENDU_MS, reason: "charge tendue — vérifications espacées à 90 s" };
    if (level === "ok" && typeof primaryLatencyMs === "number" && primaryLatencyMs < CAL_FAST_LATENCY_MS) return { ms: CAL_OK_FAST_MS, reason: "charge ok + latence serveur " + primaryLatencyMs + " ms < 1 500 ms — vérifications resserrées à 45 s" };
    return { ms: CAL_BASE_MS, reason: "charge ok — vérifications toutes les 60 s" };
  }
  function applyCalibration(level, primaryLatencyMs, primaryOk, backupOk) {
    var c = computeCheckInterval(level, primaryLatencyMs, primaryOk, backupOk);
    if (c.ms !== state.checkIntervalMs) {
      state.calibration.adjustments++;
      state.calibration.reason = c.reason;
    }
    state.checkIntervalMs = c.ms;
    state.calibration.intervalMs = c.ms;
    state.calibration.level = level;
    state.calibration.lastAt = isoNow();
    if (!state.calibration.reason) state.calibration.reason = c.reason;
    return c;
  }
  /* Auto-stabilisation : chaque bascule primaire→secours et chaque retour
     au primaire est mesuré et compté (histoire max 10). */
  function noteServerTransition(prevUsed, newUsed) {
    if (prevUsed === newUsed) return null;
    var at = isoNow();
    var ev = null;
    if (prevUsed === "fame-server" && newUsed === "fame-server-backup") {
      state.failover.count++;
      ev = { at: at, direction: "primary-to-backup", from: prevUsed, to: newUsed };
    } else if (prevUsed === "fame-server-backup" && newUsed === "fame-server") {
      state.failover.returnsToPrimary++;
      ev = { at: at, direction: "backup-to-primary", from: prevUsed, to: newUsed, note: "retour au primaire" };
    } else if (prevUsed && !newUsed) {
      ev = { at: at, direction: "to-none", from: prevUsed, to: null, note: "plus aucun serveur joignable" };
    } else if (!prevUsed && newUsed) {
      ev = { at: at, direction: "to-server", from: null, to: newUsed, note: "serveur joignable à nouveau" };
    }
    if (ev) {
      state.failover.lastAt = at;
      state.failover.lastDirection = ev.direction;
      state.failover.history.push(ev);
      if (state.failover.history.length > 10) state.failover.history = state.failover.history.slice(-10);
    }
    return ev;
  }
  function getConnectors() {
    function serverState(id) {
      var s = state.servers[id];
      return { id: s.id, role: s.role, url: s.url, ok: s.ok, latencyMs: s.latencyMs, lastAt: s.lastAt };
    }
    return {
      current: state.serverUsed,
      primary: serverState("fame-server"),
      backup: serverState("fame-server-backup"),
      failoverCount: state.failover.count,
      returnsToPrimary: state.failover.returnsToPrimary,
      lastFailoverAt: state.failover.lastAt,
      lastDirection: state.failover.lastDirection,
      history: state.failover.history.slice()
    };
  }

  /* ---------- Utilitaires ---------- */
  function isoNow() { return new Date().toISOString(); }
  function yyyymmdd(iso) {
    try {
      /* La date de la tâche est celle écrite dans createdAt (fuseau de
         l'émetteur), pas sa conversion UTC : 23:00 -05:00 reste le même
         jour, alors que toISOString() basculerait au lendemain. */
      if (typeof iso === "string" && /^\d{4}-\d{2}-\d{2}/.test(iso)) return iso.slice(0, 10).replace(/-/g, "");
      return new Date(iso).toISOString().slice(0, 10).replace(/-/g, "");
    } catch (e) { return null; }
  }
  function isServerId(from) { return SERVER_IDS.indexOf(from) !== -1; }
  function canonicalServerId(from) {
    if (from === "fame-server" || from === "server-primary" || from === "primary") return "fame-server";
    if (from === "fame-server-backup" || from === "server-backup" || from === "backup") return "fame-server-backup";
    return null;
  }
  function otherServerId(id) {
    return id === "fame-server" ? "fame-server-backup" : "fame-server";
  }
  function el(id) {
    try { return (typeof document !== "undefined") ? document.getElementById(id) : null; }
    catch (e) { return null; }
  }
  function fmtTime(iso) {
    try { return new Date(iso).toLocaleString("fr-CA", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" }); }
    catch (e) { return iso || ""; }
  }
  function timedFetch(url, ms, opts) {
    var t0 = Date.now();
    var o = opts || {};
    if (typeof AbortController !== "undefined" && !o.signal) {
      var ctrl = new AbortController();
      var t = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, ms);
      o = Object.assign({}, o, { signal: ctrl.signal });
      return fetch(url, o).then(function (r) {
        clearTimeout(t);
        return { ok: r.ok, status: r.status, ms: Date.now() - t0, json: function () { return r.json().catch(function () { return null; }); } };
      }, function (err) {
        clearTimeout(t);
        throw err;
      });
    }
    return fetch(url, o).then(function (r) {
      return { ok: r.ok, status: r.status, ms: Date.now() - t0, json: function () { return r.json().catch(function () { return null; }); } };
    });
  }
  function timedHead(url, ms) {
    return timedFetch(url, ms, { method: "HEAD" });
  }
  function timedGet(url, ms) {
    return timedFetch(url, ms, {});
  }

  /* Appel avec bascule primaire -> secours. Ne suppose jamais un seul serveur.
     Retourne { ok, status, ms, server, data } ou { ok:false, ... } si les deux échouent. */
  function fetchWithFailover(path, ms) {
    return timedGet(PRIMARY + path, ms).then(function (r) {
      if (r.ok) return r.json().then(function (data) {
        return { ok: true, status: r.status, ms: r.ms, server: "fame-server", data: data };
      });
      return timedGet(BACKUP + path, ms).then(function (b) {
        if (b.ok) return b.json().then(function (data) {
          return { ok: true, status: b.status, ms: b.ms, server: "fame-server-backup", data: data };
        });
        return { ok: false, status: r.status, ms: r.ms, server: null, data: null, backupStatus: b.status };
      });
    }).catch(function () {
      return timedGet(BACKUP + path, ms).then(function (b) {
        if (b.ok) return b.json().then(function (data) {
          return { ok: true, status: b.status, ms: b.ms, server: "fame-server-backup", data: data };
        });
        return { ok: false, status: null, ms: null, server: null, data: null };
      }).catch(function () {
        return { ok: false, status: null, ms: null, server: null, data: null };
      });
    });
  }

  /* ---------- Collecte DOM (défensive : absent = non mesurable) ---------- */
  function collectLinkUrls() {
    /* Ce portail n'a pas de [data-reach-url] : liens absolus du DOM. */
    var urls = [];
    try {
      if (typeof document === "undefined") return urls;
      var nodes = document.querySelectorAll("a[href^='http']");
      for (var i = 0; i < nodes.length; i++) {
        var u = nodes[i].getAttribute("href");
        if (u && u.indexOf(".mp3") === -1 && urls.indexOf(u) === -1) urls.push(u);
      }
    } catch (e) { /* DOM illisible : liste vide */ }
    return urls;
  }
  function collectMp3Urls() {
    var urls = [];
    try {
      if (typeof document === "undefined") return urls;
      var nodes = document.querySelectorAll("[data-listen], a[href$='.mp3']");
      for (var i = 0; i < nodes.length; i++) {
        var u = nodes[i].getAttribute("data-listen") || nodes[i].getAttribute("href");
        if (u && urls.indexOf(u) === -1) urls.push(u);
      }
    } catch (e) { /* DOM illisible : liste vide */ }
    return urls;
  }
  function getPlayer() {
    try {
      if (typeof window !== "undefined" && window.Lecteur45Tours) return window.Lecteur45Tours;
    } catch (e) { /* lecteur illisible */ }
    return null;
  }
  function readPlayerState() {
    var p = getPlayer();
    if (!p) return { available: false, state: null };
    try {
      if (typeof p.etat === "function") return { available: true, state: p.etat() };
    } catch (e) { return { available: false, state: null, error: e.message }; }
    return { available: true, state: null };
  }
  function readBadgeDom() {
    try {
      if (typeof document === "undefined") return { present: false, text: null };
      var b = document.getElementById("omega-badge");
      if (!b) return { present: false, text: null };
      return { present: true, text: (b.textContent || "").replace(/\s+/g, " ").trim() || null };
    } catch (e) { return { present: false, text: null }; }
  }
  function readDomText(id) {
    try {
      if (typeof document === "undefined") return null;
      var n = document.getElementById(id);
      if (!n) return null;
      var t = (n.textContent || "").replace(/\s+/g, " ").trim();
      return t || null;
    } catch (e) { return null; }
  }
  function countDom(selector) {
    try {
      if (typeof document === "undefined") return null;
      return document.querySelectorAll(selector).length;
    } catch (e) { return null; }
  }
  function sectionPresent(id) {
    try {
      if (typeof document === "undefined") return null;
      return !!document.getElementById(id);
    } catch (e) { return null; }
  }

  /* ---------- Charge en temps réel (pour le répartiteur) ---------- */
  /* Marge = 100 % - charge. Normale 15-20 %, point dur 10 % jamais franchi. */
  function computeLoad(running, queued, maxConcurrent) {
    var max = maxConcurrent || IDENTITY.maxConcurrent;
    var raw = (running + 0.5 * queued) / max * 100;
    var loadPct = Math.min(100, Math.round(raw));
    var marginPct = 100 - loadPct;
    var level = loadPct <= 80 ? "ok" : (loadPct <= 90 ? "tendu" : "sature");
    return {
      loadPct: loadPct,
      marginPct: marginPct,
      level: level,
      canAccept: marginPct > 10,          /* point dur 10 % : jamais franchi */
      shedRecommended: marginPct < 15      /* marge < 15 % : délester vers l'autre serveur */
    };
  }

  function getLoad() {
    var load = computeLoad(state.running, state.queue.length, IDENTITY.maxConcurrent);
    var servers = [state.servers["fame-server"], state.servers["fame-server-backup"]].map(function (s) {
      return { id: s.id, role: s.role, url: s.url, ok: s.ok, latencyMs: s.latencyMs, lastAt: s.lastAt };
    });
    var handoff = null;
    if (load.shedRecommended || load.level === "sature") {
      handoff = {
        suggested: true,
        reason: load.level === "sature"
          ? "point dur 10 % atteint (marge " + load.marginPct + " %) — nouvelles tâches à basculer"
          : "marge " + load.marginPct + " % < 15 % — délestage recommandé",
        target: state.serverUsed ? otherServerId(state.serverUsed) : "fame-server-backup",
        targetKind: "other-server"
      };
    } else if (state.serverUsed === "fame-server-backup" && state.servers["fame-server"].ok === true) {
      handoff = { suggested: true, reason: "serveur primaire revenu en ligne — retour possible", target: "fame-server", targetKind: "other-server" };
    }
    return {
      app: APP_ID,
      at: isoNow(),
      level: load.level,
      tasksRunning: state.running,
      tasksQueued: state.queue.length,
      maxConcurrent: IDENTITY.maxConcurrent,
      loadPct: load.loadPct,
      marginPct: load.marginPct,
      hardPointReached: !load.canAccept,
      canAccept: load.canAccept,
      shedRecommended: load.shedRecommended,
      latencyMs: {
        primary: state.servers["fame-server"].latencyMs,
        backup: state.servers["fame-server-backup"].latencyMs,
        used: state.serverUsed ? state.servers[state.serverUsed].latencyMs : null
      },
      servers: servers,
      serverUsed: state.serverUsed,
      links: state.lastLinks,
      mp3: state.lastMp3,
      player: state.lastPlayer,
      counters: state.lastCounters,
      performance: computePerformance(),
      latency: getLatency(),
      calibration: { intervalMs: state.checkIntervalMs, level: state.calibration.level, reason: state.calibration.reason, adjustments: state.calibration.adjustments },
      connectors: getConnectors(),
      handoff: handoff
    };
  }

  function getStatus() {
    var load = getLoad();
    return {
      app: APP_ID,
      name: APP_NAME,
      domain: APP_DOMAIN,
      version: APP_VERSION,
      role: IDENTITY.role,
      supervisor: IDENTITY.supervisor,
      parents: IDENTITY.parents.slice(),
      specialties: IDENTITY.specialties.slice(),
      accepts: IDENTITY.accepts.slice(),
      delegates: IDENTITY.delegates,
      maxConcurrent: IDENTITY.maxConcurrent,
      load: load,
      lastCheckAt: state.lastAt,
      status: state.lastStatus,
      counters: {
        ok: state.counters.ok, fail: state.counters.fail,
        accepted: state.counters.accepted, refused: state.counters.refused,
        done: state.counters.done, failed: state.counters.failed, migrated: state.counters.migrated,
        linksOk: state.counters.linksOk, linksFail: state.counters.linksFail,
        mp3Ok: state.counters.mp3Ok, mp3Fail: state.counters.mp3Fail,
        fallbackDone: state.counters.fallbackDone, fallbackRefused: state.counters.fallbackRefused,
        playerActions: state.counters.playerActions
      },
      fallback: {
        done: state.counters.fallbackDone,
        refused: state.counters.fallbackRefused,
        executed: state.fallbackLog.slice()
      },
      bank: {
        total: state.bank.entries.length,
        maxEntries: MAX_BANK_ENTRIES,
        maxBytes: MAX_BANK_BYTES,
        bytes: bankBytes(),
        createdAt: state.bank.createdAt,
        newestAt: state.bank.entries.length ? expandBankEntry(state.bank.entries[state.bank.entries.length - 1]).at : null
      },
      performance: computePerformance(),
      latency: getLatency(),
      calibration: {
        intervalMs: state.checkIntervalMs,
        baseMs: CAL_BASE_MS,
        level: state.calibration.level,
        reason: state.calibration.reason,
        lastAt: state.calibration.lastAt,
        adjustments: state.calibration.adjustments,
        rule: "saturé → 120 s ; tendu → 90 s ; ok + latence < 1 500 ms → 45 s ; ok sinon → 60 s ; deux serveurs injoignables → 120 s"
      },
      connectors: getConnectors(),
      needs: [
        "canal POST /api/omega/app-report (serveur v1.3.40+, décision Steve D1) — rapports conservés localement en attendant",
        "compteurs / Top 25 / Booking / Stronger / remaster = staging seulement, non poussés (feu vert Steve non donné) — le module lit le DOM staging, il ne prétend pas que c'est en ligne",
        "endpoints /api/listens/* absents du serveur (404 live) — compteurs d'écoutes sans source serveur (décision v1.3.40, feu vert Steve)",
        "badge OMEGA #omega-badge absent du DOM de ce portail — lecture par sondes serveur seulement (secours check_badge)"
      ],
      next_action: "prochaine vérification dans 60 s"
    };
  }

  /* ---------- Validation de l'enveloppe v1 ---------- */
  function validateEnvelope(env) {
    var errors = [];
    if (!env || typeof env !== "object") return { ok: false, errors: ["enveloppe absente ou invalide"] };
    if (typeof env.id !== "string" || !/^task-[a-z0-9-]+-\d{8}-\d+$/.test(env.id)) errors.push("id invalide (attendu task-<app>-<yyyymmdd>-<seq>)");
    if (IDENTITY.accepts.indexOf(env.type) === -1 && FALLBACK_TYPES.indexOf(env.type) === -1 && !FORBIDDEN_TYPES[env.type] && !DELEGATED_TYPES[env.type]) errors.push("type inconnu : " + env.type);
    if (typeof env.from !== "string" || !env.from) errors.push("from manquant");
    else if (env.from !== "omega" && env.from !== "steve" && ASSISTANT_IDS.indexOf(env.from) === -1 && !isServerId(env.from)) errors.push("expéditeur inconnu : " + env.from);
    if (env.to !== APP_ID) errors.push("to doit être " + APP_ID + " (reçu : " + env.to + ")");
    if (typeof env.createdAt !== "string" || isNaN(Date.parse(env.createdAt))) errors.push("createdAt invalide (ISO-8601 attendu)");
    if (["low", "normal", "high", "critical"].indexOf(env.priority) === -1) errors.push("priority invalide (low|normal|high|critical)");
    if (typeof env.idempotencyKey !== "string" || !env.idempotencyKey) errors.push("idempotencyKey manquante");
    else if (env.type && yyyymmdd(env.createdAt)) {
      var expected = makeIdempotencyKey(env.type, env.createdAt, env.to || APP_ID, seqOfId(env.id));
      if (expected && env.idempotencyKey !== expected) errors.push("idempotencyKey non déterministe (attendu " + expected + ")");
    }
    if (env.status && env.status !== "queued") errors.push("statut entrant doit être queued (reçu : " + env.status + ")");
    if (env.payload !== undefined && (env.payload === null || typeof env.payload !== "object" || Array.isArray(env.payload))) errors.push("payload doit être un objet");
    return { ok: errors.length === 0, errors: errors };
  }

  /* Seq de l'id d'enveloppe "task-<app>-<yyyymmdd>-<seq>" — 4e partie de
     la clé d'idempotence (format unique). */
  function seqOfId(id) {
    if (typeof id !== "string") return null;
    var m = id.match(/^task-[a-z0-9-]+-\d{8}-(\d+)$/);
    return m ? m[1] : null;
  }
  /* Clé d'idempotence — FORMAT UNIQUE (décision coordinateur 2026-12-06) :
     "<type>:<yyyymmdd>:<cible>:<seq>" — cible = destinataire (env.to),
     comme le génère le répartiteur (dispatchIdempotencyKey(type, to, ...))
     et comme le valident les assistants. Même enveloppe renvoyée (même id)
     → même clé → résultat rejoué sans ré-exécution ; tâche distincte (seq
     différent) → clé distincte → exécutée. L'ancien format sans seq est
     rejeté comme invalide. Date yyyymmdd = date telle qu'écrite dans
     createdAt (yyyymmdd() est déjà as-written ici — pas de conversion UTC). */
  function makeIdempotencyKey(type, createdAt, target, seq) {
    var ymd = yyyymmdd(createdAt);
    if (!ymd || !type || !target || seq == null) return null;
    return type + ":" + ymd + ":" + String(target) + ":" + String(seq);
  }

  /* ---------- Décision d'acceptation / refus ---------- */
  function decideTask(env) {
    var v = validateEnvelope(env);
    if (!v.ok) return { decision: "refused", reason: "enveloppe invalide : " + v.errors.join(" ; ") };
    if (state.seenKeys[env.idempotencyKey] && state.seenKeys[env.idempotencyKey] !== env.id) {
      var prev = state.tasks[state.seenKeys[env.idempotencyKey]];
      return { decision: "duplicate", reason: "idempotencyKey déjà traitée (tâche " + state.seenKeys[env.idempotencyKey] + ")", result: prev ? prev.result : null };
    }
    if (state.tasks[env.id] && state.tasks[env.id].status !== "queued") {
      return { decision: "duplicate", reason: "tâche " + env.id + " déjà traitée", result: state.tasks[env.id].result };
    }
    if (FORBIDDEN_TYPES[env.type]) {
      return { decision: "refused", reason: "Steve requis — " + FORBIDDEN_TYPES[env.type] + " : Steve Fame ne l'exécute jamais seule" };
    }
    var base;
    if (FALLBACK_TYPES.indexOf(env.type) !== -1) {
      /* SECOURS : tâche hors rôle, exécutable honnêtement avec les capacités
         réelles du portail (lectures publiques HEAD/GET, lecteur 45 tours).
         Le rôle spécifique reste prioritaire (file gérée dans receiveTask). */
      var fbReason = (env.payload && (env.payload.fallbackReason || env.payload.reason)) || "motif non déclaré par le répartiteur";
      var fbDeclared = !!(env.fallback === true || (env.payload && (env.payload.fallback === true || env.payload.fallbackReason || env.payload.reason)));
      base = { decision: "accepted", reason: null, fallback: true, fallbackReason: fbReason };
      if (!fbDeclared) base.warning = "tâche hors rôle acceptée en secours sans motif déclaré — signalée fallback: true dans le rapport";
    } else if (DELEGATED_TYPES[env.type]) {
      return { decision: "refused", reason: "délégué à " + DELEGATED_TYPES[env.type] + " — hors des capacités réelles du portail Steve Fame (lecteur, discographie, lectures HEAD/GET publiques), même en secours", fallbackRefused: true };
    } else if (IDENTITY.accepts.indexOf(env.type) === -1) {
      return { decision: "refused", reason: "type non accepté par Steve Fame : " + env.type + " — hors rôle et hors capacités réelles du portail, même en secours", fallbackRefused: true };
    } else {
      base = { decision: "accepted", reason: null };
    }
    /* Charge : s'applique à TOUTES les acceptations (rôle + secours) —
       le secours ne contourne jamais maxConcurrent ni le point dur. */
    var load = computeLoad(state.running, state.queue.length, IDENTITY.maxConcurrent);
    if (state.running >= IDENTITY.maxConcurrent) {
      return { decision: "refused", reason: "surchargé (maxConcurrent 1 atteint) — basculer la tâche vers l'autre serveur ou un autre assistant", handoff: { suggested: true, target: state.serverUsed ? otherServerId(state.serverUsed) : "fame-server-backup", targetKind: "other-server" } };
    }
    if (!load.canAccept) {
      return { decision: "refused", reason: "point dur 10 % atteint (marge " + load.marginPct + " %) — bascule serveur requise, jamais franchi", handoff: { suggested: true, target: state.serverUsed ? otherServerId(state.serverUsed) : "fame-server-backup", targetKind: "other-server" } };
    }
    if (load.shedRecommended) {
      if (!base.warning) base.warning = "marge " + load.marginPct + " % < 15 % — délestage recommandé si la charge monte";
      base.handoff = { suggested: true, target: state.serverUsed ? otherServerId(state.serverUsed) : "fame-server-backup", targetKind: "other-server" };
    }
    return base;
  }

  /* ---------- Vérifications réelles (HEAD / GET, bascule 2 serveurs) ---------- */
  function headAll(urls, limit) {
    var list = urls.slice(0, limit || urls.length);
    var results = [];
    var chain = Promise.resolve();
    list.forEach(function (u) {
      chain = chain.then(function () {
        return timedHead(u, HEAD_TIMEOUT_MS).then(function (r) {
          results.push({ url: u, ok: r.ok, status: r.status, ms: r.ms });
        }).catch(function () {
          results.push({ url: u, ok: false, status: null, ms: null, error: "injoignable" });
        });
      });
    });
    return chain.then(function () { return results; });
  }

  function doVerifyLinks(env) {
    var payload = env.payload || {};
    var urls = Array.isArray(payload.urls) ? payload.urls.slice() : collectLinkUrls();
    if (!urls.length) {
      return Promise.resolve({
        links: { total: 0, ok: 0, fail: 0, failures: [], note: "aucun lien à vérifier : ni payload.urls, ni lien absolu dans le DOM (page non ouverte ?) — rien inventé" },
        via: "liens absolus du DOM (HEAD)"
      });
    }
    return headAll(urls, payload.limit || urls.length).then(function (res) {
      var ok = res.filter(function (r) { return r.ok; });
      var fail = res.filter(function (r) { return !r.ok; });
      state.counters.linksOk += ok.length;
      state.counters.linksFail += fail.length;
      state.lastLinks = {
        ok: fail.length === 0, at: isoNow(), total: res.length,
        okCount: ok.length, failCount: fail.length,
        failures: fail.map(function (f) { return { url: f.url, status: f.status }; })
      };
      return { links: { total: res.length, ok: ok.length, fail: fail.length, failures: state.lastLinks.failures, results: res }, via: "liens absolus du DOM (HEAD)" };
    });
  }

  function doVerifyMp3(env) {
    var payload = env.payload || {};
    var urls = Array.isArray(payload.urls) ? payload.urls.slice() : collectMp3Urls();
    if (!urls.length) {
      return Promise.resolve({
        mp3: { total: 0, ok: 0, fail: 0, failures: [], note: "aucun MP3 à vérifier : ni payload.urls, ni a[href$='.mp3'] dans le DOM (page non ouverte ?) — rien inventé" },
        via: "liens /mp3/ de la page (HEAD 200)"
      });
    }
    return headAll(urls, payload.limit || urls.length).then(function (res) {
      var ok = res.filter(function (r) { return r.ok; });
      var fail = res.filter(function (r) { return !r.ok; });
      state.counters.mp3Ok += ok.length;
      state.counters.mp3Fail += fail.length;
      state.lastMp3 = {
        ok: fail.length === 0, at: isoNow(), total: res.length,
        okCount: ok.length, failCount: fail.length,
        failures: fail.map(function (f) { return { url: f.url, status: f.status }; })
      };
      return { mp3: { total: res.length, ok: ok.length, fail: fail.length, failures: state.lastMp3.failures, results: res }, via: "liens /mp3/ de la page (HEAD 200)" };
    });
  }

  function doCheckCounters(env) {
    return fetchWithFailover("/api/listens/total?site=stevefame", HEAD_TIMEOUT_MS).then(function (l) {
      /* /api/listens/total répond 404 en live (route absente) : on le
         mesure, on ne l'affirme pas. */
      var listensRoute = l.ok ? "en ligne (200)" : (l.status === 404 || l.backupStatus === 404 ? "404 — route absente du serveur" : "non mesurable (serveurs injoignables)");
      /* Sonde POST /api/promo/validate SUPPRIMÉE (correctif ronde 5 IA,
         DELTA M2) : un POST par cycle avec un code factice n'est plus fait.
         La route promo n'est plus mesurée en cycle ; sa validation reste
         une route serveur, jamais sondée ici avec un code factice. */
      var promoRoute = "non mesurée (sonde POST supprimée 2026-12-06 — la route /api/promo/validate ne se mesure pas par un POST factice en cycle)";
      return Promise.resolve().then(function () {
        var top25Present = sectionPresent("top25");
        var top25Entries = top25Present === true ? countDom("#top25 li") : null;
        var bookingPresent = sectionPresent("booking");
        var discoCards = sectionPresent("discographie") === true
          ? countDom("#discographie .album-card, #discographie article, #discographie li")
          : null;
        var grandTotalText = readDomText("grand-total-compteur");
        var steveFameText = readDomText("compteur-steve-fame");
        state.lastCounters = {
          ok: true, at: isoNow(),
          listensBaseApprox: LISTENS_BASE_APPROX,
          listensBaseAt: LISTENS_BASE_AT,
          listensRoute: listensRoute,
          promoRoute: promoRoute,
          top25Present: top25Present,
          top25Entries: top25Entries,
          bookingPresent: bookingPresent,
          discographyCards: discoCards,
          grandTotalText: grandTotalText,
          steveFameCounterText: steveFameText
        };
        return {
          counters: {
            listens: {
              baseApprox: LISTENS_BASE_APPROX,
              baseAt: LISTENS_BASE_AT,
              note: "base APPROXIMATIVE documentée dans compteur-ecoutes.js (5 déc. 2026) — jamais présentée comme mesurée ; les écoutes du portail ne s'ajoutent pas sans source serveur",
              route: listensRoute,
              grandTotalText: grandTotalText,
              steveFameCounterText: steveFameText
            },
            promoRoute: promoRoute,
            top25: { present: top25Present, entries: top25Entries, stagingOnly: true, note: "Top 25 = staging seulement, non poussé (feu vert non donné)" },
            booking: { present: bookingPresent, stagingOnly: true, note: "Booking = staging seulement, non poussé (feu vert non donné)" },
            discography: { cardsInDom: discoCards, playlistTitlesTotal: PLAYLIST_TITLES_TOTAL, playlistTitlesPlayable: PLAYLIST_TITLES_PLAYABLE, note: "667 titres / 442 jouables (lecteur-playlist.json, documenté §7)" }
          },
          via: "DOM + GET /api/listens/total (sonde POST /api/promo/validate supprimée 2026-12-06)"
        };
      });
    });
  }

  function doManagePlayer(env) {
    var payload = env.payload || {};
    var action = payload.action || "status";
    var p = getPlayer();
    var before = readPlayerState();
    if (!p) {
      if (action === "status") {
        var res = { player: { available: false, state: null, note: "lecteur 45 tours indisponible — player-engine.js non chargé ou page non ouverte ; état non mesurable, jamais inventé" }, via: "window.Lecteur45Tours (absent)" };
        state.lastPlayer = { ok: true, at: isoNow(), available: false, detail: res.player.note, state: null };
        return Promise.resolve(res);
      }
      return Promise.reject(new Error("lecteur 45 tours indisponible — player-engine.js non chargé ou page non ouverte (action « " + action + " » impossible)"));
    }
    try {
      if (action === "status") { /* lecture seule de l'état */ }
      else if (action === "play") { if (before.state && before.state.enLecture === false && typeof p.basculerLecturePause === "function") p.basculerLecturePause(); }
      else if (action === "pause") { if (before.state && before.state.enLecture === true && typeof p.basculerLecturePause === "function") p.basculerLecturePause(); }
      else if (action === "toggle") { if (typeof p.basculerLecturePause === "function") p.basculerLecturePause(); }
      else if (action === "next") { if (typeof p.titreSuivant === "function") p.titreSuivant(); }
      else if (action === "previous") { if (typeof p.titrePrecedent === "function") p.titrePrecedent(); }
      else if (action === "play_title") {
        if (typeof payload.title !== "string" || !payload.title) return Promise.reject(new Error("play_title exige payload.title (chaîne non vide)"));
        if (typeof p.chargerTitreParTitre === "function") p.chargerTitreParTitre(payload.title);
        else return Promise.reject(new Error("chargerTitreParTitre indisponible dans ce lecteur"));
      }
      else if (action === "play_mid") {
        if (typeof payload.mid !== "string" || !payload.mid) return Promise.reject(new Error("play_mid exige payload.mid (chaîne non vide)"));
        if (typeof p.chargerTitreParMid === "function") p.chargerTitreParMid(payload.mid);
        else return Promise.reject(new Error("chargerTitreParMid indisponible dans ce lecteur"));
      }
      else return Promise.reject(new Error("action lecteur inconnue : " + action + " (status|play|pause|toggle|next|previous|play_title|play_mid)"));
    } catch (e) {
      return Promise.reject(new Error("action lecteur « " + action + " » échouée : " + (e && e.message ? e.message : "erreur inconnue")));
    }
    var after = readPlayerState();
    state.counters.playerActions++;
    state.lastPlayer = {
      ok: true, at: isoNow(), available: true,
      detail: "action « " + action + " » exécutée — " + (after.state && after.state.titreCourant ? ("titre courant : " + after.state.titreCourant) : "aucun titre courant") + (after.state ? (" ; en lecture : " + String(after.state.enLecture) + " ; cycle : " + after.state.positionCycle + "/" + after.state.jouables + " joués, " + after.state.restantsCycle + " restants") : ""),
      state: after.state
    };
    return Promise.resolve({
      player: { available: true, action: action, before: before.state, after: after.state, note: "lecteur 45 tours auto-géré : lecture automatique, totale, aléatoire, sans répétition avant la fin d'un cycle (Fisher-Yates) ; démarrage après le premier geste de l'utilisateur (politique d'autoplay)" },
      via: "window.Lecteur45Tours (player-engine.js)"
    });
  }

  /* ---------- Exécuteurs SECOURS (hors rôle, capacités réelles du portail) ---------- */
  var fallbackHandlers = {
    verify_site: function (env) {
      var url = (env.payload || {}).url;
      if (typeof url !== "string" || !/^https?:\/\//.test(url)) {
        return Promise.resolve({ site: { url: url || null, ok: false, status: null, note: "payload.url absente ou invalide (URL http(s) attendue) — vérification impossible, rien inventé" }, fallback: true });
      }
      return timedHead(url, HEAD_TIMEOUT_MS).then(function (r) {
        return { site: { url: url, ok: r.ok, status: r.status, ms: r.ms }, fallback: true, via: "HEAD (même mécanisme que verify_links)" };
      }).catch(function () {
        return { site: { url: url, ok: false, status: null, note: "site injoignable" }, fallback: true };
      });
    },
    check_server_health: function (env) {
      return fetchWithFailover("/api/health", HEAD_TIMEOUT_MS).then(function (r) {
        var d = r.data || {};
        return {
          serverHealth: {
            ok: r.ok, server: r.server, status: r.status, ms: r.ms,
            version: (typeof d.version === "string") ? d.version : null,
            statusField: (typeof d.status === "string") ? d.status : null,
            note: r.ok ? "santé lue avec bascule primaire -> secours" : "santé non mesurable (principal + secours en échec)"
          },
          fallback: true, via: "GET /api/health (bascule primaire -> secours)"
        };
      });
    },
    check_omega: function (env) {
      return fetchWithFailover("/api/omega/capabilities", HEAD_TIMEOUT_MS).then(function (r) {
        return {
          omega: { ok: r.ok, server: r.server, status: r.status, ms: r.ms, capabilities: (r.data && typeof r.data === "object") ? r.data : null },
          fallback: true, via: "GET /api/omega/capabilities (bascule primaire -> secours)"
        };
      });
    },
    fetch_public_status: function (env) {
      return fetchWithFailover("/api/apps/status", HEAD_TIMEOUT_MS).then(function (r) {
        var online = null, total = null;
        var d = r.data;
        if (d && Array.isArray(d.apps)) {
          total = d.apps.length;
          online = d.apps.filter(function (a) { return a && a.online === true; }).length;
        } else if (d && typeof d === "object") {
          var keys = Object.keys(d).filter(function (k) { return d[k] && typeof d[k] === "object" && "online" in d[k]; });
          if (keys.length) {
            total = keys.length;
            online = keys.filter(function (k) { return d[k].online === true; }).length;
          }
        }
        return {
          appsStatus: { ok: r.ok, server: r.server, status: r.status, ms: r.ms, online: online, total: total, note: (online === null) ? "nombre d'applis en ligne non mesurable (format de réponse inattendu) — rien inventé" : online + "/" + total + " applis en ligne" },
          fallback: true, via: "GET /api/apps/status (bascule primaire -> secours)"
        };
      });
    },
    check_badge: function (env) {
      /* Secours pour ce portail : pas de #omega-badge dans son DOM (0 occurrence
         vérifiée) — lecture par sondes serveur seulement, signalée comme telle. */
      var dom = readBadgeDom();
      return fetchWithFailover("/api/health", HEAD_TIMEOUT_MS).then(function (h) {
        var capsChain = Promise.resolve(null);
        if (h.ok) {
          capsChain = timedGet((h.server === "fame-server-backup" ? BACKUP : PRIMARY) + "/api/omega/capabilities", HEAD_TIMEOUT_MS)
            .then(function (c) { return { ok: c.ok, status: c.status, ms: c.ms }; })
            .catch(function () { return { ok: false, status: null, ms: null }; });
        }
        return capsChain.then(function (c) {
          var detail = dom.present
            ? ("badge présent dans le DOM" + (dom.text ? (" : « " + dom.text + " »") : "") + " ; serveur " + (h.server || "injoignable") + " santé " + (h.ok ? "OK" : "HTTP " + h.status))
            : ("badge #omega-badge ABSENT du DOM de ce portail (vérifié : 0 occurrence) — lecture par sondes serveur seulement ; serveur " + (h.server || "injoignable") + " santé " + (h.ok ? "OK" : "HTTP " + h.status) + (c ? (" ; capacités " + (c.ok ? "lues" : "HTTP " + c.status)) : ""));
          return { badge: { presentInDom: dom.present, text: dom.text, serverHealth: h.ok, server: h.server, healthMs: h.ms, capabilities: c, detail: detail }, fallback: true, via: "sondes /api/health + /api/omega/capabilities (bascule primaire -> secours) — badge DOM absent" };
        });
      });
    }
  };

  /* ---------- Exécuteurs (ce que le portail sait déjà faire) ---------- */
  function doWebSearch(env) {
    /* Part de recherche web (phase 2) : le portail exécute SA part seul —
       sa propre exécution, sa propre banque, sans attendre les autres
       sites. Sans endpoint configuré, la part échoue honnêtement (jamais
       inventée) ; avec endpoint, GET endpoint?q=<requête + angle>, seuls
       les résultats avec URL vérifiable sont gardés. */
    var payload = env.payload || {};
    var query = payload.query;
    var angle = payload.angle || IDENTITY.searchAngle || "discographie, concerts et lecteur Steve Fame";
    var endpoint = payload.endpoint || null;
    var t0 = Date.now();
    if (typeof query !== "string" || !query.trim()) {
      return Promise.resolve({ executed: false, error: "Recherche sans requête : payload.query (string) requis — part non exécutée, jamais inventée." });
    }
    if (!endpoint) {
      return Promise.resolve({ executed: false, searchId: payload.searchId || null, partIndex: payload.partIndex, partCount: payload.partCount,
        error: "Aucun moteur de recherche configuré (endpoint null) — part non exécutée, jamais inventée." });
    }
    var url = endpoint + (endpoint.indexOf("?") === -1 ? "?q=" : "&q=") + encodeURIComponent(query + " " + angle);
    return timedFetch(url, HEAD_TIMEOUT_MS).then(function (r) {
      if (!r.ok) return { executed: false, searchId: payload.searchId || null, partIndex: payload.partIndex, partCount: payload.partCount, error: "Moteur de recherche en échec : HTTP " + r.status + " — part non exécutée, jamais inventée." };
      return r.json().then(function (data) {
        var ms = Date.now() - t0;
        var list = (data && Array.isArray(data.results)) ? data.results : [];
        var kept = [];
        list.forEach(function (it) {
          if (it && typeof it.url === "string" && it.url) kept.push({ title: typeof it.title === "string" ? it.title : it.url, url: it.url, snippet: typeof it.snippet === "string" ? it.snippet : null });
        });
        return { ok: true, executed: true, searchId: payload.searchId || null, partIndex: payload.partIndex, partCount: payload.partCount,
          angle: angle, results: kept, latencyMs: ms,
          detail: kept.length + " résultat(s) vérifié(s) pour « " + query + " » (angle : " + angle + ", " + ms + " ms)" };
      });
    }).catch(function (e) {
      return { executed: false, searchId: payload.searchId || null, partIndex: payload.partIndex, partCount: payload.partCount,
        error: "Moteur de recherche injoignable : " + ((e && e.message) || String(e)) + " — part non exécutée, jamais inventée." };
    });
  }
  var handlers = {
    verify_links: function (env) { return doVerifyLinks(env); },
    verify_mp3: function (env) { return doVerifyMp3(env); },
    check_counters: function (env) { return doCheckCounters(env); },
    manage_player: function (env) { return doManagePlayer(env); },
    web_search: function (env) { return doWebSearch(env); },
    report_status: function (env) {
      return Promise.resolve({ status: getStatus(), via: "getStatus (local)" });
    }
  };
  /* Les exécuteurs de secours rejoignent la même file (maxConcurrent 1). */
  Object.keys(fallbackHandlers).forEach(function (t) { handlers[t] = fallbackHandlers[t]; });

  /* ---------- File d'exécution (maxConcurrent 1) ---------- */
  function processQueue() {
    while (state.running < IDENTITY.maxConcurrent && state.queue.length) {
      var id = state.queue.shift();
      var env = state.tasks[id];
      if (!env) continue;
      state.running++;
      env.status = "running";
      save();
      (function (task) {
        var fn = handlers[task.type];
        var t0 = Date.now();
        var p = fn ? fn(task) : Promise.reject(new Error("aucun exécuteur pour " + task.type));
        p.then(function (result) {
          var ms = Date.now() - t0;
          task.latencyMs = ms;
          noteLatency("task", ms);
          task.status = "done";
          task.result = result;
          state.counters.done++;
          /* Banque : chaque tâche exécutée y laisse son résultat réel. */
          var taskSummary = "tâche " + task.type + " terminée";
          if (task.type === "verify_mp3" && result && result.mp3) taskSummary = result.mp3.ok + "/" + result.mp3.total + " MP3 en ligne (HEAD 200)";
          else if (task.type === "verify_links" && result && result.links) taskSummary = result.links.ok + "/" + result.links.total + " liens en ligne (HEAD)";
          else if (task.type === "check_counters" && result && result.counters) taskSummary = "compteurs lus — base approx. " + LISTENS_BASE_APPROX + " ; écoutes : " + result.counters.listens.route + " ; Top 25 présent : " + String(result.counters.top25.present) + " (" + result.counters.top25.entries + " entrées) ; Booking présent : " + String(result.counters.booking.present);
          else if (task.type === "manage_player" && result && result.player) {
            taskSummary = "lecteur : action « " + (result.player.action || "status") + " » — " + (result.player.after && result.player.after.titreCourant ? ("titre courant : " + result.player.after.titreCourant) : "aucun titre courant");
            recordBank("player", task.type, task.id, "window.Lecteur45Tours (player-engine.js)", taskSummary, { action: result.player.action || "status", available: result.player.available, after: result.player.after });
          }
          recordBank(task.fallback === true ? "fallback" : "task", task.type, task.id, task.from || null, taskSummary, { status: "done", fallback: task.fallback === true, latencyMs: task.latencyMs });
          if (task.type === "check_counters" && result && result.counters) {
            recordBank("counter", task.type, task.id, "DOM + GET /api/listens/total", "base approx. " + LISTENS_BASE_APPROX + " ; écoutes : " + result.counters.listens.route + " ; promo : " + result.counters.promoRoute, { baseApprox: LISTENS_BASE_APPROX, listensRoute: result.counters.listens.route, promoRoute: result.counters.promoRoute });
            recordBank("top25", task.type, task.id, "DOM #top25", "Top 25 présent : " + String(result.counters.top25.present) + " ; entrées : " + result.counters.top25.entries + " (staging seulement)", { present: result.counters.top25.present, entries: result.counters.top25.entries, stagingOnly: true });
            recordBank("discography", task.type, task.id, "DOM #discographie + lecteur-playlist.json", "cartes discographie dans le DOM : " + result.counters.discography.cardsInDom + " ; playlist : " + PLAYLIST_TITLES_TOTAL + " titres / " + PLAYLIST_TITLES_PLAYABLE + " jouables", { cardsInDom: result.counters.discography.cardsInDom, playlistTotal: PLAYLIST_TITLES_TOTAL, playlistPlayable: PLAYLIST_TITLES_PLAYABLE });
          }
          if (task.fallback === true) {
            state.counters.fallbackDone++;
            state.fallbackLog.push({ id: task.id, type: task.type, reason: task.fallbackReason || null, at: isoNow(), fallback: true });
            if (state.fallbackLog.length > 10) state.fallbackLog = state.fallbackLog.slice(-10);
          }
        }).catch(function (err) {
          var ms = Date.now() - t0;
          task.latencyMs = ms;
          noteLatency("task", ms);
          task.status = "failed";
          task.result = { error: (err && err.message) || "échec inconnu", honest: true };
          state.counters.failed++;
          recordBank(task.fallback === true ? "fallback" : "task", task.type, task.id, task.from || null, "tâche " + task.type + " en échec : " + ((err && err.message) || "échec inconnu"), { status: "failed", fallback: task.fallback === true, latencyMs: task.latencyMs });
        }).then(function () {
          state.running--;
          task.reportedAt = isoNow();
          queueReport(buildReport());
          save();
          render();
          processQueue();
        });
      })(env);
    }
  }

  /* ---------- Réception d'une tâche ---------- */
  function receiveTask(env) {
    var originServer = null;
    if (env && isServerId(env.from)) originServer = canonicalServerId(env.from);
    else if (env && env.payload && isServerId(env.payload.originServer)) originServer = canonicalServerId(env.payload.originServer);
    var decision = decideTask(env);
    if (decision.decision === "duplicate") {
      var dup = state.tasks[env.id] || state.tasks[state.seenKeys[env.idempotencyKey]];
      if (dup) {
        dup.reportedAt = dup.reportedAt || isoNow();
        /* Rejeu sans ré-exécution : résultat d'origine, marqué replayed
           (même règle que les portails artistes et le registre v1.1). */
        var replay = Object.assign({}, dup, { result: Object.assign({}, dup.result || {}, { replayed: true, replayOf: dup.id }) });
        return Promise.resolve(replay);
      }
      return Promise.resolve(Object.assign({}, env));
    }
    if (decision.decision === "refused") {
      var refused = Object.assign({}, env, {
        status: "refused",
        result: { refused: true, reason: decision.reason, handoff: decision.handoff || null },
        reportedAt: isoNow()
      });
      state.tasks[env.id] = refused;
      if (env.idempotencyKey) state.seenKeys[env.idempotencyKey] = env.id;
      state.counters.refused++;
      if (decision.fallbackRefused) state.counters.fallbackRefused++;
      queueReport(buildReport());
      save();
      render();
      return Promise.resolve(Object.assign({}, refused));
    }
    var accepted = Object.assign({}, env, {
      status: "accepted",
      result: null,
      reportedAt: null,
      originServer: originServer,
      preferredServer: (env.payload && env.payload.preferredServer) || null,
      warning: decision.warning || null,
      handoffHint: decision.handoff || null,
      /* SECOURS : tâche hors rôle — signalée fallback: true partout (tâche, résultat, rapport). */
      fallback: decision.fallback === true,
      fallbackReason: decision.fallbackReason || null
    });
    state.tasks[env.id] = accepted;
    if (env.idempotencyKey) state.seenKeys[env.idempotencyKey] = env.id;
    state.counters.accepted++;
    /* PRIORITÉ DU RÔLE : une tâche dans le rôle passe devant les tâches de
       secours déjà en file (jamais devant la tâche en cours). */
    if (accepted.fallback === true) {
      state.queue.push(env.id);
    } else {
      var insertAt = state.queue.length;
      for (var qi = 0; qi < state.queue.length; qi++) {
        var q = state.tasks[state.queue[qi]];
        if (q && q.fallback === true) { insertAt = qi; break; }
      }
      state.queue.splice(insertAt, 0, env.id);
    }
    save();
    render();
    /* Reçu photographié AVANT processQueue : l'enveloppe interne passe à
       "running" dès l'exécution, l'appelant garde l'acceptation. */
    var receipt = Object.assign({}, accepted);
    processQueue();
    return Promise.resolve(receipt);
  }

  /* ---------- Migration d'une tâche vers l'autre serveur ---------- */
  /* Honnête : aucune route serveur→serveur n'existe — la migration est
     ENREGISTRÉE localement (rapport) et c'est le répartiteur / OMEGA qui
     re-livre l'enveloppe à l'autre serveur. Le module ne pousse rien seul. */
  function migrateTask(taskId, targetServer) {
    var task = state.tasks[taskId];
    var target = canonicalServerId(targetServer) || otherServerId(state.serverUsed || "fame-server");
    if (!task) return { ok: false, reason: "tâche inconnue : " + taskId };
    if (task.status === "running" || task.status === "done") {
      return { ok: false, reason: "tâche " + taskId + " déjà " + task.status + " — migration impossible" };
    }
    var qi = state.queue.indexOf(taskId);
    if (qi !== -1) state.queue.splice(qi, 1);
    task.status = "migrated";
    task.result = { migrated: true, targetServer: target, note: "migration enregistrée localement — re-livraison par le répartiteur / OMEGA (aucune poussée serveur→serveur directe n'existe)" };
    task.reportedAt = isoNow();
    state.counters.migrated++;
    queueReport(buildReport());
    save();
    render();
    return { ok: true, task: task, envelopeToRedeliver: task };
  }

  /* ---------- Rapport local (format §8, jamais envoyé) ---------- */
  function queueReport(report) {
    state.reports.push(report);
    if (state.reports.length > MAX_REPORTS) state.reports = state.reports.slice(-MAX_REPORTS);
  }

  function buildReport() {
    var load = getLoad();
    var checks = [];
    var last = state.checks[state.checks.length - 1];
    if (last) checks = last.checks.slice();
    checks.push({ name: "load", ok: load.level !== "sature", detail: "charge " + load.loadPct + " %, marge " + load.marginPct + " %, niveau " + load.level });
    checks.push({ name: "server_used", ok: !!state.serverUsed, detail: state.serverUsed ? ("serveur utilisé : " + state.serverUsed + " (" + (state.servers[state.serverUsed].latencyMs) + " ms)") : "aucun serveur joignable au dernier cycle" });
    checks.push({ name: "player", ok: state.lastPlayer.available === true, detail: state.lastPlayer.detail || "état du lecteur non mesuré" });
    var metrics = {
      tasks_running: state.running,
      tasks_queued: state.queue.length,
      load_pct: load.loadPct,
      margin_pct: load.marginPct,
      latency_ms_primary: state.servers["fame-server"].latencyMs,
      latency_ms_backup: state.servers["fame-server-backup"].latencyMs,
      checks_ok: state.counters.ok,
      checks_fail: state.counters.fail,
      tasks_accepted: state.counters.accepted,
      tasks_refused: state.counters.refused,
      tasks_done: state.counters.done,
      tasks_failed: state.counters.failed,
      tasks_migrated: state.counters.migrated,
      tasks_fallback_done: state.counters.fallbackDone,
      tasks_fallback_refused: state.counters.fallbackRefused,
      failover_count: state.failover.count,
      returns_to_primary: state.failover.returnsToPrimary,
      bank_entries: state.bank.entries.length,
      bank_bytes: bankBytes(),
      check_interval_ms: state.checkIntervalMs,
      links_ok: state.counters.linksOk,
      links_fail: state.counters.linksFail,
      mp3_ok: state.counters.mp3Ok,
      mp3_fail: state.counters.mp3Fail,
      player_actions: state.counters.playerActions
    };
    if (state.lastLinks.total !== null && state.lastLinks.total !== undefined) metrics.links_checked = state.lastLinks.total;
    if (state.lastMp3.total !== null && state.lastMp3.total !== undefined) metrics.mp3_checked = state.lastMp3.total;
    if (state.lastPlayer.state) metrics.player = { titreCourant: state.lastPlayer.state.titreCourant, enLecture: state.lastPlayer.state.enLecture, positionCycle: state.lastPlayer.state.positionCycle, restantsCycle: state.lastPlayer.state.restantsCycle, jouables: state.lastPlayer.state.jouables };
    return {
      app: APP_ID,
      at: state.lastAt || isoNow(),
      status: state.lastStatus,
      version: APP_VERSION,
      checks: checks,
      metrics: metrics,
      load: load,
      servers: load.servers,
      performance: computePerformance(),
      latency: getLatency(),
      calibration: {
        intervalMs: state.checkIntervalMs,
        level: state.calibration.level,
        reason: state.calibration.reason,
        adjustments: state.calibration.adjustments,
        rule: "saturé → 120 s ; tendu → 90 s ; ok + latence < 1 500 ms → 45 s ; ok sinon → 60 s ; deux serveurs injoignables → 120 s"
      },
      connectors: getConnectors(),
      /* SECOURS : toute tâche exécutée hors rôle est signalée ici (fallback: true). */
      fallback: {
        executed: state.fallbackLog.slice(),
        done: state.counters.fallbackDone,
        refused: state.counters.fallbackRefused,
        note: "Rôle spécifique = priorité ; les tâches ci-dessus ont été exécutées en secours (spécialiste saturé, hors ligne ou bascule), uniquement quand le portail pouvait les exécuter honnêtement (lecteur 45 tours, lectures HEAD/GET publiques). Les refus hors capacités sont comptés dans tasks_fallback_refused."
      },
      /* BANQUE (couche 1) : résultats réels accumulés par le portail expert — lisible par OMEGA. */
      bank: {
        total: state.bank.entries.length,
        maxEntries: MAX_BANK_ENTRIES,
        maxBytes: MAX_BANK_BYTES,
        bytes: bankBytes(),
        createdAt: state.bank.createdAt,
        byKind: (function () { var b = {}; state.bank.entries.forEach(function (e) { b[expandBankEntry(e).kind] = (b[expandBankEntry(e).kind] || 0) + 1; }); return b; })(),
        newestAt: state.bank.entries.length ? expandBankEntry(state.bank.entries[state.bank.entries.length - 1]).at : null,
        lastEntries: state.bank.entries.slice(-5).map(expandBankEntry)
      },
      needs: getStatus().needs,
      next_action: "prochaine vérification dans 60 s — rapports conservés localement, canal POST /api/omega/app-report inexistant (décision Steve D1)"
    };
  }

  /* ---------- Auto-vérification 60 s (2 serveurs mesurés) ---------- */
  function runCheck() {
    if (typeof document !== "undefined" && document.hidden) return Promise.resolve(null);
    var at = isoNow();
    var t0 = Date.now();
    var prevServerUsed = state.serverUsed;
    var primaryOk = null, backupOk = null, primaryLatencyMs = null;
    var results = [];
    function probe(serverId) {
      var s = state.servers[serverId];
      return timedGet(s.url + "/api/health", HEAD_TIMEOUT_MS).then(function (r) {
        s.ok = r.ok; s.latencyMs = r.ms; s.lastAt = at;
        return r;
      }).catch(function () {
        s.ok = false; s.latencyMs = null; s.lastAt = at;
        return { ok: false, status: null, ms: null };
      });
    }
    return Promise.all([probe("fame-server"), probe("fame-server-backup")]).then(function (res) {
      var p = res[0], b = res[1];
      primaryOk = !!p.ok; backupOk = !!b.ok; primaryLatencyMs = p.ms;
      if (p.ok) {
        state.serverUsed = "fame-server";
        results.push({ name: "server_health", ok: true, detail: "principal en ligne, " + p.ms + " ms" + (b.ok ? (" ; secours en ligne, " + b.ms + " ms") : " ; secours " + (b.status || "injoignable")) });
      } else if (b.ok) {
        state.serverUsed = "fame-server-backup";
        results.push({ name: "server_health", ok: true, detail: "principal " + (p.status || "injoignable") + " — BASCULE secours en ligne, " + b.ms + " ms" });
      } else {
        state.serverUsed = null;
        results.push({ name: "server_health", ok: false, detail: "principal " + (p.status || "injoignable") + ", secours " + (b.status || "injoignable") });
      }
      /* Auto-stabilisation : bascule et retour comptés. */
      var transition = noteServerTransition(prevServerUsed, state.serverUsed);
      if (transition) {
        results.push({ name: "failover", ok: true, detail: transition.direction === "primary-to-backup" ? ("BASCULE primaire→secours comptée (n° " + state.failover.count + ")") : transition.direction === "backup-to-primary" ? ("RETOUR au primaire compté (n° " + state.failover.returnsToPrimary + ")") : ("transition serveurs : " + transition.direction) });
      }
      /* Lecteur 45 tours : état réel via window.Lecteur45Tours. */
      var ps = readPlayerState();
      state.lastPlayer = {
        ok: ps.available, at: at, available: ps.available,
        detail: ps.available
          ? ("lecteur disponible — " + (ps.state && ps.state.titreCourant ? ("titre courant : " + ps.state.titreCourant) : "aucun titre courant") + (ps.state ? (" ; en lecture : " + String(ps.state.enLecture) + " ; cycle : " + ps.state.positionCycle + "/" + ps.state.jouables + " joués, " + ps.state.restantsCycle + " restants") : ""))
          : "lecteur 45 tours indisponible — player-engine.js non chargé ou page non ouverte",
        state: ps.state
      };
      results.push({ name: "player", ok: ps.available, detail: state.lastPlayer.detail });
      recordBank("player", "manage_player", null, "window.Lecteur45Tours (player-engine.js)", state.lastPlayer.detail, ps.state ? { titreCourant: ps.state.titreCourant, enLecture: ps.state.enLecture, positionCycle: ps.state.positionCycle, restantsCycle: ps.state.restantsCycle, jouables: ps.state.jouables, total: ps.state.total } : { available: false });
      /* Liens sortants : HEAD des liens absolus (échantillon de 20). */
      var urls = collectLinkUrls();
      if (!urls.length) {
        results.push({ name: "links", ok: true, detail: "aucun lien absolu dans le DOM — rien à vérifier (page non ouverte ?)" });
      } else {
        return headAll(urls, LINKS_SAMPLE_MAX).then(function (res2) {
          var fail = res2.filter(function (r) { return !r.ok; });
          state.counters.linksOk += res2.length - fail.length;
          state.counters.linksFail += fail.length;
          state.lastLinks = { ok: fail.length === 0, at: at, total: res2.length, okCount: res2.length - fail.length, failCount: fail.length, failures: fail.map(function (f) { return { url: f.url, status: f.status }; }) };
          results.push({ name: "links", ok: fail.length === 0, detail: (res2.length - fail.length) + "/" + res2.length + " lien(s) en ligne (HEAD)" + (urls.length > LINKS_SAMPLE_MAX ? (" — échantillon de " + res2.length + " sur " + urls.length) : "") + (fail.length ? (" — morts : " + fail.map(function (f) { return f.url; }).join(", ")) : "") });
          recordBank("link_verified", "verify_links", null, "DOM (échantillon " + res2.length + "/" + urls.length + ")", results[results.length - 1].detail, { total: res2.length, ok: res2.length - fail.length, fail: fail.length, sampledFrom: urls.length });
          return null;
        });
      }
      return null;
    }).then(function () {
      /* MP3 : échantillon de 10 maximum par cycle (pas tout le catalogue). */
      var urls = collectMp3Urls();
      if (!urls.length) {
        results.push({ name: "mp3", ok: true, detail: "aucun MP3 dans le DOM — rien à vérifier (page non ouverte ?)" });
        return null;
      }
      var sample = urls.slice(0, MP3_SAMPLE_MAX);
      return headAll(sample).then(function (res3) {
        var fail = res3.filter(function (r) { return !r.ok; });
        state.counters.mp3Ok += res3.length - fail.length;
        state.counters.mp3Fail += fail.length;
        state.lastMp3 = { ok: fail.length === 0, at: at, total: res3.length, okCount: res3.length - fail.length, failCount: fail.length, failures: fail.map(function (f) { return { url: f.url, status: f.status }; }) };
        results.push({ name: "mp3", ok: fail.length === 0, detail: (res3.length - fail.length) + "/" + res3.length + " MP3 échantillonné(s) en ligne (HEAD 200)" + (urls.length > sample.length ? (" — échantillon de " + sample.length + " sur " + urls.length) : "") + (fail.length ? (" — en échec : " + fail.map(function (f) { return f.url; }).join(", ")) : "") });
        recordBank("mp3_verified", "verify_mp3", null, "DOM (échantillon " + sample.length + "/" + urls.length + ")", results[results.length - 1].detail, { total: res3.length, ok: res3.length - fail.length, fail: fail.length, sampledFrom: urls.length });
        return null;
      });
    }).then(function () {
      /* Compteurs / Top 25 / Booking / discographie : lecture DOM (staging). */
      var top25Present = sectionPresent("top25");
      var top25Entries = top25Present === true ? countDom("#top25 li") : null;
      var bookingPresent = sectionPresent("booking");
      var discoCards = sectionPresent("discographie") === true
        ? countDom("#discographie .album-card, #discographie article, #discographie li")
        : null;
      state.lastCounters.top25Present = top25Present;
      state.lastCounters.top25Entries = top25Entries;
      state.lastCounters.bookingPresent = bookingPresent;
      state.lastCounters.discographyCards = discoCards;
      state.lastCounters.at = at;
      results.push({ name: "counters", ok: true, detail: "base approx. " + LISTENS_BASE_APPROX + " (documentée, non mesurée) ; Top 25 présent : " + String(top25Present) + " (" + top25Entries + " entrées) ; Booking présent : " + String(bookingPresent) + " ; cartes discographie : " + discoCards + " (staging seulement)" });
      recordBank("counter", "check_counters", null, "DOM portail Steve Fame", results[results.length - 1].detail, { baseApprox: LISTENS_BASE_APPROX, top25Present: top25Present, top25Entries: top25Entries, bookingPresent: bookingPresent });
      recordBank("top25", "check_counters", null, "DOM #top25", "Top 25 présent : " + String(top25Present) + " ; entrées : " + top25Entries + " (staging seulement)", { present: top25Present, entries: top25Entries, stagingOnly: true });
      recordBank("discography", "check_counters", null, "DOM #discographie + lecteur-playlist.json", "cartes discographie dans le DOM : " + discoCards + " ; playlist : " + PLAYLIST_TITLES_TOTAL + " titres / " + PLAYLIST_TITLES_PLAYABLE + " jouables", { cardsInDom: discoCards, playlistTotal: PLAYLIST_TITLES_TOTAL, playlistPlayable: PLAYLIST_TITLES_PLAYABLE });
      var load = computeLoad(state.running, state.queue.length, IDENTITY.maxConcurrent);
      results.push({ name: "load", ok: load.level !== "sature", detail: "charge " + load.loadPct + " %, marge " + load.marginPct + " % (" + load.level + ")" + (load.shedRecommended ? " — délestage recommandé" : "") });
      /* Latence du cycle + auto-calibration de l'intervalle. */
      var checkMs = Date.now() - t0;
      noteLatency("check", checkMs);
      var cal = applyCalibration(load.level, primaryLatencyMs, primaryOk, backupOk);
      results.push({ name: "calibration", ok: true, detail: "cycle en " + checkMs + " ms — prochain contrôle dans " + Math.round(state.checkIntervalMs / 1000) + " s (" + cal.reason + ")" });
      var allOk = results.every(function (r) { return r.ok; });
      var entry = { at: at, ok: allOk, checks: results };
      state.checks.push(entry);
      if (state.checks.length > MAX_CHECKS) state.checks = state.checks.slice(-MAX_CHECKS);
      if (allOk) state.counters.ok++; else state.counters.fail++;
      state.lastAt = at;
      /* Branche down (correctif ronde 5 IA, BETA B5) : le check
         server_health n'est ok:false que quand les DEUX serveurs
         échouent — une panne totale s'affiche « hors ligne », jamais
         « dégradé ». */
      var serversDown = results.some(function (r) { return r.name === "server_health" && !r.ok; });
      state.lastStatus = allOk ? "ok" : (serversDown ? "down" : (load.level === "sature" ? "sature" : "degraded"));
      save();
      render();
      return entry;
    });
  }

  /* ---------- Rendu (éléments optionnels, branchement documenté) ---------- */
  function render() {
    var st = el("sf-sa-status");
    if (st) {
      st.textContent = state.lastAt
        ? ("Steve Fame — Sous-assistant Portail : " + (state.lastStatus === "ok" ? "en ligne (staging)" : state.lastStatus === "sature" ? "saturé (staging) — bascule serveur requise" : state.lastStatus === "down" ? "hors ligne" : state.lastStatus === "degraded" ? "dégradé (staging) — voir le détail ci-dessous" : "état inconnu (staging)") + " — dernière vérification " + fmtTime(state.lastAt) + ".")
        : "Steve Fame — Sous-assistant Portail : démarrage… (staging)";
    }
    var lc = el("sf-sa-last-check");
    if (lc) lc.textContent = "Dernière vérification : " + (state.lastAt ? fmtTime(state.lastAt) : "jamais");
    var ct = el("sf-sa-counters");
    if (ct) {
      var load = getLoad();
      var perf = computePerformance();
      ct.textContent = "Vérifications réussies : " + state.counters.ok + " · en échec : " + state.counters.fail +
        " · tâches acceptées : " + state.counters.accepted + " · refusées : " + state.counters.refused +
        " · terminées : " + state.counters.done + " · migrées : " + state.counters.migrated +
        " · liens OK : " + state.counters.linksOk + " · liens morts : " + state.counters.linksFail +
        " · MP3 OK : " + state.counters.mp3Ok + " · MP3 en échec : " + state.counters.mp3Fail +
        " · actions lecteur : " + state.counters.playerActions +
        " · secours exécutés : " + state.counters.fallbackDone + " · secours refusés : " + state.counters.fallbackRefused +
        " · banque : " + state.bank.entries.length + " entrée(s), " + bankBytes() + " o" +
        " · réussite tâches : " + (perf.tasks.rate === null ? "non mesurée" : perf.tasks.rate + " %") +
        " · réussite vérifications : " + (perf.checks.rate === null ? "non mesurée" : perf.checks.rate + " %") +
        " · latence tâches moy. : " + (state.latency.task.avgMs === null ? "—" : state.latency.task.avgMs + " ms") +
        " · intervalle : " + Math.round(state.checkIntervalMs / 1000) + " s" +
        " · bascules : " + state.failover.count + " · retours primaire : " + state.failover.returnsToPrimary +
        " · charge : " + load.loadPct + " % (marge " + load.marginPct + " %) · serveur : " + (state.serverUsed || "aucun");
    }
    var pre = el("sf-sa-report-json");
    if (pre) {
      try { pre.textContent = JSON.stringify(buildReport(), null, 2); }
      catch (e) { pre.textContent = "{}"; }
    }
  }

  /* Prochain contrôle planifié selon l'intervalle auto-calibré courant. */
  function scheduleNextCheck() {
    if (typeof document === "undefined") return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () {
      timer = null;
      if (document.visibilityState === "visible") {
        runCheck().then(function () { scheduleNextCheck(); }, function () { scheduleNextCheck(); });
      } else {
        scheduleNextCheck();
      }
    }, state.checkIntervalMs);
  }

  /* ---- Branchement livraison (ALPHA B1, 2026-12-06) --------------
     À son chargement navigateur, le module s'abonne à ses livraisons
     et achemine chaque enveloppe vers receiveTask(). Si OmegaDispatch
     est chargé sur la page, on utilise son listenDelivery() ; sinon
     (cas réel des pages modules, qui ne chargent pas
     omega-dispatch.js), un récepteur local lit la même boîte
     partagée (localStorage omega.dispatch.inbox.<site>.v1 +
     BroadcastChannel « omega-dispatch » + événement storage +
     polling 5 s) avec la même déduplication par idempotencyKey.
     En Node/tests (ni window ni document, ni répartiteur fourni),
     rien n'est branché : le test appelle
     subscribeDelivery(dispatch) explicitement. */
  var DELIVERY_CHANNEL = "omega-dispatch";
  var DELIVERY_POLL_MS = 5000;
  var deliverySubscribed = false;
  var deliveryDispatch = null;
  var deliverySeen = {};
  function deliveryLoadJSON(key, fallback) {
    try { var v = (typeof localStorage !== "undefined") ? localStorage.getItem(key) : null; return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function deliverySaveJSON(key, val) {
    try { if (typeof localStorage !== "undefined") localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* stockage indisponible : déduplication en mémoire seulement */ }
  }
  function deliverToReceiveTask(env) {
    var result;
    try { result = receiveTask(env); } catch (e) { result = { status: "failed", error: "receiveTask en échec : " + ((e && e.message) || String(e)) }; }
    var D = deliveryDispatch || ((typeof window !== "undefined" && window.OmegaDispatch) ? window.OmegaDispatch : null);
    if (D && typeof D.ackDelivery === "function") {
      try { Promise.resolve(result).then(function (r) { try { D.ackDelivery(r, env); } catch (e) { /* accusé perdu : tâche déjà exécutée */ } }); } catch (e) { /* pas de promesse : accusé ignoré */ }
    }
    return result;
  }
  function subscribeDelivery(dispatch) {
    if (deliverySubscribed) return { ok: true, already: true };
    var D = dispatch || ((typeof window !== "undefined" && window.OmegaDispatch) ? window.OmegaDispatch : null);
    if (D && typeof D.listenDelivery === "function") {
      var sub = null;
      try { sub = D.listenDelivery(IDENTITY.id, function (env) { deliverToReceiveTask(env); }); } catch (e) { return { ok: false, error: "listenDelivery en échec : " + ((e && e.message) || String(e)) }; }
      if (sub && sub.ok) {
        deliverySubscribed = true;
        deliveryDispatch = D;
        return { ok: true, via: "dispatch", stop: function () { deliverySubscribed = false; deliveryDispatch = null; return sub.stop(); } };
      }
      return (sub && typeof sub === "object") ? sub : { ok: false, error: "listenDelivery sans résultat" };
    }
    if (typeof window === "undefined" || typeof document === "undefined") {
      return { ok: false, error: "livraison non branchée : ni OmegaDispatch ni navigateur (Node/test) — appeler subscribeDelivery(dispatch) explicitement." };
    }
    /* Récepteur local : même protocole que omega-dispatch.js. */
    var siteId = IDENTITY.id;
    function inboxKey() { return "omega.dispatch.inbox." + siteId + ".v1"; }
    function seenKey() { return "omega.dispatch.seen." + siteId + ".v1"; }
    function hasSeen(key) { return !!deliverySeen[key] || deliveryLoadJSON(seenKey(), []).indexOf(key) !== -1; }
    function markSeen(key) {
      deliverySeen[key] = true;
      var seen = deliveryLoadJSON(seenKey(), []);
      if (seen.indexOf(key) === -1) { seen.push(key); if (seen.length > 200) seen = seen.slice(-200); deliverySaveJSON(seenKey(), seen); }
    }
    function receive(env) {
      if (!env || typeof env !== "object") return;
      var key = env.idempotencyKey || env.id;
      if (!key || hasSeen(key)) return; /* déjà remise : jamais deux fois */
      markSeen(key);
      deliverToReceiveTask(env);
    }
    function drainInbox() { deliveryLoadJSON(inboxKey(), []).forEach(function (r) { if (r && r.envelope) receive(r.envelope); }); }
    if (typeof localStorage === "undefined" && typeof BroadcastChannel === "undefined") {
      return { ok: false, error: "livraison non branchée : aucun canal disponible (ni localStorage ni BroadcastChannel)." };
    }
    drainInbox();
    var bc = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        bc = new BroadcastChannel(DELIVERY_CHANNEL);
        bc.onmessage = function (ev) { var d = ev && ev.data; if (d && d.channel === DELIVERY_CHANNEL && d.envelope && (!d.site || d.site === siteId)) receive(d.envelope); };
      } catch (e) { bc = null; }
    }
    function onStorage(ev) { if (ev && ev.key === inboxKey()) drainInbox(); }
    if (typeof window.addEventListener === "function") window.addEventListener("storage", onStorage);
    var timer = null;
    if (typeof localStorage !== "undefined") {
      timer = setInterval(drainInbox, DELIVERY_POLL_MS);
      if (timer && typeof timer.unref === "function") { try { timer.unref(); } catch (e) {} }
    }
    deliverySubscribed = true;
    return { ok: true, via: "local", stop: function () {
      if (bc) { try { bc.close(); } catch (e) {} }
      if (typeof window.removeEventListener === "function") window.removeEventListener("storage", onStorage);
      if (timer) clearInterval(timer);
      deliverySubscribed = false;
      return { ok: true };
    } };
  }

  function start() {
    if (started) return;
    started = true;
    subscribeDelivery();
    load();
    render();
    setTimeout(function () {
      runCheck().then(function () { scheduleNextCheck(); }, function () { scheduleNextCheck(); });
    }, 2000);
    if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
      document.addEventListener("visibilitychange", function () {
        if (!document.hidden) runCheck();
      });
    }
  }

  /* Auto-gestion des opérations (phase 4) : le site opère SES opérations
     lui-même — vérification fraîche (runCheck) + rapport (buildReport) —
     sous supervision d'OMEGA. Retourne une promesse { site, at, ok,
     status, report } honnête : une opération non exécutée est déclarée
     non exécutée (jamais ok:true sans effet). */
  function runOperations() {
    var at = isoNow();
    try {
      return runCheck().then(function (entry) {
        var report = null;
        try { report = buildReport(); } catch (e) { report = null; }
        if (!entry && !report) return { site: "stevefame", at: at, ok: false, status: "unknown", error: "runCheck non exécuté (page masquée ou erreur) — aucune opération simulée." };
        var status = report ? report.status : (entry ? (entry.ok ? "ok" : "degraded") : "unknown");
        return { site: "stevefame", at: at, ok: true, status: status, report: report, lastCheckAt: entry ? entry.at : null };
      }, function (err) {
        return { site: "stevefame", at: at, ok: false, status: "error", error: "runCheck en échec : " + ((err && err.message) || String(err)) + " — aucune opération simulée." };
      });
    } catch (e) {
      return Promise.resolve({ site: "stevefame", at: at, ok: false, status: "error", error: "runOperations en échec : " + ((e && e.message) || String(e)) });
    }
  }

  var api = {
    identity: IDENTITY,
    start: start,
    runCheck: runCheck,
    runOperations: runOperations,
    receiveTask: receiveTask,
    subscribeDelivery: subscribeDelivery,
    migrateTask: migrateTask,
    getLoad: getLoad,
    getStatus: getStatus,
    buildReport: buildReport,
    getBank: getBank,
    recordBank: recordBank,
    getReports: function () { return state.reports.slice(); },
    getTasks: function () { return Object.keys(state.tasks).map(function (k) { return state.tasks[k]; }); },
    /* Fonctions pures exportées pour les tests (harnais Node). */
    validateEnvelope: validateEnvelope,
    decideTask: decideTask,
    computeLoad: computeLoad,
    computePerformance: computePerformance,
    computeCheckInterval: computeCheckInterval,
    getConnectors: getConnectors,
    getLatency: getLatency,
    makeIdempotencyKey: makeIdempotencyKey,
    seqOfId: seqOfId,
    constants: { LISTENS_BASE_APPROX: LISTENS_BASE_APPROX, LISTENS_BASE_AT: LISTENS_BASE_AT, PLAYLIST_TITLES_TOTAL: PLAYLIST_TITLES_TOTAL, PLAYLIST_TITLES_PLAYABLE: PLAYLIST_TITLES_PLAYABLE, MP3_SAMPLE_MAX: MP3_SAMPLE_MAX, LINKS_SAMPLE_MAX: LINKS_SAMPLE_MAX, MAX_BANK_ENTRIES: MAX_BANK_ENTRIES, MAX_BANK_BYTES: MAX_BANK_BYTES, CAL_BASE_MS: CAL_BASE_MS, CAL_OK_FAST_MS: CAL_OK_FAST_MS, CAL_TENDU_MS: CAL_TENDU_MS, CAL_SATURE_MS: CAL_SATURE_MS },
    _state: state,
    _resetForTests: function () {
      state.tasks = {}; state.queue = []; state.running = 0; state.seenKeys = {};
      state.checks = []; state.reports = []; state.fallbackLog = [];
      state.counters = { ok: 0, fail: 0, accepted: 0, refused: 0, done: 0, failed: 0, migrated: 0, linksOk: 0, linksFail: 0, mp3Ok: 0, mp3Fail: 0, fallbackDone: 0, fallbackRefused: 0, playerActions: 0 };
      state.lastAt = null; state.lastStatus = "unknown"; state.serverUsed = null;
      state.servers["fame-server"] = { id: "fame-server", role: "primary", url: PRIMARY, ok: null, latencyMs: null, lastAt: null };
      state.servers["fame-server-backup"] = { id: "fame-server-backup", role: "backup", url: BACKUP, ok: null, latencyMs: null, lastAt: null };
      state.lastLinks = { ok: null, at: null, total: null, okCount: null, failCount: null, failures: [] };
      state.lastMp3 = { ok: null, at: null, total: null, okCount: null, failCount: null, failures: [] };
      state.lastPlayer = { ok: null, at: null, available: null, detail: null, state: null };
      state.lastCounters = { ok: null, at: null, listensBaseApprox: LISTENS_BASE_APPROX, listensRoute: null, promoRoute: null, top25Present: null, top25Entries: null, bookingPresent: null, discographyCards: null };
      state.bank = { entries: [], createdAt: null };
      state.checkIntervalMs = CAL_BASE_MS;
      state.calibration = { intervalMs: CAL_BASE_MS, baseMs: CAL_BASE_MS, level: null, reason: "intervalle initial 60 s", lastAt: null, adjustments: 0 };
      state.latency = {
        task: { count: 0, totalMs: 0, minMs: null, maxMs: null, lastMs: null, avgMs: null },
        check: { count: 0, totalMs: 0, minMs: null, maxMs: null, lastMs: null, avgMs: null }
      };
      state.failover = { count: 0, returnsToPrimary: 0, lastAt: null, lastDirection: null, history: [] };
    }
  };

  if (typeof window !== "undefined") window.SteveFameSubAssistant = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }
})();
