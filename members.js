(function () {
  "use strict";

  const MEMBERS = [
    { no: 1, name: "Temnaserah Muluneh", cls: "10A" },
    { no: 2, name: "Barkot Mulhalem", cls: "10B" },
    { no: 3, name: "Abigael Belayneh", cls: "10B" },
    { no: 4, name: "Nahomi Masresha", cls: "10C" },
    { no: 5, name: "Deborah Ashenafi", cls: "10C" },
    { no: 6, name: "Yosef Solomon", cls: "10C" },
    { no: 7, name: "Rafael Hailemariam", cls: "10C" },
    { no: 8, name: "Mehret", cls: "10C" },
    { no: 9, name: "Litanya Tesfa", cls: "10D" },
    { no: 10, name: "Edna Daniel", cls: "10E" },
    { no: 11, name: "Biruk Tadiyos", cls: "10E" },
    { no: 12, name: "Azael Yitbarek", cls: "10E" },
    { no: 13, name: "Soyam Tesfaye", cls: "10E" },
    { no: 14, name: "Mahlet Dagnachew", cls: "10E" },
    { no: 15, name: "Amra Abdulrauf", cls: "10E" },
    { no: 16, name: "Soliyana Solomon", cls: "10E" },
    { no: 17, name: "Eden Abreham", cls: "10E" },
    { no: 18, name: "Elili Oljira", cls: "10G" },
    { no: 19, name: "Eliyana Gebreselasie", cls: "10G" },
    { no: 20, name: "Eliyana Berhane", cls: "10G" },
    { no: 21, name: "Mehret Fikadu", cls: "10G" },
    { no: 22, name: "Bitaniya Alazar", cls: "10H" },
    { no: 23, name: "Ecclesia Melkamu", cls: "10H" },
    { no: 24, name: "Selihom Fisseha", cls: "10H" },
    { no: 25, name: "Topazion Waktola", cls: "10I" },
    { no: 26, name: "Bitaniya Eyob", cls: "10I" },
    { no: 27, name: "Blen Daniel", cls: "10I" },
    { no: 28, name: "Rakeb Henok", cls: "10I" },
    { no: 29, name: "Hasset Gezahegn", cls: "10I" },
    { no: 30, name: "Lidya Desta", cls: "10I" },
    { no: 31, name: "Kidus Teklay", cls: "11A" },
    { no: 32, name: "Amanuel Temesgen", cls: "11A" },
    { no: 33, name: "Kebron Nebyou", cls: "11A" },
    { no: 34, name: "Efrata Thomas", cls: "11A" },
    { no: 35, name: "Bersabeh Mikiyas", cls: "11B" },
    { no: 36, name: "Eyael Tilahun", cls: "11B" },
    { no: 37, name: "Eldana Tsegaye", cls: "11B" },
    { no: 38, name: "Hanniel Mesfin", cls: "11B" },
    { no: 39, name: "Nardos Bedlu", cls: "11B" },
    { no: 40, name: "Kidus Yohannes", cls: "11B" },
    { no: 41, name: "Liya Kassu", cls: "11C" },
    { no: 42, name: "Yibella Eshete", cls: "11C" },
    { no: 43, name: "Elroi Ambachew", cls: "11C" },
    { no: 44, name: "Yididya Merid", cls: "11C" },
    { no: 45, name: "Hasset Samson", cls: "11C" },
    { no: 46, name: "Heaven Mulugeta", cls: "11C" },
    { no: 47, name: "Soliyana Guisseppe", cls: "11D" },
    { no: 48, name: "Kidus Dawit", cls: "11E" },
    { no: 49, name: "Eduardo Damaso", cls: "11E" },
    { no: 50, name: "Yeab Moges", cls: "9B" },
    { no: 51, name: "Simon Dereje", cls: "9B" },
    { no: 52, name: "Aklesia Adamu", cls: "9B" },
    { no: 53, name: "Markan Wesinew", cls: "9B" },
    { no: 54, name: "Holy Demissie", cls: "9B" },
    { no: 55, name: "Afibiya Waktola", cls: "9B" },
    { no: 56, name: "Caleb Tadesse", cls: "9B" },
    { no: 57, name: "Tesnim Hashim", cls: "9B" },
    { no: 58, name: "Veronica Addisu", cls: "9C" },
    { no: 59, name: "Senay Michael", cls: "9C" },
    { no: 60, name: "Nathnael Negasy", cls: "9C" },
    { no: 61, name: "Anasimos Mandefro", cls: "9C" },
    { no: 62, name: "Nathan Leulseged", cls: "9C" },
    { no: 63, name: "Yonas Derbe", cls: "9C" },
    { no: 64, name: "Ruth Melaku", cls: "9C" },
    { no: 65, name: "Amanuel Desalew", cls: "9D" },
    { no: 66, name: "Edlawit Dawit", cls: "9D" },
    { no: 67, name: "Proxima Getaneh", cls: "9D" },
    { no: 68, name: "Yonathan Aynalem", cls: "9D" },
    { no: 69, name: "Estifanos Negussie", cls: "9D" },
    { no: 70, name: "Eyosias Berhanu", cls: "9D" },
    { no: 71, name: "Hananiya", cls: "9D" },
    { no: 72, name: "Nathan Zenebe", cls: "9E" },
    { no: 73, name: "Bekurat Bahiru", cls: "9G" },
    { no: 74, name: "Kidus Daniel", cls: "9G" },
    { no: 75, name: "Eskael Andualem", cls: "9G" },
    { no: 76, name: "Eyuel Daniel", cls: "9G" },
    { no: 77, name: "Bemnet Abreham", cls: "9G" },
    { no: 78, name: "Marcon Biruk", cls: "9H" },
    { no: 79, name: "Makida Biniyam", cls: "9H" },
    { no: 80, name: "Yonathan Girma", cls: "9I" },
    { no: 81, name: "Barok Shimelis", cls: "9I" }
  ].map((m) => ({
    ...m,
    grade: m.cls.replace(/[A-Z]+$/i, ""),
    section: m.cls
  }));

  const BASELINE_SESSIONS = [
    { id: "thu-2026-10-08", title: "Oct 08", date: "2026-10-08", topic: "Club Kickoff & Solar System Briefing", order: 1, presentIds: [], lateIds: [], excusedIds: [], _existsInCloud: false },
    { id: "thu-2026-10-15", title: "Oct 15", date: "2026-10-15", topic: "Telescope Optics & Eyepiece Workshop", order: 2, presentIds: [], lateIds: [], excusedIds: [], _existsInCloud: false },
    { id: "thu-2026-10-22", title: "Oct 22", date: "2026-10-22", topic: "Apollo vs Artemis Orbital Mechanics", order: 3, presentIds: [], lateIds: [], excusedIds: [], _existsInCloud: false },
    { id: "thu-2026-10-29", title: "Oct 29", date: "2026-10-29", topic: "Exoplanet Transit Light-Curves", order: 4, presentIds: [], lateIds: [], excusedIds: [], _existsInCloud: false },
    { id: "thu-2026-11-05", title: "Nov 05", date: "2026-11-05", topic: "Rocket Staging & Escape Velocity Lab", order: 5, presentIds: [], lateIds: [], excusedIds: [], _existsInCloud: false },
    { id: "thu-2026-11-12", title: "Nov 12", date: "2026-11-12", topic: "Satellite Solar Array & Power Telemetry", order: 6, presentIds: [], lateIds: [], excusedIds: [], _existsInCloud: false },
    { id: "thu-2026-11-19", title: "Nov 19", date: "2026-11-19", topic: "Constellation Star Dome Preparation", order: 7, presentIds: [], lateIds: [], excusedIds: [], _existsInCloud: false },
    { id: "thu-2026-11-26", title: "Nov 26", date: "2026-11-26", topic: "Deep-Space Radio Delay Challenge", order: 8, presentIds: [], lateIds: [], excusedIds: [], _existsInCloud: false },
    { id: "thu-2026-12-03", title: "Dec 03", date: "2026-12-03", topic: "Lunar South Pole Crater Mapping", order: 9, presentIds: [], lateIds: [], excusedIds: [], _existsInCloud: false },
    { id: "thu-2026-12-10", title: "Dec 10", date: "2026-12-10", topic: "Semester Skywatch & Field Log Review", order: 10, presentIds: [], lateIds: [], excusedIds: [], _existsInCloud: false }
  ];

  // Shared Roster / Filter DOM
  const searchInput = document.getElementById("members-search");
  const classSelect = document.getElementById("members-class-filter");
  const gradeBtns = Array.from(document.querySelectorAll("[data-grade-filter]"));
  const viewBtns = Array.from(document.querySelectorAll("[data-view-mode]"));
  const tabBtns = Array.from(document.querySelectorAll("[data-member-tab]"));
  const countEl = document.getElementById("members-count-label");
  const cardsContainer = document.getElementById("members-cards-view");
  const tableContainer = document.getElementById("members-table-view");
  const tableBody = document.getElementById("members-table-body");
  const emptyEl = document.getElementById("members-empty");
  const rosterPanel = document.getElementById("roster-panel");
  const rosterViewControls = document.getElementById("roster-view-controls");
  const membersStatsBar = document.getElementById("members-stats-bar");
  const membersToolbar = document.getElementById("members-toolbar");
  const attendancePanel = document.getElementById("attendance-panel");
  const announcementsPanel = document.getElementById("announcements-panel");

  // Attendance DOM
  const attSigninBtn = document.getElementById("att-signin-btn");
  const attSignoutBtn = document.getElementById("att-signout-btn");
  const attRoleBadge = document.getElementById("att-role-badge");
  const attAuthSubtitle = document.getElementById("att-auth-subtitle");
  const attStatusMsg = document.getElementById("att-status-msg");
  const attAdminBar = document.getElementById("att-admin-bar");
  const attActiveSessionSelect = document.getElementById("att-active-session");
  const attMarkPresentBtn = document.getElementById("att-mark-present-btn");
  const attClearSessionBtn = document.getElementById("att-clear-session-btn");
  const attInitCloudBtn = document.getElementById("att-init-cloud-btn");
  const attSaveCloudBtn = document.getElementById("att-save-cloud-btn");
  const attDeleteSessionBtn = document.getElementById("att-delete-session-btn");
  const attAddSessionForm = document.getElementById("att-add-session-form");
  const attGridHint = document.getElementById("att-grid-hint");
  const attMatrixHead = document.getElementById("att-matrix-head");
  const attMatrixBody = document.getElementById("att-matrix-body");
  const attKpiSessions = document.getElementById("att-kpi-sessions");
  const attKpiRate = document.getElementById("att-kpi-rate");
  const attKpiTop = document.getElementById("att-kpi-top");
  const attKpiSource = document.getElementById("att-kpi-source");

  // Announcements DOM
  const annTabCount = document.getElementById("ann-tab-count");
  const annRoleBadge = document.getElementById("ann-role-badge");
  const annAuthSubtitle = document.getElementById("ann-auth-subtitle");
  const annSigninBtn = document.getElementById("ann-signin-btn");
  const annSignoutBtn = document.getElementById("ann-signout-btn");
  const annUidNotice = document.getElementById("ann-uid-notice");
  const annUserUid = document.getElementById("ann-user-uid");
  const annCopyUidBtn = document.getElementById("ann-copy-uid-btn");
  const annStatusMsg = document.getElementById("ann-status-msg");
  const annComposerWrap = document.getElementById("ann-composer-wrap");
  const annComposerKicker = document.getElementById("ann-composer-kicker");
  const annComposerHeading = document.getElementById("ann-composer-heading");
  const annComposerForm = document.getElementById("ann-composer-form");
  const annTitleInput = document.getElementById("ann-title");
  const annTitleCount = document.getElementById("ann-title-count");
  const annCategorySelect = document.getElementById("ann-category");
  const annAuthorNameInput = document.getElementById("ann-author-name");
  const annAuthorRoleSelect = document.getElementById("ann-author-role");
  const annBodyInput = document.getElementById("ann-body");
  const annBodyCount = document.getElementById("ann-body-count");
  const annPinnedCheckbox = document.getElementById("ann-pinned");
  const annSubmitBtn = document.getElementById("ann-submit-btn");
  const annCancelEditBtn = document.getElementById("ann-cancel-edit-btn");
  const annGrantForm = document.getElementById("ann-grant-form");
  const annSearchInput = document.getElementById("ann-search");
  const annCountLabel = document.getElementById("ann-count-label");
  const annCategoryBtns = Array.from(document.querySelectorAll("[data-ann-category]"));
  const annFeed = document.getElementById("ann-feed");
  const annEmpty = document.getElementById("ann-empty");
  const annEmptyCopy = document.getElementById("ann-empty-copy");
  const annResetFiltersBtn = document.getElementById("ann-reset-filters");

  if (!cardsContainer || !tableBody) return;

  let activeTab = "roster";
  let activeGrade = "all";
  let activeClass = "all";
  let activeView = "cards";
  let query = "";

  // Attendance state
  let sessions = BASELINE_SESSIONS.map((s) => ({ ...s, presentIds: [], lateIds: [], excusedIds: [] }));
  let hasCloudSessions = false;
  let selectedSessionId = sessions[0].id;
  let dirtyIds = new Set();
  let authState = { user: null, isAdmin: false, adminProfile: null };
  let isSaving = false;

  // Announcements state
  let announcements = [];
  let announcementsLoaded = false;
  let annCategoryFilter = "ALL";
  let annQuery = "";
  let editingAnnouncementId = null;
  let confirmDeleteAnnId = null;
  let isAnnSaving = false;

  try {
    const params = new URLSearchParams(window.location.search);
    const urlQ = params.get("q");
    if (urlQ) {
      query = urlQ;
      searchInput.value = urlQ;
    }
    const urlTab = params.get("tab");
    const hashTab = window.location.hash.replace(/^#/, "").toLowerCase();
    if (urlTab === "attendance" || hashTab === "attendance") {
      activeTab = "attendance";
    } else if (urlTab === "announcements" || hashTab === "announcements") {
      activeTab = "announcements";
    }
  } catch {}

  const uniqueClasses = Array.from(new Set(MEMBERS.map((m) => m.cls))).sort((a, b) => {
    const ga = parseInt(a, 10);
    const gb = parseInt(b, 10);
    if (ga !== gb) return ga - gb;
    return a.localeCompare(b);
  });
  classSelect.innerHTML = `<option value="all">All Classes (${uniqueClasses.length})</option>` +
    uniqueClasses.map((c) => {
      const n = MEMBERS.filter((m) => m.cls === c).length;
      return `<option value="${c}">Class ${c} (${n})</option>`;
    }).join("");

  function getInitials(name) {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));
  }

  function setHidden(el, shouldHide) {
    if (!el) return;
    el.hidden = shouldHide;
    el.classList.toggle("is-hidden", shouldHide);
  }

  function getFilteredMembers() {
    const q = query.trim().toLowerCase();
    return MEMBERS.filter((m) => {
      if (activeGrade !== "all" && m.grade !== activeGrade) return false;
      if (activeClass !== "all" && m.cls !== activeClass) return false;
      if (q) {
        const hay = `${m.no} #${m.no} ${m.name} ${m.cls} grade ${m.grade}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function extractErrorMessage(err) {
    const fb = window.SSCAttendanceFirebase;
    if (fb && typeof fb.formatFirestoreErrorMessage === "function") {
      return fb.formatFirestoreErrorMessage(err);
    }
    return err instanceof Error ? err.message : String(err || "Unknown error");
  }

  function showAttStatus(msg, isError = false) {
    if (!attStatusMsg) return;
    if (!msg) {
      setHidden(attStatusMsg, true);
      return;
    }
    attStatusMsg.textContent = msg;
    attStatusMsg.classList.toggle("is-error", isError);
    setHidden(attStatusMsg, false);
  }

  function showAnnStatus(msg, isError = false) {
    if (!annStatusMsg) return;
    if (!msg) {
      setHidden(annStatusMsg, true);
      return;
    }
    annStatusMsg.textContent = msg;
    annStatusMsg.classList.toggle("is-error", isError);
    setHidden(annStatusMsg, false);
  }

  function getCellStatus(session, memberNo) {
    if (session.presentIds.includes(memberNo)) return "present";
    if (session.lateIds.includes(memberNo)) return "late";
    if (session.excusedIds.includes(memberNo)) return "excused";
    return "absent";
  }

  function setCellStatus(session, memberNo, status) {
    session.presentIds = session.presentIds.filter((id) => id !== memberNo);
    session.lateIds = session.lateIds.filter((id) => id !== memberNo);
    session.excusedIds = session.excusedIds.filter((id) => id !== memberNo);
    if (status === "present") session.presentIds.push(memberNo);
    else if (status === "late") session.lateIds.push(memberNo);
    else if (status === "excused") session.excusedIds.push(memberNo);
    dirtyIds.add(session.id);
  }

  function cycleCellStatus(session, memberNo) {
    const cur = getCellStatus(session, memberNo);
    const next = cur === "absent" ? "present" : cur === "present" ? "late" : cur === "late" ? "excused" : "absent";
    setCellStatus(session, memberNo, next);
  }

  function statusVisual(status) {
    switch (status) {
      case "present":
        return { lv: "att-lv-3", glyph: "✓", label: "Present", pts: 1 };
      case "late":
        return { lv: "att-lv-2", glyph: "L", label: "Late", pts: 0.75 };
      case "excused":
        return { lv: "att-lv-1", glyph: "E", label: "Excused", pts: 0.5 };
      default:
        return { lv: "att-lv-0", glyph: "·", label: "Absent", pts: 0 };
    }
  }

  function renderRoster(list) {
    countEl.textContent = `Showing ${list.length} of ${MEMBERS.length} members`;
    setHidden(emptyEl, list.length > 0);
    setHidden(cardsContainer, activeView !== "cards" || list.length === 0);
    setHidden(tableContainer, activeView !== "table" || list.length === 0);

    if (activeView === "cards") {
      cardsContainer.innerHTML = list.map((m) => `
        <article class="member-roster-card fx-tilt-card">
          <div class="member-roster-top">
            <span class="member-avatar" aria-hidden="true">${escapeHtml(getInitials(m.name))}</span>
            <span class="member-no-pill">#${String(m.no).padStart(2, "0")}</span>
          </div>
          <h3 class="member-roster-name">${escapeHtml(m.name)}</h3>
          <div class="member-roster-meta">
            <span class="member-class-tag">Class ${escapeHtml(m.cls)}</span>
            <span class="member-grade-tag">Grade ${escapeHtml(m.grade)}</span>
          </div>
        </article>
      `).join("");
    } else {
      tableBody.innerHTML = list.map((m) => `
        <tr>
          <td class="mono-cell">${String(m.no).padStart(2, "0")}</td>
          <td class="member-table-name">${escapeHtml(m.name)}</td>
          <td><span class="member-class-tag">${escapeHtml(m.cls)}</span></td>
          <td class="mono-cell">Grade ${escapeHtml(m.grade)}</td>
          <td>CMC Branch</td>
        </tr>
      `).join("");
    }
  }

  function renderAttendanceControls() {
    const isAdmin = Boolean(authState.isAdmin);
    setHidden(attSigninBtn, Boolean(authState.user));
    setHidden(attSignoutBtn, !authState.user);
    setHidden(attAdminBar, !isAdmin);

    if (attRoleBadge) {
      if (isAdmin) {
        attRoleBadge.textContent = `Admin: ${authState.user?.email || "Verified"}`;
        attRoleBadge.classList.add("is-admin");
      } else if (authState.user) {
        attRoleBadge.textContent = `Signed in (Read-Only)`;
        attRoleBadge.classList.remove("is-admin");
      } else {
        attRoleBadge.textContent = "Read-Only Visitor";
        attRoleBadge.classList.remove("is-admin");
      }
    }

    if (attAuthSubtitle) {
      if (isAdmin) {
        attAuthSubtitle.textContent = "Admin edit mode unlocked. Click any square below to cycle Absent -> Present -> Late -> Excused, then save changes.";
      } else if (authState.user) {
        attAuthSubtitle.textContent = `Signed in as ${authState.user.email}. Only authorized club admins can modify attendance records.`;
      } else {
        attAuthSubtitle.textContent = "Public read-only view. Sign in with an authorized club admin Google account to mark attendance or add meetings.";
      }
    }

    if (attGridHint) {
      attGridHint.textContent = isAdmin
        ? "Admin Mode active: click a column header to select that Thursday, or click any cell square to toggle attendance."
        : "Each column is a Thursday club session. Hover any square to inspect status.";
    }

    if (attActiveSessionSelect) {
      if (!sessions.some((s) => s.id === selectedSessionId) && sessions.length) {
        selectedSessionId = sessions[0].id;
      }
      attActiveSessionSelect.innerHTML = sessions.map((s) =>
        `<option value="${escapeHtml(s.id)}">${escapeHtml(s.title)} — ${escapeHtml(s.topic)}</option>`
      ).join("");
      attActiveSessionSelect.value = selectedSessionId;
    }

    setHidden(attInitCloudBtn, !(isAdmin && !hasCloudSessions));
    if (attSaveCloudBtn) {
      attSaveCloudBtn.disabled = isSaving || dirtyIds.size === 0;
      attSaveCloudBtn.textContent = isSaving
        ? "Saving…"
        : dirtyIds.size > 0
          ? `Save Changes to Cloud (${dirtyIds.size})`
          : "Saved";
    }
  }

  function renderAttendanceMatrix(list) {
    if (!attMatrixHead || !attMatrixBody) return;

    const sessionCols = sessions.map((s) => {
      const isSel = s.id === selectedSessionId;
      return `
        <th class="${isSel ? "is-selected-session" : ""}" title="${escapeHtml(s.date)} · ${escapeHtml(s.topic)}">
          <button type="button" class="att-th-session-btn" data-select-session="${escapeHtml(s.id)}" title="${escapeHtml(s.topic)}">
            ${escapeHtml(s.title)}
          </button>
        </th>`;
    }).join("");

    attMatrixHead.innerHTML = `
      <tr>
        <th class="att-sticky-left">Member (# &amp; Class)</th>
        ${sessionCols}
        <th class="att-sticky-right">Score</th>
      </tr>`;

    let totalPoints = 0;
    let totalSlots = list.length * Math.max(1, sessions.length);
    let topMember = null;
    let topMemberPts = -1;

    const isAdmin = Boolean(authState.isAdmin);

    attMatrixBody.innerHTML = list.map((m) => {
      let memberPts = 0;
      const cells = sessions.map((s) => {
        const st = getCellStatus(s, m.no);
        const vis = statusVisual(st);
        memberPts += vis.pts;
        const tip = `${m.name} (#${m.no}) — ${s.title} (${s.date}): ${vis.label} · ${s.topic}`;
        if (isAdmin) {
          return `<td><button type="button" class="att-cell ${vis.lv}" data-att-session="${escapeHtml(s.id)}" data-att-member="${m.no}" title="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}">${vis.glyph}</button></td>`;
        }
        return `<td><span class="att-cell ${vis.lv}" title="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}">${vis.glyph}</span></td>`;
      }).join("");

      totalPoints += memberPts;
      if (memberPts > topMemberPts) {
        topMemberPts = memberPts;
        topMember = m;
      }
      const pct = sessions.length ? Math.round((memberPts / sessions.length) * 100) : 0;

      return `
        <tr>
          <td class="att-sticky-left">
            <div class="att-member-line">
              <strong>#${String(m.no).padStart(2, "0")} ${escapeHtml(m.name)}</strong>
              <span>${escapeHtml(m.cls)}</span>
            </div>
          </td>
          ${cells}
          <td class="att-sticky-right">${pct}%</td>
        </tr>`;
    }).join("");

    if (attKpiSessions) attKpiSessions.textContent = String(sessions.length);
    if (attKpiRate) {
      const rate = totalSlots ? Math.round((totalPoints / totalSlots) * 100) : 0;
      attKpiRate.textContent = `${rate}%`;
    }
    if (attKpiTop) {
      attKpiTop.textContent = topMember && topMemberPts > 0 ? topMember.name : "No entries yet";
    }
    if (attKpiSource) {
      if (dirtyIds.size > 0) attKpiSource.textContent = `Unsaved (${dirtyIds.size})`;
      else attKpiSource.textContent = hasCloudSessions ? "Live Cloud" : "Schedule Preview";
    }
  }

  function formatAnnouncementDate(ms) {
    if (!ms) return "Just posted";
    try {
      return new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric"
      }).format(new Date(ms));
    } catch {
      return "Recent";
    }
  }

  function syncAnnouncementCharCounters() {
    const limits = window.SSCAttendanceFirebase?.ANNOUNCEMENT_LIMITS || { titleMax: 120, bodyMax: 1500 };
    if (annTitleInput && annTitleCount) {
      annTitleCount.textContent = `${annTitleInput.value.length} / ${limits.titleMax}`;
    }
    if (annBodyInput && annBodyCount) {
      annBodyCount.textContent = `${annBodyInput.value.length} / ${limits.bodyMax}`;
    }
  }

  function resetAnnouncementComposer() {
    editingAnnouncementId = null;
    if (annComposerForm) annComposerForm.reset();
    if (annAuthorNameInput && authState.isAdmin) {
      annAuthorNameInput.value = authState.adminProfile?.displayName || authState.user?.displayName || "";
    }
    if (annAuthorRoleSelect && authState.adminProfile?.role) {
      annAuthorRoleSelect.value = authState.adminProfile.role;
    }
    if (annComposerKicker) annComposerKicker.textContent = "CLUB HEAD COMPOSER · LIVE FIRESTORE";
    if (annComposerHeading) annComposerHeading.textContent = "Post an Official Announcement";
    if (annSubmitBtn) annSubmitBtn.textContent = isAnnSaving ? "Publishing…" : "Publish Announcement";
    setHidden(annCancelEditBtn, true);
    syncAnnouncementCharCounters();
  }

  function startEditingAnnouncement(item) {
    if (!item || !authState.isAdmin) return;
    editingAnnouncementId = item.id;
    confirmDeleteAnnId = null;
    if (annTitleInput) annTitleInput.value = item.title;
    if (annCategorySelect) annCategorySelect.value = item.category;
    if (annAuthorNameInput) annAuthorNameInput.value = item.authorName;
    if (annAuthorRoleSelect) annAuthorRoleSelect.value = item.authorRole;
    if (annBodyInput) annBodyInput.value = item.body;
    if (annPinnedCheckbox) annPinnedCheckbox.checked = Boolean(item.pinned);
    if (annComposerKicker) annComposerKicker.textContent = "EDITING PUBLISHED ANNOUNCEMENT";
    if (annComposerHeading) annComposerHeading.textContent = "Update Announcement";
    if (annSubmitBtn) annSubmitBtn.textContent = "Save Changes";
    setHidden(annCancelEditBtn, false);
    syncAnnouncementCharCounters();
    annComposerWrap?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    annTitleInput?.focus();
  }

  function getFilteredAnnouncements() {
    const q = annQuery.trim().toLowerCase();
    return announcements.filter((item) => {
      if (annCategoryFilter !== "ALL" && item.category !== annCategoryFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.body} ${item.authorName} ${item.authorRole} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderAnnouncementControls() {
    const isAdmin = Boolean(authState.isAdmin);
    const hasUser = Boolean(authState.user);

    setHidden(annSigninBtn, hasUser);
    setHidden(annSignoutBtn, !hasUser);
    setHidden(annComposerWrap, !isAdmin);
    setHidden(annUidNotice, !hasUser || isAdmin);

    if (hasUser && !isAdmin && annUserUid) {
      annUserUid.textContent = authState.user?.uid || "";
    }

    if (annRoleBadge) {
      if (isAdmin) {
        annRoleBadge.textContent = `Club Head Access: ${authState.user?.email || "Verified"}`;
        annRoleBadge.classList.add("is-admin");
      } else if (hasUser) {
        annRoleBadge.textContent = "Signed In (Read-Only)";
        annRoleBadge.classList.remove("is-admin");
      } else {
        annRoleBadge.textContent = "Read-Only Visitor";
        annRoleBadge.classList.remove("is-admin");
      }
    }

    if (annAuthSubtitle) {
      if (isAdmin) {
        annAuthSubtitle.textContent = "Club head publishing unlocked. Create notices, pin priority updates to the top, or edit existing posts below.";
      } else if (hasUser) {
        annAuthSubtitle.textContent = `Signed in as ${authState.user?.email || "member"}. Only authorized club heads and officers can post announcements.`;
      } else {
        annAuthSubtitle.textContent = "Public club noticeboard. Authorized club heads and executive officers can sign in with Google to post, pin, edit, or remove announcements.";
      }
    }

    if (isAdmin && !editingAnnouncementId && annAuthorNameInput && !annAuthorNameInput.value.trim()) {
      annAuthorNameInput.value = authState.adminProfile?.displayName || authState.user?.displayName || "";
    }
    if (isAdmin && !editingAnnouncementId && annAuthorRoleSelect && authState.adminProfile?.role) {
      annAuthorRoleSelect.value = authState.adminProfile.role;
    }

    if (annSubmitBtn) {
      annSubmitBtn.disabled = isAnnSaving;
      if (isAnnSaving) {
        annSubmitBtn.textContent = editingAnnouncementId ? "Saving…" : "Publishing…";
      } else {
        annSubmitBtn.textContent = editingAnnouncementId ? "Save Changes" : "Publish Announcement";
      }
    }
  }

  function renderAnnouncementsFeed() {
    if (!annFeed) return;
    if (annTabCount) {
      annTabCount.textContent = announcementsLoaded ? String(announcements.length) : "Live";
    }

    const filtered = getFilteredAnnouncements();
    const hasFilters = annCategoryFilter !== "ALL" || annQuery.trim().length > 0;

    if (annCountLabel) {
      if (!announcementsLoaded) {
        annCountLabel.textContent = "Loading announcements…";
      } else {
        annCountLabel.textContent = `Showing ${filtered.length} of ${announcements.length} announcement${announcements.length === 1 ? "" : "s"}`;
      }
    }

    annFeed.textContent = "";

    if (!announcementsLoaded) {
      setHidden(annEmpty, true);
      return;
    }

    if (filtered.length === 0) {
      setHidden(annEmpty, false);
      if (annEmptyCopy) {
        annEmptyCopy.textContent = hasFilters
          ? "No announcements matched your search or category filter."
          : "No club announcements have been posted yet. Club heads can sign in above to post the first update.";
      }
      setHidden(annResetFiltersBtn, !hasFilters);
      return;
    }

    setHidden(annEmpty, true);
    const isAdmin = Boolean(authState.isAdmin);
    const frag = document.createDocumentFragment();

    filtered.forEach((item) => {
      const card = document.createElement("article");
      card.className = `ann-card${item.pinned ? " is-pinned" : ""}`;

      const meta = document.createElement("div");
      meta.className = "ann-card-meta";
      const metaParts = [];
      if (item.pinned) metaParts.push("PINNED");
      metaParts.push(item.category.toUpperCase());
      metaParts.push(item.authorRole.toUpperCase());
      metaParts.push(formatAnnouncementDate(item.createdAtMs).toUpperCase());
      meta.textContent = metaParts.join(" · ");
      card.appendChild(meta);

      const titleEl = document.createElement("h3");
      titleEl.className = "ann-card-title";
      titleEl.textContent = item.title;
      card.appendChild(titleEl);

      const bodyEl = document.createElement("p");
      bodyEl.className = "ann-card-body";
      bodyEl.textContent = item.body;
      card.appendChild(bodyEl);

      const footer = document.createElement("div");
      footer.className = "ann-card-foot";

      const authorEl = document.createElement("span");
      authorEl.className = "ann-card-author";
      const wasEdited = item.updatedAtMs && item.createdAtMs && item.updatedAtMs - item.createdAtMs > 60000;
      authorEl.textContent = wasEdited
        ? `Posted by ${item.authorName} · Updated ${formatAnnouncementDate(item.updatedAtMs)}`
        : `Posted by ${item.authorName}`;
      footer.appendChild(authorEl);

      if (isAdmin) {
        const actions = document.createElement("div");
        actions.className = "ann-card-actions";

        const pinBtn = document.createElement("button");
        pinBtn.type = "button";
        pinBtn.className = "button button-ghost ann-action-btn";
        pinBtn.textContent = item.pinned ? "Unpin" : "Pin";
        pinBtn.disabled = isAnnSaving;
        pinBtn.addEventListener("click", () => handleTogglePinAnnouncement(item));
        actions.appendChild(pinBtn);

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "button button-ghost ann-action-btn";
        editBtn.textContent = "Edit";
        editBtn.disabled = isAnnSaving;
        editBtn.addEventListener("click", () => startEditingAnnouncement(item));
        actions.appendChild(editBtn);

        if (confirmDeleteAnnId === item.id) {
          const confirmBtn = document.createElement("button");
          confirmBtn.type = "button";
          confirmBtn.className = "button button-ghost ann-action-btn is-danger";
          confirmBtn.textContent = "Confirm Delete";
          confirmBtn.disabled = isAnnSaving;
          confirmBtn.addEventListener("click", () => handleDeleteAnnouncement(item));
          actions.appendChild(confirmBtn);

          const keepBtn = document.createElement("button");
          keepBtn.type = "button";
          keepBtn.className = "button button-ghost ann-action-btn";
          keepBtn.textContent = "Keep";
          keepBtn.disabled = isAnnSaving;
          keepBtn.addEventListener("click", () => {
            confirmDeleteAnnId = null;
            renderAnnouncementsFeed();
          });
          actions.appendChild(keepBtn);
        } else {
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "button button-ghost ann-action-btn";
          delBtn.textContent = "Delete";
          delBtn.disabled = isAnnSaving;
          delBtn.addEventListener("click", () => {
            confirmDeleteAnnId = item.id;
            renderAnnouncementsFeed();
          });
          actions.appendChild(delBtn);
        }

        footer.appendChild(actions);
      }

      card.appendChild(footer);
      frag.appendChild(card);
    });

    annFeed.appendChild(frag);
  }

  function switchTab(nextTab) {
    if (nextTab === "attendance" || nextTab === "announcements") {
      activeTab = nextTab;
    } else {
      activeTab = "roster";
    }
    tabBtns.forEach((btn) => {
      const on = btn.dataset.memberTab === activeTab;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });

    const showMemberFilters = activeTab !== "announcements";
    setHidden(membersStatsBar, !showMemberFilters);
    setHidden(membersToolbar, !showMemberFilters);
    setHidden(rosterPanel, activeTab !== "roster");
    setHidden(rosterViewControls, activeTab !== "roster");
    setHidden(attendancePanel, activeTab !== "attendance");
    setHidden(announcementsPanel, activeTab !== "announcements");

    try {
      const url = new URL(window.location.href);
      if (activeTab === "roster") url.searchParams.delete("tab");
      else url.searchParams.set("tab", activeTab);
      url.hash = "";
      window.history.replaceState(null, "", url.toString());
    } catch {}

    render();
  }

  function render() {
    const list = getFilteredMembers();
    if (activeTab === "roster") {
      renderRoster(list);
    } else if (activeTab === "attendance") {
      renderAttendanceControls();
      renderAttendanceMatrix(list);
    } else {
      renderAnnouncementControls();
      renderAnnouncementsFeed();
    }
  }

  async function refreshAnnouncementsFromCloud() {
    const fb = window.SSCAttendanceFirebase;
    if (!fb || typeof fb.loadAnnouncements !== "function") return;
    try {
      announcements = await fb.loadAnnouncements();
      announcementsLoaded = true;
      render();
    } catch (err) {
      announcementsLoaded = true;
      showAnnStatus(`Could not load club announcements: ${extractErrorMessage(err)}`, true);
      render();
    }
  }

  async function refreshFromCloud() {
    const fb = window.SSCAttendanceFirebase;
    if (!fb) return;
    try {
      const cloudSessions = await fb.loadSessions();
      if (cloudSessions.length > 0) {
        sessions = cloudSessions;
        hasCloudSessions = true;
        dirtyIds.clear();
        if (!sessions.some((s) => s.id === selectedSessionId)) {
          selectedSessionId = sessions[0].id;
        }
      } else {
        hasCloudSessions = false;
      }
      render();
    } catch (err) {
      showAttStatus(`Could not load live cloud attendance: ${extractErrorMessage(err)}`, true);
    }
  }

  async function handleTogglePinAnnouncement(item) {
    const fb = window.SSCAttendanceFirebase;
    if (!fb || !authState.isAdmin || isAnnSaving) return;
    isAnnSaving = true;
    renderAnnouncementControls();
    try {
      await fb.saveAnnouncement({
        ...item,
        pinned: !item.pinned
      });
      await refreshAnnouncementsFromCloud();
      showAnnStatus(item.pinned ? "Announcement unpinned." : "Announcement pinned to the top.");
    } catch (err) {
      showAnnStatus(`Could not update pin state: ${extractErrorMessage(err)}`, true);
    } finally {
      isAnnSaving = false;
      render();
    }
  }

  async function handleDeleteAnnouncement(item) {
    const fb = window.SSCAttendanceFirebase;
    if (!fb || !authState.isAdmin || isAnnSaving) return;
    isAnnSaving = true;
    renderAnnouncementControls();
    try {
      await fb.deleteAnnouncement(item.id);
      if (editingAnnouncementId === item.id) {
        resetAnnouncementComposer();
      }
      confirmDeleteAnnId = null;
      await refreshAnnouncementsFromCloud();
      showAnnStatus(`Deleted announcement "${item.title}".`);
    } catch (err) {
      showAnnStatus(`Could not delete announcement: ${extractErrorMessage(err)}`, true);
    } finally {
      isAnnSaving = false;
      render();
    }
  }

  // Event Listeners
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.memberTab));
  });

  gradeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeGrade = btn.dataset.gradeFilter;
      activeClass = "all";
      classSelect.value = "all";
      gradeBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      render();
    });
  });

  classSelect.addEventListener("change", () => {
    activeClass = classSelect.value;
    if (activeClass !== "all") {
      const g = activeClass.replace(/[A-Z]+$/i, "");
      activeGrade = g;
      gradeBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.gradeFilter === g));
    }
    render();
  });

  viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeView = btn.dataset.viewMode;
      viewBtns.forEach((b) => {
        const isOn = b === btn;
        b.classList.toggle("is-active", isOn);
        b.setAttribute("aria-pressed", isOn ? "true" : "false");
      });
      render();
    });
  });

  searchInput.addEventListener("input", () => {
    query = searchInput.value;
    render();
  });

  document.getElementById("members-reset-filters")?.addEventListener("click", () => {
    activeGrade = "all";
    activeClass = "all";
    query = "";
    searchInput.value = "";
    classSelect.value = "all";
    gradeBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.gradeFilter === "all"));
    render();
  });

  // Firebase Auth & Attendance Matrix Events
  async function triggerGoogleSignIn(statusFn) {
    const fb = window.SSCAttendanceFirebase;
    if (!fb) return statusFn("Firebase client is still loading. Try again in a moment.", true);
    try {
      statusFn("Opening Google Sign-In...");
      const res = await fb.signInAdmin();
      authState = res;
      if (res.isAdmin) {
        statusFn(`Signed in as authorized leader (${res.user.email}). Editing unlocked.`);
      } else {
        statusFn(`Signed in as ${res.user?.email} (Read-Only). Ask a club admin to authorize edit access.`, true);
      }
      render();
    } catch (err) {
      statusFn(`Sign-in failed: ${extractErrorMessage(err)}`, true);
    }
  }

  async function triggerGoogleSignOut(statusFn) {
    const fb = window.SSCAttendanceFirebase;
    if (!fb) return;
    await fb.signOutAdmin();
    authState = { user: null, isAdmin: false, adminProfile: null };
    confirmDeleteAnnId = null;
    resetAnnouncementComposer();
    statusFn("Signed out to read-only visitor view.");
    render();
  }

  attSigninBtn?.addEventListener("click", () => triggerGoogleSignIn(showAttStatus));
  attSignoutBtn?.addEventListener("click", () => triggerGoogleSignOut(showAttStatus));
  annSigninBtn?.addEventListener("click", () => triggerGoogleSignIn(showAnnStatus));
  annSignoutBtn?.addEventListener("click", () => triggerGoogleSignOut(showAnnStatus));

  annCopyUidBtn?.addEventListener("click", async () => {
    const uid = authState.user?.uid;
    if (!uid) return;
    try {
      await navigator.clipboard.writeText(uid);
      showAnnStatus("Copied your Google Account UID to clipboard.");
    } catch {
      showAnnStatus(`Your Google Account UID is: ${uid}`);
    }
  });

  annTitleInput?.addEventListener("input", syncAnnouncementCharCounters);
  annBodyInput?.addEventListener("input", syncAnnouncementCharCounters);

  annCancelEditBtn?.addEventListener("click", () => {
    resetAnnouncementComposer();
    showAnnStatus("");
  });

  annComposerForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fb = window.SSCAttendanceFirebase;
    if (!fb || !authState.isAdmin || isAnnSaving) return;

    const title = (annTitleInput?.value || "").trim();
    const body = (annBodyInput?.value || "").trim();
    const category = annCategorySelect?.value || "General";
    const authorName = (annAuthorNameInput?.value || "").trim();
    const authorRole = annAuthorRoleSelect?.value || "Club Head";
    const pinned = Boolean(annPinnedCheckbox?.checked);

    const existing = editingAnnouncementId
      ? announcements.find((a) => a.id === editingAnnouncementId)
      : null;

    isAnnSaving = true;
    renderAnnouncementControls();
    try {
      await fb.saveAnnouncement({
        id: existing ? existing.id : undefined,
        title,
        body,
        category,
        authorName,
        authorRole,
        pinned,
        _createdAt: existing?._createdAt || null,
        _existsInCloud: Boolean(existing)
      });
      const wasEdit = Boolean(existing);
      resetAnnouncementComposer();
      await refreshAnnouncementsFromCloud();
      showAnnStatus(wasEdit ? "Announcement updated in live feed." : "Announcement published to live club feed.");
    } catch (err) {
      showAnnStatus(`Could not publish announcement: ${extractErrorMessage(err)}`, true);
    } finally {
      isAnnSaving = false;
      render();
    }
  });

  annGrantForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fb = window.SSCAttendanceFirebase;
    if (!fb || !authState.isAdmin || isAnnSaving) return;
    const fd = new FormData(annGrantForm);
    const uid = String(fd.get("uid") || "").trim();
    const displayName = String(fd.get("displayName") || "").trim();
    const role = String(fd.get("role") || "officer");
    if (!uid || !displayName) return;

    isAnnSaving = true;
    renderAnnouncementControls();
    try {
      await fb.grantClubHeadAccess({ uid, displayName, role });
      annGrantForm.reset();
      showAnnStatus(`Granted ${role} announcement & attendance access to ${displayName}.`);
    } catch (err) {
      showAnnStatus(`Could not grant access: ${extractErrorMessage(err)}`, true);
    } finally {
      isAnnSaving = false;
      render();
    }
  });

  annCategoryBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      annCategoryFilter = btn.dataset.annCategory || "ALL";
      annCategoryBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      renderAnnouncementsFeed();
    });
  });

  annSearchInput?.addEventListener("input", () => {
    annQuery = annSearchInput.value;
    renderAnnouncementsFeed();
  });

  annResetFiltersBtn?.addEventListener("click", () => {
    annCategoryFilter = "ALL";
    annQuery = "";
    if (annSearchInput) annSearchInput.value = "";
    annCategoryBtns.forEach((b) => {
      const on = b.dataset.annCategory === "ALL";
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderAnnouncementsFeed();
  });

  attActiveSessionSelect?.addEventListener("change", () => {
    selectedSessionId = attActiveSessionSelect.value;
    render();
  });

  attMatrixHead?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-select-session]");
    if (!btn) return;
    selectedSessionId = btn.dataset.selectSession;
    render();
  });

  attMatrixBody?.addEventListener("click", (e) => {
    const cell = e.target.closest("button.att-cell");
    if (!cell || !authState.isAdmin) return;
    const sId = cell.dataset.attSession;
    const mNo = Number(cell.dataset.attMember);
    const session = sessions.find((s) => s.id === sId);
    if (!session || !Number.isInteger(mNo)) return;
    cycleCellStatus(session, mNo);
    render();
  });

  attMarkPresentBtn?.addEventListener("click", () => {
    if (!authState.isAdmin) return;
    const session = sessions.find((s) => s.id === selectedSessionId);
    if (!session) return;
    const list = getFilteredMembers();
    list.forEach((m) => setCellStatus(session, m.no, "present"));
    showAttStatus(`Marked ${list.length} displayed members present for ${session.title}. Click Save Changes to Cloud.`);
    render();
  });

  attClearSessionBtn?.addEventListener("click", () => {
    if (!authState.isAdmin) return;
    const session = sessions.find((s) => s.id === selectedSessionId);
    if (!session) return;
    const list = getFilteredMembers();
    list.forEach((m) => setCellStatus(session, m.no, "absent"));
    showAttStatus(`Cleared ${list.length} displayed members for ${session.title}. Click Save Changes to Cloud.`);
    render();
  });

  attSaveCloudBtn?.addEventListener("click", async () => {
    const fb = window.SSCAttendanceFirebase;
    if (!fb || !authState.isAdmin || isSaving || dirtyIds.size === 0) return;
    isSaving = true;
    renderAttendanceControls();
    try {
      const toSave = sessions.filter((s) => dirtyIds.has(s.id));
      for (const s of toSave) {
        await fb.saveSession(s);
      }
      await refreshFromCloud();
      showAttStatus(`Saved ${toSave.length} session(s) to live cloud attendance.`);
    } catch (err) {
      showAttStatus(`Save failed: ${extractErrorMessage(err)}`, true);
    } finally {
      isSaving = false;
      render();
    }
  });

  attInitCloudBtn?.addEventListener("click", async () => {
    const fb = window.SSCAttendanceFirebase;
    if (!fb || !authState.isAdmin || isSaving) return;
    isSaving = true;
    renderAttendanceControls();
    try {
      showAttStatus("Initializing 26/27 Thursday sessions in Firestore...");
      await fb.seedBaselineSessions(sessions);
      await refreshFromCloud();
      showAttStatus("Initialized live 26/27 Thursday sessions in cloud database.");
    } catch (err) {
      showAttStatus(`Initialization failed: ${extractErrorMessage(err)}`, true);
    } finally {
      isSaving = false;
      render();
    }
  });

  attAddSessionForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fb = window.SSCAttendanceFirebase;
    if (!fb || !authState.isAdmin || isSaving) return;
    const fd = new FormData(attAddSessionForm);
    const dateStr = String(fd.get("date") || "").trim();
    const titleStr = String(fd.get("title") || "").trim();
    const topicStr = String(fd.get("topic") || "").trim();
    if (!dateStr || !titleStr || !topicStr) return;

    const maxOrder = sessions.reduce((acc, s) => Math.max(acc, Number(s.order) || 0), 0);
    const newId = `thu-${dateStr}-${Date.now().toString(36).slice(-4)}`;
    const nextSession = {
      id: newId,
      title: titleStr,
      date: dateStr,
      topic: topicStr,
      order: maxOrder + 1,
      presentIds: [],
      lateIds: [],
      excusedIds: [],
      _existsInCloud: false
    };

    isSaving = true;
    renderAttendanceControls();
    try {
      await fb.saveSession(nextSession);
      await refreshFromCloud();
      selectedSessionId = newId;
      attAddSessionForm.reset();
      showAttStatus(`Added "${titleStr}" (${dateStr}) to live cloud attendance.`);
    } catch (err) {
      showAttStatus(`Could not add session: ${extractErrorMessage(err)}`, true);
    } finally {
      isSaving = false;
      render();
    }
  });

  attDeleteSessionBtn?.addEventListener("click", async () => {
    const fb = window.SSCAttendanceFirebase;
    if (!fb || !authState.isAdmin || isSaving) return;
    const session = sessions.find((s) => s.id === selectedSessionId);
    if (!session) return;
    if (!session._existsInCloud) {
      sessions = sessions.filter((s) => s.id !== session.id);
      dirtyIds.delete(session.id);
      selectedSessionId = sessions[0]?.id || "";
      render();
      return;
    }
    isSaving = true;
    renderAttendanceControls();
    try {
      await fb.deleteSession(session.id);
      await refreshFromCloud();
      showAttStatus(`Deleted "${session.title}" from cloud attendance.`);
    } catch (err) {
      showAttStatus(`Delete failed: ${extractErrorMessage(err)}`, true);
    } finally {
      isSaving = false;
      render();
    }
  });

  window.addEventListener("ssc:attendance-ready", () => {
    if (window.SSCAttendanceFirebase) {
      authState = window.SSCAttendanceFirebase.getAuthState();
    }
    refreshFromCloud();
    refreshAnnouncementsFromCloud();
  });

  window.addEventListener("ssc:attendance-auth", (e) => {
    authState = e.detail || { user: null, isAdmin: false, adminProfile: null };
    render();
  });

  if (window.SSCAttendanceFirebase) {
    authState = window.SSCAttendanceFirebase.getAuthState();
    refreshFromCloud();
    refreshAnnouncementsFromCloud();
  }

  syncAnnouncementCharCounters();
  switchTab(activeTab);
})();
