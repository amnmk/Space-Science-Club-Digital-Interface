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

  const searchInput = document.getElementById("members-search");
  const classSelect = document.getElementById("members-class-filter");
  const gradeBtns = Array.from(document.querySelectorAll("[data-grade-filter]"));
  const viewBtns = Array.from(document.querySelectorAll("[data-view-mode]"));
  const countEl = document.getElementById("members-count-label");
  const cardsContainer = document.getElementById("members-cards-view");
  const tableContainer = document.getElementById("members-table-view");
  const tableBody = document.getElementById("members-table-body");
  const emptyEl = document.getElementById("members-empty");

  if (!cardsContainer || !tableBody) return;

  let activeGrade = "all";
  let activeClass = "all";
  let activeView = "cards";
  let query = "";

  try {
    const urlQ = new URLSearchParams(window.location.search).get("q");
    if (urlQ) {
      query = urlQ;
      searchInput.value = urlQ;
    }
  } catch {}

  // Populate unique class sections sorted nicely (9B..9I, 10A..10I, 11A..11E)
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

  function render() {
    const q = query.trim().toLowerCase();
    const list = MEMBERS.filter((m) => {
      if (activeGrade !== "all" && m.grade !== activeGrade) return false;
      if (activeClass !== "all" && m.cls !== activeClass) return false;
      if (q) {
        const hay = `${m.no} #${m.no} ${m.name} ${m.cls} grade ${m.grade}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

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

  render();
})();
