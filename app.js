/* Rise: My Heroine Journey — Offline Personal Growth Engine (Patched + Daily News) */
(function () {
  "use strict";

  const LIVE_KEY = "rise_heroine_v1_live";
  const TEST_KEY = "rise_heroine_v1_test";
  const MODE_KEY = "rise_heroine_v1_mode";
  const NEWS_CACHE_KEY = "rise_heroine_v1_news_cache"; // Separate from backup-critical data
  const START_DATE = "2027-01-01";
  const CHEST_DAYS = [1, 3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 300, 365];
  const LEVELS = [
    { name: "Seeker", minXp: 0 },
    { name: "Warrior", minXp: 300 },
    { name: "Guardian", minXp: 900 },
    { name: "Enchantress", minXp: 2000 },
    { name: "Queen", minXp: 4000 },
    { name: "Legend", minXp: 7500 }
  ];

  // Retained array structure for compatibility; self-correction note at index 17 removed.
  const FACTS = [
    "Octopuses have three hearts and blue copper-based blood.",
    "Honey never spoils when sealed away from moisture; archaeologists have found edible pots thousands of years old.",
    "A day on Venus is longer than a year on Venus because it rotates so slowly.",
    "Bananas are berries botanically, while strawberries are not.",
    "Light from the Sun takes about eight minutes and twenty seconds to reach Earth.",
    "Space is completely silent because sound needs a medium like air or water to travel.",
    "Wombat droppings are cube-shaped, which helps keep them from rolling away.",
    "The human brain uses roughly 20 percent of the body's resting energy.",
    "Sharks existed on Earth before trees appeared.",
    "Water can boil and freeze at the same time under specific pressure conditions called the triple point.",
    "Cows have best friends and can experience stress when separated.",
    "A single bolt of lightning is hotter than the surface of the Sun.",
    "Sea otters hold hands while sleeping so they do not drift apart.",
    "The Eiffel Tower grows taller in summer due to thermal expansion of iron.",
    "Butterflies taste with their feet.",
    "Saturn's rings are mostly ice particles and rock, and are remarkably thin for their width.",
    "Humans share about 60 percent of their DNA with bananas.",
    "There are far more stars in the observable universe than trees on Earth.",
    "A group of flamingos is called a flamboyance.",
    "Mount Everest grows a few millimetres each year due to tectonic uplift.",
    "Bamboo is a fast-growing grass, not a woody tree.",
    "The Pacific Ocean is larger than all Earth's land masses combined.",
    "Sloths can hold their breath longer than dolphins under water.",
    "Glass is made mainly from sand heated until it melts and cools without crystallising.",
    "Polar bear fur is translucent, not white; it scatters light.",
    "An adult human skeleton has 206 bones, while babies are born with more that fuse.",
    "Crows can recognise human faces and remember favours or grudges.",
    "The shortest war in recorded history lasted under an hour between Britain and Zanzibar in 1896.",
    "Moonquakes can last longer than earthquakes because dry rock rings like a bell.",
    "Avocados are technically single-seeded berries.",
    "Hot water can freeze faster than cold water in certain conditions, known as the Mpemba effect.",
    "The heart beats roughly 100,000 times a day.",
    "Chameleons change colour mainly for temperature regulation and signalling, not just camouflage.",
    "A jiffy is also a real physics term for a very short time interval.",
    "Dolphins call each other by unique whistle patterns like names.",
    "Antarctica is the driest, windiest continent on Earth.",
    "Saturn has dozens of confirmed moons, including Titan with a thick atmosphere.",
    "The human nose can distinguish a vast range of scents.",
    "Pigeons can recognise themselves in mirrors.",
    "Tardigrades can survive extreme vacuum and dehydration in a dormant state.",
    "A bolt of titanium is much lighter than steel of similar strength.",
    "Coral reefs support roughly a quarter of all marine species despite covering under one percent of the ocean floor.",
    "Bamboo shoots are edible and rich in fibre.",
    "Sound travels about four times faster in water than in air.",
    "The Library of Alexandria was one of the ancient world's greatest centres of scholarship.",
    "Mangroves protect coastlines from erosion and storm surges.",
    "Rabbits have nearly 360-degree vision.",
    "Mercury is the closest planet to the Sun, yet Venus is hotter due to its greenhouse atmosphere.",
    "A rainbow is a full circle; from the ground we usually see an arc.",
    "Spiders produce silk with remarkable tensile strength relative to weight.",
    "Tea is the second most consumed beverage globally after water.",
    "The human eye can detect a single photon under ideal dark-adapted conditions.",
    "Calendars evolved from lunar and solar cycles to coordinate agriculture and seasons.",
    "Elephants mourn and touch the bones of their dead.",
    "Magnetic compasses helped transform global navigation centuries ago.",
    "Trees share nutrients underground through fungal networks.",
    "The Sahara was greener thousands of years ago during humid climate cycles.",
    "Morse code was designed around letter frequency so common letters used shorter signals.",
    "Peanuts are legumes, not tree nuts.",
    "The Great Wall of China is a network of walls and fortifications built across dynasties.",
    "Blue whales are the largest animals known to have ever lived.",
    "Paper was first invented in Han-dynasty China before spreading worldwide.",
    "Sleep helps clear metabolic waste and consolidate memory.",
    "Cinnamon comes from the inner bark of Cinnamomum trees."
  ];

  const DEFAULT_SCHEDULES = [
    {
      id: "morning",
      name: "Morning",
      tasks: [
        { id: "m1", title: "Set intentions and visualise success", core: false },
        { id: "m2", title: "Plan the day using my roadmap", core: false },
        { id: "m3", title: "Morning walk", core: false },
        { id: "m4", title: "Brahmi water and fill bottle", core: false },
        { id: "m5", title: "Yoga and exercise", core: true },
        { id: "m6", title: "Charge mobile and laptop", core: false },
        { id: "m7", title: "Meditation, chanting, Pranayama and Bhramari", core: false },
        { id: "m8", title: "Eat dry fruits", core: false },
        { id: "m9", title: "Call parents", core: false },
        { id: "m10", title: "Bath, comb hair and morning prayer", core: false },
        { id: "m11", title: "Read or watch news", core: false },
        { id: "m12", title: "Practise English speaking", core: true },
        { id: "m13", title: "Speed typing", core: false }
      ]
    },
    {
      id: "afternoon",
      name: "Afternoon",
      tasks: [
        { id: "a1", title: "Work on course", core: true },
        { id: "a2", title: "Solve a LeetCode problem", core: true },
        { id: "a3", title: "Help Mom cook", core: false },
        { id: "a4", title: "Go to shop", core: false },
        { id: "a5", title: "Web development practice", core: false },
        { id: "a6", title: "Learn a keyboard shortcut or tech topic", core: false }
      ]
    },
    {
      id: "evening",
      name: "Evening",
      tasks: [
        { id: "e1", title: "Evening prayer", core: false },
        { id: "e2", title: "Trataka meditation", core: false },
        { id: "e3", title: "Read Ramam Skandam", core: false },
        { id: "e4", title: "Face and hair care", core: false },
        { id: "e5", title: "Tidy my surroundings", core: false },
        { id: "e6", title: "Write diary and gratitude", core: false },
        { id: "e7", title: "Sleep on time for 8 hours", core: true }
      ]
    }
  ];

  const DEFAULT_BONUS = [
    "Left-hand practice", "Growth mindset", "Stayed calm", "No harsh words",
    "Did not waste time", "Good posture", "Mindful nose breathing",
    "Observed carefully", "Inspirational speech", "Confidence practice",
    "Visualised myself as the main character"
  ].map((t, i) => ({ id: "b" + i, title: t }));

  const DEFAULT_SOMETIMES = [
    "Aadhaar work", "Passport work", "Tongue twisters",
    "Memory games", "Learn something new", "LinkedIn profile and activity"
  ].map((t, i) => ({ id: "s" + i, title: t, done: false }));

  function createDefaultState() {
    return {
      profile: { name: "Heroine", lastBackupReminderWeek: "", newsWebAppUrl: "" },
      testOffsetDays: 0,
      schedules: JSON.parse(JSON.stringify(DEFAULT_SCHEDULES)),
      bonusHabits: JSON.parse(JSON.stringify(DEFAULT_BONUS)),
      sometimesTasks: JSON.parse(JSON.stringify(DEFAULT_SOMETIMES)),
      history: {}, // dateKey -> { completedIds: [], bonusIds: [], snapshotCoreIds: [], snapshotTaskTitles: {}, xpAwardedIds: [], xpAwardedBonusIds: [] }
      goals: {
        weekly: [
          { id: "gw1", title: "Solve LeetCode problems this week", target: 5, current: 0, periodKey: "", rewarded: false }
        ],
        monthly: [
          { id: "gm1", title: "Complete core course modules this month", target: 12, current: 0, periodKey: "", rewarded: false }
        ],
        longTerm: [
          { id: "gl1", title: "LeetCode / DSA", notes: "Build strong pattern mastery and consistency.", progress: 15 },
          { id: "gl2", title: "Web Development", notes: "Ship real responsive projects from scratch.", progress: 20 },
          { id: "gl3", title: "Confident English Speaking", notes: "Daily speaking drills, clarity, and poise.", progress: 25 },
          { id: "gl4", title: "Course Completion", notes: "Finish structured curriculum ahead of schedule.", progress: 10 }
        ]
      },
      journal: {},
      newsHistory: {}, // dateKey -> { read: bool, explanation: string }
      dreams: [],
      rewards: {
        xp: 0,
        claimedKeys: [],
        chests: [],
        messageDeck: [],
        badges: []
      }
    };
  }

  let currentMode = localStorage.getItem(MODE_KEY) === "test" ? "test" : "live";
  let currentPage = "today";
  let selectedProgressView = "daily";
  let progressCursorDate = "";
  let selectedHeatDate = "";
  let journalSearchDate = "";
  let selectedNewsDate = "";
  let newsStatusMessage = "";
  let state = loadState();

  function storageKey() {
    return currentMode === "test" ? TEST_KEY : LIVE_KEY;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(storageKey());
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const merged = Object.assign(createDefaultState(), parsed);
      merged.profile = Object.assign(createDefaultState().profile, parsed.profile || {});
      merged.goals = Object.assign(createDefaultState().goals, parsed.goals || {});
      merged.rewards = Object.assign(createDefaultState().rewards, parsed.rewards || {});
      return merged;
    } catch (_) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(storageKey(), JSON.stringify(state));
      return true;
    } catch (_) {
      alert("Storage is full. Export a JSON backup in Settings and remove large Dream Board photos.");
      return false;
    }
  }

  function loadNewsCache() {
    try {
      const raw = localStorage.getItem(NEWS_CACHE_KEY);
      return raw ? JSON.parse(raw) : { editions: {} };
    } catch (_) {
      return { editions: {} };
    }
  }

  function saveNewsEdition(edition) {
    if (!edition || !edition.dateKey) return;
    const cache = loadNewsCache();
    cache.editions[edition.dateKey] = edition;
    const keys = Object.keys(cache.editions).sort();
    while (keys.length > 30) {
      const oldest = keys.shift();
      delete cache.editions[oldest];
    }
    try {
      localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify(cache));
    } catch (_) {
      // News cache is isolated from backup-critical data; trim oldest if quota hit
      const k2 = Object.keys(cache.editions).sort();
      if (k2.length > 1) {
        delete cache.editions[k2[0]];
        try { localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify(cache)); } catch (__) {}
      }
    }
  }

  // 4:00 AM local time day key (single source of truth for Journal, Calendar, Streaks, Reports)
  function getEffectiveDate(offsetExtraDays = 0) {
    const now = new Date();
    const shifted = new Date(now.getTime() - 4 * 60 * 60 * 1000);
    shifted.setDate(shifted.getDate() + (state.testOffsetDays || 0) + offsetExtraDays);
    return formatDateKey(shifted);
  }

  function parseDateKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function formatDateKey(dt) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function addDaysKey(key, delta) {
    const dt = parseDateKey(key);
    dt.setDate(dt.getDate() + delta);
    return formatDateKey(dt);
  }

  function getWeekKeyMonSun(dateKey) {
    const dt = parseDateKey(dateKey);
    const day = dt.getDay(); // 0=Sun, 1=Mon..6=Sat
    const diffToMon = day === 0 ? -6 : 1 - day;
    const mon = new Date(dt);
    mon.setDate(dt.getDate() + diffToMon);
    return formatDateKey(mon);
  }

  function getMonthKey(dateKey) {
    return String(dateKey || "").slice(0, 7);
  }

  function getCurrentCoreIds() {
    const ids = [];
    state.schedules.forEach(s => s.tasks.forEach(t => { if (t.core) ids.push(t.id); }));
    return ids;
  }

  function getTaskTitleMap() {
    const map = {};
    state.schedules.forEach(s => s.tasks.forEach(t => { map[t.id] = t.title; }));
    return map;
  }

  function ensureHistoryEntry(dateKey) {
    if (!state.history[dateKey]) {
      state.history[dateKey] = {
        completedIds: [],
        bonusIds: [],
        snapshotCoreIds: getCurrentCoreIds(),
        snapshotTaskTitles: getTaskTitleMap(),
        xpAwardedIds: [],
        xpAwardedBonusIds: []
      };
    } else {
      const e = state.history[dateKey];
      if (!Array.isArray(e.completedIds)) e.completedIds = [];
      if (!Array.isArray(e.bonusIds)) e.bonusIds = [];
      if (!Array.isArray(e.snapshotCoreIds)) e.snapshotCoreIds = getCurrentCoreIds();
      if (!e.snapshotTaskTitles) e.snapshotTaskTitles = getTaskTitleMap();
      if (!Array.isArray(e.xpAwardedIds)) e.xpAwardedIds = [];
      if (!Array.isArray(e.xpAwardedBonusIds)) e.xpAwardedBonusIds = [];
    }
    return state.history[dateKey];
  }

  function refreshGoalPeriods(todayKey) {
    const wk = getWeekKeyMonSun(todayKey);
    const mk = getMonthKey(todayKey);
    state.goals.weekly.forEach(g => {
      if (!g.periodKey) g.periodKey = wk;
      else if (g.periodKey !== wk) {
        g.periodKey = wk;
        g.current = 0;
        g.rewarded = false;
      }
    });
    state.goals.monthly.forEach(g => {
      if (!g.periodKey) g.periodKey = mk;
      else if (g.periodKey !== mk) {
        g.periodKey = mk;
        g.current = 0;
        g.rewarded = false;
      }
    });
  }

  function isDayCoreComplete(dateKey) {
    const entry = state.history[dateKey];
    if (!entry) return false;
    const cores = entry.snapshotCoreIds && entry.snapshotCoreIds.length ? entry.snapshotCoreIds : getCurrentCoreIds();
    if (!cores.length) return true;
    return cores.every(id => entry.completedIds.includes(id));
  }

  // Reconcile XP strictly from ticked tasks in history (no drift, no farming)
  function reconcileXpFromHistory() {
    const coreSet = new Set(getCurrentCoreIds());
    let total = 0;
    Object.keys(state.history).forEach(dk => {
      const e = state.history[dk];
      const snapCores = Array.isArray(e.snapshotCoreIds) ? new Set(e.snapshotCoreIds) : coreSet;
      const done = Array.isArray(e.completedIds) ? e.completedIds : [];
      done.forEach(tid => {
        total += snapCores.has(tid) ? 20 : 5;
      });
      const bonus = Array.isArray(e.bonusIds) ? e.bonusIds : [];
      total += bonus.length * 5;
    });
    state.rewards.xp = total;
  }

  function nextHeroineMessage() {
    const total = HEROINE_MESSAGES.length;
    if (!Array.isArray(state.rewards.messageDeck) || state.rewards.messageDeck.length === 0) {
      const deck = Array.from({ length: total }, (_, i) => i);
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      state.rewards.messageDeck = deck;
    }
    const idx = state.rewards.messageDeck.pop();
    return HEROINE_MESSAGES[idx % total];
  }

  function grantChest(key, label, dateKey) {
    if (state.rewards.claimedKeys.includes(key)) return;
    state.rewards.claimedKeys.push(key);
    state.rewards.chests.unshift({
      id: "chest_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      label,
      message: nextHeroineMessage(),
      dateKey,
      opened: false
    });
  }

  // Fresh calculation from saved history — never mutates past "shielded" flags
  function computeStreaksAndShields(todayKey) {
    const start = parseDateKey(START_DATE);
    const today = parseDateKey(todayKey);
    const shieldedDates = new Set();
    if (today < start) {
      return { currentStreak: 0, longestStreak: 0, shields: 0, hadBreakBeforeToday: false, shieldedDates };
    }

    let streak = 0;
    let longest = 0;
    let shields = 0;
    let earnedShieldMilestones = 0;
    let hadBreakBeforeToday = false;

    const cursor = new Date(start);
    while (cursor <= today) {
      const dk = formatDateKey(cursor);
      const isToday = dk === todayKey;
      const done = isDayCoreComplete(dk);

      if (done) {
        streak += 1;
        if (streak > longest) longest = streak;
        const milestones = Math.floor(streak / 7);
        if (milestones > earnedShieldMilestones) {
          shields = Math.min(2, shields + (milestones - earnedShieldMilestones));
          earnedShieldMilestones = milestones;
        }
      } else if (!isToday) {
        if (shields > 0 && streak > 0) {
          shields -= 1;
          shieldedDates.add(dk);
        } else {
          if (streak > 0) hadBreakBeforeToday = true;
          streak = 0;
        }
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    return { currentStreak: streak, longestStreak: longest, shields, hadBreakBeforeToday, shieldedDates };
  }

  function evaluateRewards(todayKey) {
    reconcileXpFromHistory();
    const stats = computeStreaksAndShields(todayKey);
    if (isDayCoreComplete(todayKey)) {
      CHEST_DAYS.forEach(d => {
        if (stats.currentStreak >= d) grantChest(`streak_${d}`, `Streak Day ${d} Chest`, todayKey);
      });
      if (stats.hadBreakBeforeToday && stats.currentStreak === 1) {
        grantChest(`comeback_${todayKey}`, "Comeback Chest", todayKey);
      }
    }
    const lvl = getLevelInfo(state.rewards.xp);
    LEVELS.forEach(l => {
      if (state.rewards.xp >= l.minXp && !state.rewards.badges.includes(l.name)) {
        state.rewards.badges.push(l.name);
      }
    });
    return { stats, lvl };
  }

  function getLevelInfo(xp) {
    let current = LEVELS[0];
    for (let i = 0; i < LEVELS.length; i++) {
      if (xp >= LEVELS[i].minXp) current = LEVELS[i];
    }
    return { name: current.name, minXp: current.minXp };
  }

  function getGreeting() {
    const h = new Date().getHours();
    const name = state.profile.name || "Heroine";
    if (h < 12) return `Good morning, ${name}`;
    if (h < 17) return `Good afternoon, ${name}`;
    return `Good evening, ${name}`;
  }

  function getQuoteOfDay(dateKey) {
    let sum = 0;
    for (let i = 0; i < dateKey.length; i++) sum += dateKey.charCodeAt(i);
    return HEROINE_MESSAGES[sum % HEROINE_MESSAGES.length];
  }

  function launchConfetti() {
    const colors = ["#f6ce70", "#9b5cff", "#5be7ff", "#ff6fb5", "#4be3a8"];
    for (let i = 0; i < 36; i++) {
      const el = document.createElement("div");
      el.className = "confetti-piece";
      el.style.left = Math.random() * 100 + "vw";
      el.style.background = colors[i % colors.length];
      el.style.animationDelay = (Math.random() * 0.45) + "s";
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 2700);
    }
  }

  function openChestById(chestId) {
    const chest = state.rewards.chests.find(c => c.id === chestId);
    if (!chest) return;
    chest.opened = true;
    saveState();
    launchConfetti();
    document.getElementById("chestModalTitle").textContent = chest.label;
    document.getElementById("chestModalMsg").textContent = chest.message;
    document.getElementById("chestModal").classList.add("open");
    render();
  }

  function renderHud(todayKey, stats, lvl) {
    document.getElementById("headerSub").textContent = `${getGreeting()} · Day Key: ${todayKey} (4:00 AM reset)`;
    const flamePill = document.getElementById("flamePill");
    flamePill.className = "pill " + (
      stats.currentStreak >= 30 ? "pill-flame-4" :
      stats.currentStreak >= 14 ? "pill-flame-3" :
      stats.currentStreak >= 7 ? "pill-flame-2" : "pill-flame-1"
    );
    flamePill.textContent = `🔥 ${stats.currentStreak}d (Best ${stats.longestStreak}d)`;
    document.getElementById("shieldPill").textContent = `🛡️ ${stats.shields}/2`;
    document.getElementById("levelPill").textContent = `✨ ${lvl.name} (${state.rewards.xp} XP)`;
    document.getElementById("modePill").textContent = currentMode === "test" ? "🧪 Test Mode" : "🌿 Live";

    const banners = [];
    const weekKey = getWeekKeyMonSun(todayKey);
    const dt = parseDateKey(todayKey);
    if (dt.getDay() === 0 && state.profile.lastBackupReminderWeek !== weekKey && currentMode === "live") {
      banners.push(`<div class="banner banner-kind"><span>👑 Sunday Backup Reminder: Export a JSON backup of your Heroine Journey.</span><button class="btn btn-sm btn-gold" id="dismissBackupReminder">Got it</button></div>`);
    }
    if (currentMode === "test") {
      banners.push(`<div class="banner banner-test"><span>🧪 Test Mode active (Day offset: +${state.testOffsetDays || 0}). Data is separate from Live.</span><div class="row-gap"><button class="btn btn-sm btn-gold" id="jumpNextDayBtn">Jump +1 Day</button><button class="btn btn-sm" id="exitTestModeBtn">Exit Test Mode</button></div></div>`);
    }
    const unopenedCount = state.rewards.chests.filter(c => !c.opened).length;
    if (unopenedCount > 0) {
      banners.push(`<div class="banner"><span>🎁 You have ${unopenedCount} unopened treasure chest(s) waiting!</span><button class="btn btn-sm btn-gold" id="goTreasureBtn">Open Treasure Room</button></div>`);
    }
    document.getElementById("bannersArea").innerHTML = banners.join("");

    const dismissBtn = document.getElementById("dismissBackupReminder");
    if (dismissBtn) dismissBtn.onclick = () => { state.profile.lastBackupReminderWeek = weekKey; saveState(); render(); };
    const jumpBtn = document.getElementById("jumpNextDayBtn");
    if (jumpBtn) jumpBtn.onclick = () => { state.testOffsetDays = (state.testOffsetDays || 0) + 1; saveState(); render(); };
    const exitTestBtn = document.getElementById("exitTestModeBtn");
    if (exitTestBtn) exitTestBtn.onclick = () => { currentMode = "live"; localStorage.setItem(MODE_KEY, "live"); state = loadState(); render(); };
    const goTrBtn = document.getElementById("goTreasureBtn");
    if (goTrBtn) goTrBtn.onclick = () => { currentPage = "treasure"; render(); };
  }

  function renderToday(todayKey) {
    const entry = ensureHistoryEntry(todayKey);
    const allTasks = state.schedules.flatMap(s => s.tasks);
    const doneCount = allTasks.filter(t => entry.completedIds.includes(t.id)).length;
    const pct = allTasks.length ? Math.round((doneCount / allTasks.length) * 100) : 0;
    const radius = 52;
    const circ = 2 * Math.PI * radius;
    const dashOffset = circ - (pct / 100) * circ;

    let html = `
      <section class="card hero-grid">
        <div>
          <h2 style="margin:0 0 6px;color:var(--gold-bright);">${getGreeting()}</h2>
          <div class="muted">Effective Date: <strong>${todayKey}</strong> · Core XP: +20 · Other XP: +5</div>
          <div class="quote-box">“${getQuoteOfDay(todayKey)}”</div>
          <div class="banner banner-kind" style="margin-top:12px;margin-bottom:0;">
            <span>🧘 Gentle Rest Reminder: Take a 5–10 minute screen-free pause between focused blocks.</span>
          </div>
        </div>
        <div class="ring-wrap">
          <svg width="130" height="130" viewBox="0 0 130 130">
            <circle cx="65" cy="65" r="${radius}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="11" />
            <circle cx="65" cy="65" r="${radius}" fill="none" stroke="#f6ce70" stroke-width="11" stroke-linecap="round"
              stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}" transform="rotate(-90 65 65)" />
            <text x="65" y="71" text-anchor="middle" fill="#ffe69e" font-size="22" font-weight="700">${pct}%</text>
          </svg>
          <div class="ring-label">${doneCount} / ${allTasks.length} tasks done</div>
        </div>
      </section>
    `;

    state.schedules.forEach(sched => {
      html += `
        <section class="card">
          <div class="card-title">
            <span>${escapeHtml(sched.name)} Schedule</span>
            <button class="btn btn-sm btn-danger" data-remove-sched="${sched.id}">Remove Schedule</button>
          </div>
          <div class="task-list">
            ${sched.tasks.map((t, tIdx) => {
              const checked = entry.completedIds.includes(t.id);
              return `
                <div class="task-item ${checked ? "done" : ""}">
                  <div class="task-left">
                    <input type="checkbox" ${checked ? "checked" : ""} data-toggle-task="${t.id}" />
                    <span class="task-name">${escapeHtml(t.title)}</span>
                    ${t.core ? `<span class="badge-core">CORE</span>` : ""}
                  </div>
                  <div class="task-actions">
                    <button class="btn btn-sm" data-move-task="${sched.id}|${tIdx}|-1" title="Move up">↑</button>
                    <button class="btn btn-sm" data-move-task="${sched.id}|${tIdx}|1" title="Move down">↓</button>
                    <button class="btn btn-sm" data-toggle-core="${sched.id}|${t.id}">${t.core ? "Un-Core" : "Core"}</button>
                    <button class="btn btn-sm" data-edit-task="${sched.id}|${t.id}">Edit</button>
                    <button class="btn btn-sm btn-danger" data-del-task="${sched.id}|${t.id}">✕</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
          <div class="row-gap" style="margin-top:10px;">
            <input type="text" id="newTaskInput_${sched.id}" placeholder="Add task to ${escapeHtml(sched.name)}..." style="flex:1;min-width:180px;" />
            <label class="row-gap" style="margin:0;cursor:pointer;"><input type="checkbox" id="newTaskCore_${sched.id}" style="width:auto;" /> Core</label>
            <button class="btn btn-gold" data-add-task="${sched.id}">Add Task</button>
          </div>
        </section>
      `;
    });

    html += `
      <section class="card">
        <div class="card-title">Add New Schedule</div>
        <div class="row-gap">
          <input type="text" id="newSchedName" placeholder="e.g., Night Reset or Study Block" style="flex:1;min-width:200px;" />
          <button class="btn btn-gold" id="addSchedBtn">Add Schedule</button>
        </div>
      </section>
      <section class="card">
        <div class="card-title">Bonus Habits <span class="muted">(Optional · XP +5 · Never breaks streak)</span></div>
        <div class="grid-2">
          ${state.bonusHabits.map(b => {
            const checked = entry.bonusIds.includes(b.id);
            return `<label class="task-item ${checked ? "done" : ""}" style="cursor:pointer;margin:0;">
              <span class="task-left"><input type="checkbox" ${checked ? "checked" : ""} data-toggle-bonus="${b.id}" /><span class="task-name">${escapeHtml(b.title)}</span></span>
            </label>`;
          }).join("")}
        </div>
      </section>
      <section class="card">
        <div class="card-title">When I Have Time <span class="muted">(No daily reset)</span></div>
        <div class="task-list">
          ${state.sometimesTasks.map(s => `
            <div class="task-item ${s.done ? "done" : ""}">
              <div class="task-left">
                <input type="checkbox" ${s.done ? "checked" : ""} data-toggle-sometimes="${s.id}" />
                <span class="task-name">${escapeHtml(s.title)}</span>
              </div>
              <button class="btn btn-sm btn-danger" data-del-sometimes="${s.id}">✕</button>
            </div>
          `).join("")}
        </div>
        <div class="row-gap" style="margin-top:10px;">
          <input type="text" id="newSometimesInput" placeholder="Add occasional task..." style="flex:1;min-width:200px;" />
          <button class="btn btn-gold" id="addSometimesBtn">Add</button>
        </div>
      </section>
    `;

    const container = document.getElementById("pageContainer");
    container.innerHTML = html;

    container.querySelectorAll("[data-toggle-task]").forEach(el => {
      el.onchange = () => {
        const tid = el.getAttribute("data-toggle-task");
        const e = ensureHistoryEntry(todayKey);
        const idx = e.completedIds.indexOf(tid);
        if (idx >= 0) e.completedIds.splice(idx, 1);
        else e.completedIds.push(tid);
        reconcileXpFromHistory();
        saveState();
        render();
      };
    });

    container.querySelectorAll("[data-toggle-core]").forEach(el => {
      el.onclick = () => {
        const [sid, tid] = el.getAttribute("data-toggle-core").split("|");
        const sch = state.schedules.find(s => s.id === sid);
        const t = sch && sch.tasks.find(x => x.id === tid);
        if (t) { t.core = !t.core; saveState(); render(); }
      };
    });

    container.querySelectorAll("[data-edit-task]").forEach(el => {
      el.onclick = () => {
        const [sid, tid] = el.getAttribute("data-edit-task").split("|");
        const sch = state.schedules.find(s => s.id === sid);
        const t = sch && sch.tasks.find(x => x.id === tid);
        if (!t) return;
        const nextTitle = prompt("Edit task name:", t.title);
        if (nextTitle && nextTitle.trim()) { t.title = nextTitle.trim(); saveState(); render(); }
      };
    });

    container.querySelectorAll("[data-del-task]").forEach(el => {
      el.onclick = () => {
        const [sid, tid] = el.getAttribute("data-del-task").split("|");
        const sch = state.schedules.find(s => s.id === sid);
        if (sch) { sch.tasks = sch.tasks.filter(x => x.id !== tid); saveState(); render(); }
      };
    });

    container.querySelectorAll("[data-move-task]").forEach(el => {
      el.onclick = () => {
        const [sid, idxStr, dirStr] = el.getAttribute("data-move-task").split("|");
        const idx = Number(idxStr), dir = Number(dirStr);
        const sch = state.schedules.find(s => s.id === sid);
        if (!sch) return;
        const target = idx + dir;
        if (target < 0 || target >= sch.tasks.length) return;
        const [item] = sch.tasks.splice(idx, 1);
        sch.tasks.splice(target, 0, item);
        saveState(); render();
      };
    });

    container.querySelectorAll("[data-add-task]").forEach(el => {
      el.onclick = () => {
        const sid = el.getAttribute("data-add-task");
        const inp = document.getElementById("newTaskInput_" + sid);
        const coreChk = document.getElementById("newTaskCore_" + sid);
        const title = inp && inp.value.trim();
        if (!title) return;
        const sch = state.schedules.find(s => s.id === sid);
        if (sch) {
          sch.tasks.push({ id: "t_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5), title, core: !!(coreChk && coreChk.checked) });
          saveState(); render();
        }
      };
    });

    container.querySelectorAll("[data-remove-sched]").forEach(el => {
      el.onclick = () => {
        const sid = el.getAttribute("data-remove-sched");
        if (state.schedules.length <= 1) return alert("Keep at least one schedule.");
        state.schedules = state.schedules.filter(s => s.id !== sid);
        saveState(); render();
      };
    });

    document.getElementById("addSchedBtn").onclick = () => {
      const name = document.getElementById("newSchedName").value.trim();
      if (!name) return;
      state.schedules.push({ id: "sch_" + Date.now(), name, tasks: [] });
      saveState(); render();
    };

    container.querySelectorAll("[data-toggle-bonus]").forEach(el => {
      el.onchange = () => {
        const bid = el.getAttribute("data-toggle-bonus");
        const e = ensureHistoryEntry(todayKey);
        const idx = e.bonusIds.indexOf(bid);
        if (idx >= 0) e.bonusIds.splice(idx, 1);
        else e.bonusIds.push(bid);
        reconcileXpFromHistory();
        saveState(); render();
      };
    });

    container.querySelectorAll("[data-toggle-sometimes]").forEach(el => {
      el.onchange = () => {
        const item = state.sometimesTasks.find(x => x.id === el.getAttribute("data-toggle-sometimes"));
        if (item) { item.done = !item.done; saveState(); render(); }
      };
    });

    container.querySelectorAll("[data-del-sometimes]").forEach(el => {
      el.onclick = () => {
        state.sometimesTasks = state.sometimesTasks.filter(x => x.id !== el.getAttribute("data-del-sometimes"));
        saveState(); render();
      };
    });

    document.getElementById("addSometimesBtn").onclick = () => {
      const title = document.getElementById("newSometimesInput").value.trim();
      if (!title) return;
      state.sometimesTasks.push({ id: "s_" + Date.now(), title, done: false });
      saveState(); render();
    };
  }

  function renderGoals(todayKey) {
    refreshGoalPeriods(todayKey);
    const wk = getWeekKeyMonSun(todayKey);
    const mk = getMonthKey(todayKey);
    const container = document.getElementById("pageContainer");

    const renderGoalList = (list, type) => list.map(g => {
      const pct = Math.min(100, Math.round((g.current / Math.max(1, g.target)) * 100));
      return `
        <div class="task-item" style="flex-direction:column;align-items:stretch;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div><strong>${escapeHtml(g.title)}</strong><div class="muted">Period: ${escapeHtml(g.periodKey || "")}</div></div>
            <div class="row-gap">
              <button class="btn btn-sm" data-goal-step="${type}|${g.id}|-1">−</button>
              <span>${g.current} / ${g.target}</span>
              <button class="btn btn-sm btn-gold" data-goal-step="${type}|${g.id}|1">+</button>
            </div>
          </div>
          <div class="bar-track" style="margin-top:8px;"><div class="bar-fill" style="width:${pct}%"></div></div>
        </div>
      `;
    }).join("");

    container.innerHTML = `
      <div class="grid-2">
        <section class="card">
          <div class="card-title">Weekly Goals (Mon–Sun: ${wk})</div>
          <div class="task-list">${renderGoalList(state.goals.weekly, "weekly")}</div>
          <div class="row-gap" style="margin-top:12px;">
            <input id="wgTitle" placeholder="New weekly goal..." style="flex:2;min-width:140px;" />
            <input id="wgTarget" type="number" min="1" value="5" style="width:80px;" />
            <button class="btn btn-gold" id="addWeeklyGoal">Add</button>
          </div>
        </section>
        <section class="card">
          <div class="card-title">Monthly Goals (${mk})</div>
          <div class="task-list">${renderGoalList(state.goals.monthly, "monthly")}</div>
          <div class="row-gap" style="margin-top:12px;">
            <input id="mgTitle" placeholder="New monthly goal..." style="flex:2;min-width:140px;" />
            <input id="mgTarget" type="number" min="1" value="20" style="width:80px;" />
            <button class="btn btn-gold" id="addMonthlyGoal">Add</button>
          </div>
        </section>
      </div>
      <section class="card">
        <div class="card-title">Long-Term Heroine Pillars</div>
        <div class="grid-2">
          ${state.goals.longTerm.map(lg => `
            <div class="task-item" style="flex-direction:column;align-items:stretch;">
              <div style="display:flex;justify-content:space-between;"><strong>${escapeHtml(lg.title)}</strong><span>${lg.progress}%</span></div>
              <div class="muted" style="margin:4px 0 8px;">${escapeHtml(lg.notes)}</div>
              <input type="range" min="0" max="100" value="${lg.progress}" data-lt-progress="${lg.id}" />
            </div>
          `).join("")}
        </div>
      </section>
    `;

    container.querySelectorAll("[data-goal-step]").forEach(el => {
      el.onclick = () => {
        const [type, id, deltaStr] = el.getAttribute("data-goal-step").split("|");
        const g = state.goals[type].find(x => x.id === id);
        if (!g) return;
        g.current = Math.max(0, g.current + Number(deltaStr));
        const periodKey = type === "weekly" ? wk : mk;
        g.periodKey = periodKey;
        if (g.current >= g.target && !g.rewarded) {
          g.rewarded = true;
          grantChest(`goal_${id}_${periodKey}`, `${type === "weekly" ? "Weekly" : "Monthly"} Goal Chest`, todayKey);
        }
        saveState(); render();
      };
    });

    document.getElementById("addWeeklyGoal").onclick = () => {
      const t = document.getElementById("wgTitle").value.trim();
      const target = Math.max(1, Number(document.getElementById("wgTarget").value) || 5);
      if (!t) return;
      state.goals.weekly.push({ id: "gw_" + Date.now(), title: t, target, current: 0, periodKey: wk, rewarded: false });
      saveState(); render();
    };
    document.getElementById("addMonthlyGoal").onclick = () => {
      const t = document.getElementById("mgTitle").value.trim();
      const target = Math.max(1, Number(document.getElementById("mgTarget").value) || 20);
      if (!t) return;
      state.goals.monthly.push({ id: "gm_" + Date.now(), title: t, target, current: 0, periodKey: mk, rewarded: false });
      saveState(); render();
    };
    container.querySelectorAll("[data-lt-progress]").forEach(el => {
      el.oninput = () => {
        const lg = state.goals.longTerm.find(x => x.id === el.getAttribute("data-lt-progress"));
        if (lg) { lg.progress = Number(el.value); saveState(); }
      };
    });
  }

  function buildProgressBuckets(anchorKey, view) {
    const totalTasks = Math.max(1, state.schedules.reduce((acc, s) => acc + s.tasks.length, 0));
    const buckets = [];
    if (view === "daily") {
      for (let i = 13; i >= 0; i--) {
        const dk = addDaysKey(anchorKey, -i);
        const e = state.history[dk];
        const cnt = e ? e.completedIds.length : 0;
        buckets.push({ label: dk.slice(8), key: dk, pct: Math.min(100, Math.round((cnt / totalTasks) * 100)), count: cnt });
      }
    } else if (view === "weekly") {
      const baseMon = getWeekKeyMonSun(anchorKey);
      for (let w = 7; w >= 0; w--) {
        const mon = addDaysKey(baseMon, -w * 7);
        let sum = 0;
        for (let d = 0; d < 7; d++) {
          const e = state.history[addDaysKey(mon, d)];
          if (e) sum += e.completedIds.length;
        }
        const pct = Math.min(100, Math.round((sum / (totalTasks * 7)) * 100));
        buckets.push({ label: mon.slice(5), key: mon, pct, count: sum });
      }
    } else {
      const base = parseDateKey(anchorKey);
      for (let m = 5; m >= 0; m--) {
        const dt = new Date(base.getFullYear(), base.getMonth() - m, 1);
        const mk = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
        const daysInMonth = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
        let sum = 0;
        for (let d = 1; d <= daysInMonth; d++) {
          const dk = `${mk}-${String(d).padStart(2, "0")}`;
          const e = state.history[dk];
          if (e) sum += e.completedIds.length;
        }
        const pct = Math.min(100, Math.round((sum / (totalTasks * daysInMonth)) * 100));
        buckets.push({ label: mk.slice(2), key: mk, pct, count: sum });
      }
    }
    return buckets;
  }

  function renderProgress(todayKey, stats) {
    const container = document.getElementById("pageContainer");
    const anchor = progressCursorDate || todayKey;
    const yKey = addDaysKey(todayKey, -1);
    const yEntry = ensureHistoryEntry(yKey);
    const allTasks = state.schedules.flatMap(s => s.tasks);
    const titleMap = Object.assign({}, getTaskTitleMap());
    Object.values(state.history).forEach(h => {
      if (h && h.snapshotTaskTitles) Object.assign(titleMap, h.snapshotTaskTitles);
    });

    const buckets = buildProgressBuckets(anchor, selectedProgressView);
    const avgPct = buckets.length ? Math.round(buckets.reduce((a, b) => a + b.pct, 0) / buckets.length) : 0;

    // Last week & last month summary
    const thisMon = getWeekKeyMonSun(todayKey);
    const lastMon = addDaysKey(thisMon, -7);
    let lastWeekTicks = 0;
    for (let d = 0; d < 7; d++) {
      const e = state.history[addDaysKey(lastMon, d)];
      if (e) lastWeekTicks += e.completedIds.length;
    }
    const baseDt = parseDateKey(todayKey);
    const prevMonthDt = new Date(baseDt.getFullYear(), baseDt.getMonth() - 1, 1);
    const prevMonthPrefix = `${prevMonthDt.getFullYear()}-${String(prevMonthDt.getMonth() + 1).padStart(2, "0")}-`;
    const lastMonthTicks = Object.keys(state.history)
      .filter(k => k.startsWith(prevMonthPrefix))
      .reduce((sum, k) => sum + (state.history[k].completedIds || []).length, 0);

    // 35-day heatmap from 2027-01-01
    const heatCells = [];
    for (let i = 0; i < 35; i++) {
      const dk = addDaysKey(START_DATE, i);
      const e = state.history[dk];
      const cnt = e ? e.completedIds.length : 0;
      const cls = cnt === 0 ? "heat-0" : cnt < 8 ? "heat-1" : cnt < 18 ? "heat-2" : "heat-3";
      const sh = stats.shieldedDates.has(dk) ? "heat-shield" : "";
      heatCells.push(`<div class="heat-cell ${cls} ${sh}" title="${dk}: ${cnt} completed" data-heat-date="${dk}">${dk.slice(8)}</div>`);
    }

    const histKeys = Object.keys(state.history);
    const denom = Math.max(1, histKeys.length);

    container.innerHTML = `
      <section class="card">
        <div class="card-title">
          <span>Progress (${selectedProgressView.toUpperCase()} · Anchor ${anchor} · Avg ${avgPct}%)</span>
          <div class="row-gap">
            <button class="btn btn-sm" id="progPrevBtn">← Prev</button>
            <button class="btn btn-sm" id="progNextBtn">Next →</button>
            <button class="btn btn-sm ${selectedProgressView === "daily" ? "btn-gold" : ""}" data-pview="daily">Daily</button>
            <button class="btn btn-sm ${selectedProgressView === "weekly" ? "btn-gold" : ""}" data-pview="weekly">Weekly</button>
            <button class="btn btn-sm ${selectedProgressView === "monthly" ? "btn-gold" : ""}" data-pview="monthly">Monthly</button>
          </div>
        </div>
        <div class="grid-3">
          <div class="pill">Current Streak: ${stats.currentStreak} days</div>
          <div class="pill">Longest Streak: ${stats.longestStreak} days</div>
          <div class="pill">Yesterday: ${yEntry.completedIds.length} ticked</div>
        </div>
        <div style="margin-top:14px;">
          <svg width="100%" height="145" viewBox="0 0 560 145" style="background:rgba(9,7,24,0.6);border-radius:12px;padding:6px;">
            ${buckets.map((b, i) => {
              const w = Math.floor(520 / buckets.length) - 6;
              const h = Math.max(4, Math.round((b.pct / 100) * 105));
              const x = 14 + i * (w + 6);
              const y = 118 - h;
              return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#f6ce70" />
                      <text x="${x + w / 2}" y="135" text-anchor="middle" fill="#b8b0dc" font-size="9">${b.label}</text>`;
            }).join("")}
          </svg>
        </div>
      </section>

      <section class="card">
        <div class="card-title">Correct Yesterday (${yKey} Only)</div>
        <div class="task-list" style="max-height:240px;overflow:auto;">
          ${allTasks.map(t => {
            const checked = yEntry.completedIds.includes(t.id);
            return `<label class="task-item ${checked ? "done" : ""}" style="cursor:pointer;margin:0;">
              <span class="task-left"><input type="checkbox" ${checked ? "checked" : ""} data-toggle-yesterday="${t.id}" /><span>${escapeHtml(t.title)}</span></span>
            </label>`;
          }).join("")}
        </div>
      </section>

      <section class="card">
        <div class="card-title">Calendar Heatmap (Click a Day for Snapshot Tasks)</div>
        <div class="heatmap-grid">${heatCells.join("")}</div>
        <div id="heatDetail" style="margin-top:12px;">${renderSnapshotDetail(selectedHeatDate || yKey, titleMap, stats)}</div>
      </section>

      <div class="grid-2">
        <section class="card">
          <div class="card-title">Summary</div>
          <p><strong>Yesterday (${yKey}):</strong> ${yEntry.completedIds.length} tasks ticked.</p>
          <p><strong>Last Week (${lastMon}):</strong> ${lastWeekTicks} tasks ticked.</p>
          <p><strong>Last Month (${prevMonthPrefix.slice(0, -1)}):</strong> ${lastMonthTicks} tasks ticked.</p>
          <p class="muted">${stats.currentStreak === 0 && stats.longestStreak > 0 ? "Your longest streak still belongs to you. Begin again today." : ""}</p>
        </section>
        <section class="card">
          <div class="card-title">Per-Habit Consistency</div>
          <div class="task-list" style="max-height:260px;overflow:auto;">
            ${allTasks.map(t => {
              const hits = histKeys.filter(k => (state.history[k].completedIds || []).includes(t.id)).length;
              const pct = Math.round((hits / denom) * 100);
              return `<div><div style="display:flex;justify-content:space-between;font-size:0.86rem;"><span>${escapeHtml(t.title)}</span><span>${pct}%</span></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div></div>`;
            }).join("")}
          </div>
        </section>
      </div>
    `;

    container.querySelectorAll("[data-pview]").forEach(el => {
      el.onclick = () => { selectedProgressView = el.getAttribute("data-pview"); render(); };
    });

    const stepDelta = selectedProgressView === "daily" ? -7 : selectedProgressView === "weekly" ? -28 : -30;
    document.getElementById("progPrevBtn").onclick = () => { progressCursorDate = addDaysKey(anchor, stepDelta); render(); };
    document.getElementById("progNextBtn").onclick = () => { progressCursorDate = addDaysKey(anchor, -stepDelta); render(); };

    container.querySelectorAll("[data-toggle-yesterday]").forEach(el => {
      el.onchange = () => {
        const tid = el.getAttribute("data-toggle-yesterday");
        const idx = yEntry.completedIds.indexOf(tid);
        if (idx >= 0) yEntry.completedIds.splice(idx, 1);
        else yEntry.completedIds.push(tid);
        reconcileXpFromHistory();
        saveState(); render();
      };
    });

    container.querySelectorAll("[data-heat-date]").forEach(el => {
      el.onclick = () => {
        selectedHeatDate = el.getAttribute("data-heat-date");
        document.getElementById("heatDetail").innerHTML = renderSnapshotDetail(selectedHeatDate, titleMap, stats);
      };
    });
  }

  function renderSnapshotDetail(dk, titleMap, stats) {
    const e = state.history[dk];
    const snap = e && e.snapshotTaskTitles ? e.snapshotTaskTitles : titleMap;
    const doneIds = e && Array.isArray(e.completedIds) ? e.completedIds : [];
    const ids = Array.from(new Set([...Object.keys(snap), ...doneIds]));
    const shieldTxt = stats.shieldedDates.has(dk) ? " · Shield used" : "";
    return `
      <div class="task-item" style="flex-direction:column;align-items:flex-start;">
        <strong>${dk}${shieldTxt} (${doneIds.length} ticked)</strong>
        <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;">
          ${ids.map(id => {
            const ticked = doneIds.includes(id);
            return `<span class="pill" style="border-color:${ticked ? "var(--success)" : "rgba(255,255,255,0.18)"};">${ticked ? "✓" : "○"} ${escapeHtml(snap[id] || id)}</span>`;
          }).join("")}
        </div>
      </div>
    `;
  }

  function renderJournal(todayKey) {
    const activeDate = journalSearchDate || todayKey;
    const entry = state.journal[activeDate] || { g1: "", g2: "", g3: "", diary: "", achieved: "", learned: "" };
    const savedDates = Object.keys(state.journal).sort().reverse();
    const container = document.getElementById("pageContainer");

    container.innerHTML = `
      <section class="card">
        <div class="card-title">
          <span>Royal Journal (Autosaves · 4:00 AM Day)</span>
          <div class="row-gap">
            <input type="date" id="journalDatePicker" value="${activeDate}" style="width:auto;" />
            <button class="btn btn-sm" id="journalTodayBtn">Today</button>
          </div>
        </div>
        <div class="grid-3">
          <div><label>Gratitude 1</label><input id="jg1" value="${escapeAttr(entry.g1)}" /></div>
          <div><label>Gratitude 2</label><input id="jg2" value="${escapeAttr(entry.g2)}" /></div>
          <div><label>Gratitude 3</label><input id="jg3" value="${escapeAttr(entry.g3)}" /></div>
        </div>
        <div style="margin-top:12px;"><label>Today I achieved</label><input id="jAch" value="${escapeAttr(entry.achieved)}" /></div>
        <div style="margin-top:12px;"><label>One new thing I learned (in my own simple words)</label><input id="jLearn" value="${escapeAttr(entry.learned)}" /></div>
        <div style="margin-top:12px;"><label>Diary</label><textarea id="jDiary">${escapeHtml(entry.diary)}</textarea></div>
      </section>
      <section class="card">
        <div class="card-title">Saved Entries (${savedDates.length})</div>
        <div class="row-gap">
          ${savedDates.slice(0, 20).map(d => `<button class="btn btn-sm" data-jdate="${d}">${d}</button>`).join("") || `<span class="muted">No journal entries yet.</span>`}
        </div>
      </section>
    `;

    const persistJournal = () => {
      state.journal[activeDate] = {
        g1: document.getElementById("jg1").value,
        g2: document.getElementById("jg2").value,
        g3: document.getElementById("jg3").value,
        achieved: document.getElementById("jAch").value,
        learned: document.getElementById("jLearn").value,
        diary: document.getElementById("jDiary").value
      };
      saveState();
    };

    ["jg1", "jg2", "jg3", "jAch", "jLearn", "jDiary"].forEach(id => {
      document.getElementById(id).addEventListener("input", persistJournal);
    });
    document.getElementById("journalDatePicker").onchange = (e) => { journalSearchDate = e.target.value; render(); };
    document.getElementById("journalTodayBtn").onclick = () => { journalSearchDate = ""; render(); };
    container.querySelectorAll("[data-jdate]").forEach(btn => {
      btn.onclick = () => { journalSearchDate = btn.getAttribute("data-jdate"); render(); };
    });
  }

  // Prompt 2: Daily News page (replaces Fact of the Day & links)
  function renderDailyNews(todayKey) {
    const cache = loadNewsCache();
    const dates = Object.keys(cache.editions || {}).sort().reverse();
    const activeDate = selectedNewsDate || dates[0] || todayKey;
    const edition = (cache.editions && cache.editions[activeDate]) || null;
    const hist = state.newsHistory[activeDate] || { read: false, explanation: "" };
    const container = document.getElementById("pageContainer");

    const sections = ["Karnataka", "India", "World", "Technology"];
    const sectionHtml = edition
      ? sections.map(sec => {
          const items = (edition.sections && edition.sections[sec]) || [];
          return `
            <div class="card" style="background:rgba(13,10,36,0.75);">
              <div class="card-title"><span>${sec}</span></div>
              ${items.length ? items.map(st => `
                <div class="news-story">
                  <h4>${escapeHtml(st.simpleHeadline || st.title || "")}</h4>
                  <p>${escapeHtml(st.simpleSummary || "")}</p>
                  ${st.whyItMatters ? `<p class="muted"><strong>Why it matters:</strong> ${escapeHtml(st.whyItMatters)}</p>` : ""}
                  ${Array.isArray(st.difficultWords) && st.difficultWords.length ? `<div>${st.difficultWords.map(w => `<span class="vocab-chip"><strong>${escapeHtml(w.word || "")}:</strong> ${escapeHtml(w.meaning || "")}</span>`).join("")}</div>` : ""}
                  <div class="muted" style="margin-top:8px;">
                    Original: ${escapeHtml(st.title || "")} · ${escapeHtml(st.source || "The Hindu")} · ${escapeHtml(st.pubDate || "")}
                    ${st.link ? ` · <a href="${escapeAttr(st.link)}" target="_blank" rel="noopener noreferrer" style="color:var(--gold);">Read original ↗</a>` : ""}
                  </div>
                </div>
              `).join("") : `<p class="muted">No stories in this section for ${activeDate}.</p>`}
            </div>
          `;
        }).join("") + `
          <div class="card" style="background:rgba(13,10,36,0.75);">
            <div class="card-title">General Knowledge</div>
            ${Array.isArray(edition.generalKnowledge) && edition.generalKnowledge.length
              ? `<ul>${edition.generalKnowledge.map(gk => `<li style="margin-bottom:6px;">${escapeHtml(gk)}</li>`).join("")}</ul>`
              : `<p class="muted">No General Knowledge notes saved for this edition.</p>`}
          </div>
        `
      : `<div class="card"><p class="muted">No cached news for ${activeDate} yet. Paste your Apps Script Web App URL in Settings and click Sync News.</p></div>`;

    container.innerHTML = `
      <section class="card">
        <div class="card-title">
          <span>Daily News</span>
          <div class="row-gap">
            <select id="newsDateSelect" style="width:auto;">
              ${dates.length ? dates.map(d => `<option value="${d}" ${d === activeDate ? "selected" : ""}>${d}</option>`).join("") : `<option value="${todayKey}">${todayKey}</option>`}
            </select>
            <button class="btn btn-gold" id="syncNewsBtn">Sync News</button>
          </div>
        </div>
        <div class="muted">Updated on: <strong>${escapeHtml((edition && edition.updatedOn) || "Not synced yet")}</strong></div>
        ${newsStatusMessage ? `<div class="banner banner-test" style="margin-top:10px;"><span>${escapeHtml(newsStatusMessage)}</span></div>` : ""}
        <div class="banner banner-kind" style="margin-top:10px;">
          <span>AI summaries can be wrong. Check the original for important facts.</span>
        </div>
      </section>

      ${sectionHtml}

      <section class="card">
        <div class="card-title">Reading Check-In (${activeDate})</div>
        <div class="row-gap" style="margin-bottom:10px;">
          <button class="btn ${hist.read ? "btn-gold" : ""}" id="markNewsReadBtn">${hist.read ? "✓ I read today's news" : "I read today's news"}</button>
        </div>
        <label>Explain one story in my own words</label>
        <textarea id="newsOwnWords" placeholder="Write what happened in simple words...">${escapeHtml(hist.explanation)}</textarea>
      </section>
    `;

    document.getElementById("newsDateSelect").onchange = (e) => { selectedNewsDate = e.target.value; render(); };
    document.getElementById("syncNewsBtn").onclick = () => fetchNewsJsonp(todayKey);

    document.getElementById("markNewsReadBtn").onclick = () => {
      state.newsHistory[activeDate] = Object.assign({ read: false, explanation: "" }, state.newsHistory[activeDate], { read: !hist.read });
      saveState(); render();
    };
    document.getElementById("newsOwnWords").addEventListener("input", (e) => {
      state.newsHistory[activeDate] = Object.assign({ read: false, explanation: "" }, state.newsHistory[activeDate], { explanation: e.target.value });
      saveState();
    });
  }

  function fetchNewsJsonp(todayKey) {
    const url = (state.profile.newsWebAppUrl || "").trim();
    if (!url) {
      newsStatusMessage = "Please paste your Google Apps Script Web App URL in Settings first.";
      render();
      return;
    }
    const cbName = "riseNewsCallback_" + Date.now();
    const script = document.createElement("script");
    const timer = setTimeout(() => {
      cleanup();
      newsStatusMessage = "News sync timed out. Showing saved offline edition.";
      render();
    }, 12000);

    function cleanup() {
      clearTimeout(timer);
      delete window[cbName];
      if (script.parentNode) script.parentNode.removeChild(script);
    }

    window[cbName] = function (payload) {
      cleanup();
      if (!payload || !payload.sections) {
        newsStatusMessage = "Received invalid news payload. Showing saved offline edition.";
        render();
        return;
      }
      const dk = payload.dateKey || todayKey;
      saveNewsEdition({
        dateKey: dk,
        updatedOn: payload.updatedOn || new Date().toLocaleString(),
        sections: payload.sections,
        generalKnowledge: payload.generalKnowledge || []
      });
      selectedNewsDate = dk;
      newsStatusMessage = `Synced Daily News for ${dk}.`;
      render();
    };

    const sep = url.indexOf("?") >= 0 ? "&" : "?";
    script.src = `${url}${sep}callback=${encodeURIComponent(cbName)}`;
    script.onerror = () => {
      cleanup();
      newsStatusMessage = "Could not load script URL. Showing saved offline edition.";
      render();
    };
    document.body.appendChild(script);
  }

  function renderTreasure() {
    const container = document.getElementById("pageContainer");
    container.innerHTML = `
      <section class="card">
        <div class="card-title">Badges Earned</div>
        <div class="row-gap">
          ${state.rewards.badges.length ? state.rewards.badges.map(b => `<span class="pill">🏅 ${escapeHtml(b)}</span>`).join("") : `<span class="muted">Complete core habits to unlock your first badge.</span>`}
        </div>
      </section>
      <section class="card">
        <div class="card-title">Treasure Chests (${state.rewards.chests.length})</div>
        <div class="grid-3">
          ${state.rewards.chests.length ? state.rewards.chests.map(c => `
            <div class="chest-card" data-open-chest="${c.id}">
              <div style="font-size:2.4rem;">${c.opened ? "💎" : "🧰"}</div>
              <div style="font-weight:700;color:var(--gold-bright);margin-top:6px;">${escapeHtml(c.label)}</div>
              <div class="muted">${c.opened ? "Opened · Click to reread" : "Tap to open!"}</div>
            </div>
          `).join("") : `<p class="muted">Finish all CORE tasks today to earn your Day 1 Treasure Chest.</p>`}
        </div>
      </section>
    `;
    container.querySelectorAll("[data-open-chest]").forEach(el => {
      el.onclick = () => openChestById(el.getAttribute("data-open-chest"));
    });
  }

  function renderDreams() {
    const container = document.getElementById("pageContainer");
    container.innerHTML = `
      <section class="card">
        <div class="card-title">Original Heroine Guardians</div>
        <div class="heroine-strip">
          <div class="heroine-card">
            <svg viewBox="0 0 120 120">
              <path d="M22 65 Q6 35 34 38 Q26 58 42 66 Z" fill="rgba(155,92,255,0.65)" />
              <path d="M98 65 Q114 35 86 38 Q94 58 78 66 Z" fill="rgba(155,92,255,0.65)" />
              <circle cx="60" cy="54" r="18" fill="#f6ce70" opacity="0.22" />
              <circle cx="60" cy="54" r="13" fill="#ffd9b3" />
              <polygon points="44,41 52,26 60,37 68,26 76,41" fill="#f6ce70" />
              <path d="M38 98 Q60 66 82 98 Z" fill="#6f3cff" />
            </svg>
            <div><strong>Code Sorceress</strong></div>
            <div class="muted">DSA &amp; Web Craft</div>
          </div>
          <div class="heroine-card">
            <svg viewBox="0 0 120 120">
              <path d="M20 62 Q4 30 35 36 Q26 56 44 64 Z" fill="rgba(91,231,255,0.6)" />
              <path d="M100 62 Q116 30 85 36 Q94 56 76 64 Z" fill="rgba(91,231,255,0.6)" />
              <circle cx="60" cy="54" r="18" fill="#5be7ff" opacity="0.2" />
              <circle cx="60" cy="54" r="13" fill="#ffd9b3" />
              <polygon points="44,41 52,25 60,37 68,25 76,41" fill="#ffe69e" />
              <path d="M38 98 Q60 66 82 98 Z" fill="#1e78b8" />
            </svg>
            <div><strong>Voice Queen</strong></div>
            <div class="muted">Confident English</div>
          </div>
          <div class="heroine-card">
            <svg viewBox="0 0 120 120">
              <path d="M20 62 Q2 32 35 36 Q25 56 44 64 Z" fill="rgba(246,206,112,0.65)" />
              <path d="M100 62 Q118 32 85 36 Q95 56 76 64 Z" fill="rgba(246,206,112,0.65)" />
              <circle cx="60" cy="54" r="18" fill="#f6ce70" opacity="0.28" />
              <circle cx="60" cy="54" r="13" fill="#ffd9b3" />
              <polygon points="43,41 52,23 60,37 68,23 77,41" fill="#f6ce70" />
              <path d="M38 98 Q60 66 82 98 Z" fill="#9c27b0" />
            </svg>
            <div><strong>Focus Guardian</strong></div>
            <div class="muted">Course &amp; Calm</div>
          </div>
        </div>
      </section>
      <section class="card">
        <div class="card-title">Add a Dream (Photos Resized Before Saving)</div>
        <div class="grid-3">
          <input id="dreamTitle" placeholder="Dream title..." />
          <input id="dreamDate" type="date" value="2027-12-31" />
          <input id="dreamPhoto" type="file" accept="image/*" />
        </div>
        <div style="margin-top:10px;"><button class="btn btn-gold" id="addDreamBtn">Save Dream</button></div>
      </section>
      <section class="grid-3">
        ${state.dreams.map(d => `
          <div class="dream-card">
            ${d.photoDataUrl ? `<img src="${d.photoDataUrl}" alt="${escapeAttr(d.title)}" />` : ""}
            <div class="dream-body">
              <strong>${escapeHtml(d.title)}</strong>
              <div class="muted">Target: ${escapeHtml(d.targetDate || "Open")}</div>
              <button class="btn btn-sm btn-danger" style="margin-top:8px;" data-del-dream="${d.id}">Remove</button>
            </div>
          </div>
        `).join("")}
      </section>
    `;

    document.getElementById("addDreamBtn").onclick = () => {
      const title = document.getElementById("dreamTitle").value.trim();
      const targetDate = document.getElementById("dreamDate").value;
      const file = document.getElementById("dreamPhoto").files[0];
      if (!title) return;
      if (!file) {
        state.dreams.unshift({ id: "dr_" + Date.now(), title, targetDate, photoDataUrl: "" });
        saveState(); render(); return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const maxW = 640;
          const scale = Math.min(1, maxW / img.width);
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
          const prevDreams = state.dreams.slice();
          state.dreams.unshift({ id: "dr_" + Date.now(), title, targetDate, photoDataUrl: dataUrl });
          if (!saveState()) {
            state.dreams = prevDreams;
            alert("Photo storage is full. Your other data was kept safe.");
          }
          render();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    };

    container.querySelectorAll("[data-del-dream]").forEach(el => {
      el.onclick = () => {
        state.dreams = state.dreams.filter(d => d.id !== el.getAttribute("data-del-dream"));
        saveState(); render();
      };
    });
  }

  function renderSettings() {
    const container = document.getElementById("pageContainer");
    const allTasks = state.schedules.flatMap(s => s.tasks);

    container.innerHTML = `
      <section class="card">
        <div class="card-title">Heroine Profile &amp; Daily News Web App URL</div>
        <div class="grid-2">
          <div><label>Your Name</label><input id="profileName" value="${escapeAttr(state.profile.name)}" /></div>
          <div><label>Google Apps Script Web App URL (JSONP)</label><input id="newsUrlInput" value="${escapeAttr(state.profile.newsWebAppUrl || "")}" placeholder="https://script.google.com/macros/s/.../exec" /></div>
        </div>
        <div style="margin-top:10px;"><button class="btn btn-gold" id="saveNameBtn">Save Settings</button></div>
      </section>
      <section class="card">
        <div class="card-title">Core Habits Toggle</div>
        <div class="grid-2">
          ${allTasks.map(t => `
            <label class="task-item" style="cursor:pointer;margin:0;">
              <span class="task-left"><input type="checkbox" ${t.core ? "checked" : ""} data-core-setting="${t.id}" /><span>${escapeHtml(t.title)}</span></span>
            </label>
          `).join("")}
        </div>
      </section>
      <section class="card">
        <div class="card-title">Backup &amp; Restore (JSON)</div>
        <div class="row-gap">
          <button class="btn btn-gold" id="exportBackupBtn">Export backup</button>
          <label class="btn" style="margin:0;cursor:pointer;">Import backup <input type="file" id="importBackupInput" accept=".json" class="hidden" /></label>
        </div>
      </section>
      <section class="card">
        <div class="card-title">Test Mode &amp; Reset</div>
        <div class="row-gap">
          <button class="btn" id="toggleTestModeBtn">${currentMode === "test" ? "Switch to Live Mode" : "Enter Test Mode (Separate Data)"}</button>
          <button class="btn btn-danger" id="resetAllBtn">Reset All Data</button>
        </div>
      </section>
    `;

    document.getElementById("saveNameBtn").onclick = () => {
      state.profile.name = document.getElementById("profileName").value.trim() || "Heroine";
      state.profile.newsWebAppUrl = document.getElementById("newsUrlInput").value.trim();
      saveState(); render();
    };

    container.querySelectorAll("[data-core-setting]").forEach(el => {
      el.onchange = () => {
        const tid = el.getAttribute("data-core-setting");
        allTasks.forEach(t => { if (t.id === tid) t.core = el.checked; });
        saveState(); render();
      };
    });

    document.getElementById("exportBackupBtn").onclick = () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `rise-heroine-backup-${getEffectiveDate()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    };

    document.getElementById("importBackupInput").onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.schedules) || typeof parsed.history !== "object") {
            return alert("Invalid backup file. Your existing data was NOT changed.");
          }
          const backupSnapshot = JSON.stringify(state);
          state = Object.assign(createDefaultState(), parsed);
          reconcileXpFromHistory();
          if (!saveState()) {
            state = JSON.parse(backupSnapshot);
            saveState();
            return alert("Could not save imported backup. Your existing data was kept.");
          }
          alert("Backup imported successfully.");
          render();
        } catch (_) {
          alert("Invalid JSON backup file. Your existing data was NOT changed.");
        }
      };
      reader.readAsText(file);
    };

    document.getElementById("toggleTestModeBtn").onclick = () => {
      currentMode = currentMode === "test" ? "live" : "test";
      localStorage.setItem(MODE_KEY, currentMode);
      state = loadState();
      render();
    };

    document.getElementById("resetAllBtn").onclick = () => {
      if (!confirm("Are you sure you want to reset ALL data in this mode?")) return;
      if (!confirm("Second confirmation: This permanently erases your streaks, journal, and dreams. Proceed?")) return;
      state = createDefaultState();
      saveState(); render();
    };
  }

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function escapeAttr(str) { return escapeHtml(str); }

  function render() {
    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-page") === currentPage);
    });
    const todayKey = getEffectiveDate();
    ensureHistoryEntry(todayKey);
    refreshGoalPeriods(todayKey);
    const { stats, lvl } = evaluateRewards(todayKey);
    saveState();
    renderHud(todayKey, stats, lvl);

    if (currentPage === "today") renderToday(todayKey);
    else if (currentPage === "goals") renderGoals(todayKey);
    else if (currentPage === "progress") renderProgress(todayKey, stats);
    else if (currentPage === "journal") renderJournal(todayKey);
    else if (currentPage === "news") renderDailyNews(todayKey);
    else if (currentPage === "treasure") renderTreasure();
    else if (currentPage === "dreams") renderDreams();
    else if (currentPage === "settings") renderSettings();
  }

  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.onclick = () => { currentPage = btn.getAttribute("data-page"); render(); };
  });
  document.getElementById("closeChestModal").onclick = () => {
    document.getElementById("chestModal").classList.remove("open");
  };

  render();
})();
