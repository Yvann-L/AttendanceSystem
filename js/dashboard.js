/* =========================================
   1. DASHBOARD STATE
   ========================================= */
const students = [];
let myId = "";

/* =========================================
   2. ROTATING 6-DIGIT ATTENDANCE CODE (DEMO)
   Derived from Student ID, secret, and 30-second window.
   ========================================= */
const SECRET = "attendance-demo-secret";
const STEP = 30000;

function hash(str) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;

  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }

  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

const windowNow = () => Math.floor(Date.now() / STEP);

const codeFor = (id, win) =>
  String(hash(SECRET + "|" + id.trim().toLowerCase() + "|" + win) % 1000000).padStart(6, "0");

function tick() {
  if ($("codePanel").hidden || !myId) return;

  const c = codeFor(myId, windowNow());
  $("myCode").textContent = c.slice(0, 3) + " " + c.slice(3);

  const left = STEP - (Date.now() % STEP);
  $("timerBar").style.width = (left / STEP) * 100 + "%";
  $("timerText").textContent = "New code in " + Math.ceil(left / 1000) + "s";
}

setInterval(tick, 1000);

/* =========================================
   3. DASHBOARD INITIALIZATION & ROLE MODE
   ========================================= */
function openDashboard(name, role, sid) {
  myId = sid || "";
  $("greeting").textContent = "Welcome, " + name.split(" ")[0];
  $("meName").textContent = name;
  $("meRole").textContent = role;
  $("meAvatar").textContent = initials(name);
  $("today").textContent = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  applyMode(role === "Student");
  show("app");
}

function applyMode(isStudent) {
  ["navStudents", "navTake", "toggleAdd", "emptyAdd"].forEach((id) => {
    $(id).hidden = isStudent;
  });

  $("statLabel").textContent = isStudent ? "Attendance rate" : "Students enrolled";
  $("panelTitle").textContent = isStudent ? "My attendance record" : "Enrolled students";
  $("emptyTitle").textContent = isStudent ? "No attendance recorded yet" : "No students enrolled yet";
  $("emptyText").textContent = isStudent
    ? "Your attendance will appear here once your teacher starts recording it."
    : "Add your first student to start recording attendance.";

  $("addForm").hidden = true;
  $("codePanel").hidden = !isStudent;
  $("markPanel").hidden = isStudent;
  $("markMsg").textContent = "";

  if (isStudent) {
    $("codeId").textContent = "ID: " + myId;
    $("statPresent").textContent = "0";
    tick();
    $("statTotal").textContent = "0%";
    $("emptyState").hidden = false;
    $("studentTable").hidden = true;
  } else {
    renderStudents();
  }
}

$("logoutBtn").addEventListener("click", (e) => {
  e.preventDefault();
  show("login");
});

/* =========================================
   4. ADD STUDENT & RENDER TABLE
   ========================================= */
const openAdd = () => {
  $("addForm").hidden = false;
  $("stName").focus();
};

$("toggleAdd").addEventListener("click", openAdd);
$("emptyAdd").addEventListener("click", openAdd);
$("cancelAdd").addEventListener("click", () => {
  $("addForm").hidden = true;
});

$("addForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("stName").value.trim();
  const id = $("stId").value.trim();

  if (!name || !id) return;

  students.push({ name, id, status: "Not marked", time: "—" });
  $("stName").value = "";
  $("stId").value = "";
  $("addForm").hidden = true;
  renderStudents();
});

function renderStudents() {
  const body = $("studentRows");
  body.innerHTML = "";

  students.forEach((s) => {
    const tr = document.createElement("tr");

    const c1 = document.createElement("td");
    const cell = document.createElement("div");
    const av = document.createElement("span");
    const nm = document.createElement("span");
    cell.className = "cell";
    av.className = "avatar";
    av.textContent = initials(s.name);
    nm.textContent = s.name;
    cell.append(av, nm);
    c1.appendChild(cell);

    const c2 = document.createElement("td");
    c2.textContent = s.id;

    const c3 = document.createElement("td");
    const b = document.createElement("span");
    b.className = "badge" + (s.status === "Present" ? " present" : "");
    b.textContent = s.status;
    c3.appendChild(b);

    const c4 = document.createElement("td");
    c4.textContent = s.time;

    tr.append(c1, c2, c3, c4);
    body.appendChild(tr);
  });

  $("statTotal").textContent = students.length;
  $("statPresent").textContent = students.filter((s) => s.status === "Present").length;
  $("emptyState").hidden = students.length > 0;
  $("studentTable").hidden = students.length === 0;
}

/* =========================================
   5. TEACHER ATTENDANCE CODE VERIFICATION
   ========================================= */
function setMark(text, ok) {
  $("markMsg").textContent = text;
  $("markMsg").className = "msg" + (ok ? " ok" : "");
}

$("markForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const val = $("codeInput").value.replace(/\D/g, "");

  if (val.length !== 6) {
    setMark("Enter the 6-digit code.", false);
    return;
  }
  if (!students.length) {
    setMark("No students enrolled yet. Add a student first.", false);
    return;
  }

  const w = windowNow();
  // Accept current and previous 30s window so a code doesn't expire mid-typing
  const s = students.find((st) => [w, w - 1].some((x) => codeFor(st.id, x) === val));

  if (!s) {
    setMark("Code not recognized or expired. Ask the student for the current code.", false);
    return;
  }
  if (s.status === "Present") {
    setMark(s.name + " is already marked present.", false);
    return;
  }

  s.status = "Present";
  s.time = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  setMark(s.name + " marked present at " + s.time + ".", true);
  $("codeInput").value = "";
  renderStudents();
});