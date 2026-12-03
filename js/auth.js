/* =========================================
   SHARED DOM HELPERS & VIEW SWITCHING
   ========================================= */
const $ = (id) => document.getElementById(id);
const views = ["login", "signup", "app"];

function show(view) {
  views.forEach((v) => {
    $(v).hidden = v !== view;
  });
}

function initials(name) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || "U"
  );
}

/* =========================================
   NAVIGATION LINKS & PASSWORD VISIBILITY
   ========================================= */
document.querySelectorAll("[data-go]").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    show(link.dataset.go);
  });
});

document.querySelectorAll("[data-peek]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = $(btn.dataset.peek);
    const isVisible = input.type === "text";
    input.type = isVisible ? "password" : "text";
    btn.setAttribute("aria-label", isVisible ? "Show password" : "Hide password");
  });
});

/* =========================================
   ROLE-BASED STUDENT ID FIELD TOGGLE
   ========================================= */
const syncSignupRole = () => {
  $("suIdWrap").hidden = $("suRole").value !== "Student";
};
$("suRole").addEventListener("change", syncSignupRole);
syncSignupRole();

const syncLoginRole = () => {
  $("loginIdWrap").hidden = $("loginRole").value !== "Student";
};
$("loginRole").addEventListener("change", syncLoginRole);
syncLoginRole();

/* =========================================
   LOGIN & SIGN UP FORM SUBMISSION
   ========================================= */
$("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = $("loginEmail").value.trim();
  const pass = $("loginPass").value;
  const role = $("loginRole").value;
  const sid = $("loginStudentId").value.trim();

  if (!email || !pass) {
    $("loginMsg").textContent = "Enter your email and password.";
    return;
  }
  if (role === "Student" && !sid) {
    $("loginMsg").textContent = "Enter your student ID.";
    return;
  }

  $("loginMsg").textContent = "";
  openDashboard(email.split("@")[0], role, sid);
});

$("signupForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("suName").value.trim();
  const email = $("suEmail").value.trim();
  const role = $("suRole").value;
  const sid = $("suStudentId").value.trim();
  const pass = $("suPass").value;
  const pass2 = $("suPass2").value;
  const msg = $("signupMsg");

  if (!name || !email || !pass) {
    msg.textContent = "Please fill in every field.";
    return;
  }
  if (role === "Student" && !sid) {
    msg.textContent = "Enter your student ID.";
    return;
  }
  if (pass.length < 8) {
    msg.textContent = "Password must be at least 8 characters.";
    return;
  }
  if (pass !== pass2) {
    msg.textContent = "Passwords do not match.";
    return;
  }

  msg.textContent = "";
  openDashboard(name, role, sid);
});