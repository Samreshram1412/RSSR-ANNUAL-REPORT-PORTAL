// RSSR College Annual Report Portal
// Beginner-friendly front-end demo. Data is stored in this browser using localStorage.

const DEMO_USERS = [
  { username: "admin", password: "admin123", role: "admin", name: "Portal Admin" },
  { username: "student", password: "student123", role: "student", name: "Student User" }
];

const starterReports = [
  {id:1,title:"Annual Academic Report",year:"2025",department:"Computer Science",category:"Academic",description:"Overview of teaching, learning activities and student development.",fileName:"academic-report-2025.pdf",fileUrl:"reports/academic-report-2025.pdf",date:"2025-12-10"},
  {id:2,title:"Cultural Events and Activities Report",year:"2025",department:"Administration",category:"Events & Activities",description:"Record of cultural programmes, campus celebrations and student participation.",fileName:"cultural-activities-2025.pdf",fileUrl:"reports/cultural-activities-2025.pdf",date:"2025-11-22"},
  {id:3,title:"Research and Innovation Review",year:"2024",department:"Physics",category:"Research",description:"Overview of research projects, seminars, publications and innovation activities.",fileName:"research-innovation-2024.pdf",fileUrl:"reports/research-innovation-2024.pdf",date:"2024-10-12"},
  {id:4,title:"Placement and Career Development Report",year:"2024",department:"Placement Cell",category:"Placements",description:"Summary of career training, recruitment activities and student outcomes.",fileName:"placement-report-2024.pdf",fileUrl:"reports/placement-report-2024.pdf",date:"2024-08-18"},
  {id:5,title:"Sports and Physical Education Report",year:"2023",department:"Administration",category:"Sports",description:"Record of sports events, student participation and achievements.",fileName:"sports-report-2023.pdf",fileUrl:"reports/sports-report-2023.pdf",date:"2023-09-05"},
  {id:6,title:"Commerce Department Annual Review",year:"2023",department:"Commerce",category:"Academic",description:"Review of academic activities, workshops and student accomplishments.",fileName:"commerce-review-2023.pdf",fileUrl:"reports/commerce-review-2023.pdf",date:"2023-07-14"}
];

let reports = loadReports();
let currentUser = null;
let reportModal = null;

function loadReports() {
  try {
    const saved = localStorage.getItem("rssrReports_v2");
    return saved ? JSON.parse(saved) : starterReports;
  } catch (error) {
    console.warn("Saved report data could not be read. Loading the included reports instead.", error);
    return starterReports;
  }
}
function saveReports() {
  localStorage.setItem("rssrReports_v2", JSON.stringify(reports));
}
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
}
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

document.getElementById("loginForm").addEventListener("submit", function(event) {
  event.preventDefault();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const user = DEMO_USERS.find(item => item.username === username && item.password === password);
  if (!user) {
    document.getElementById("loginError").textContent = "Incorrect username or password. Please try again.";
    return;
  }
  currentUser = user;
  document.getElementById("loginError").textContent = "";
  document.getElementById("loginScreen").classList.add("d-none");
  document.getElementById("appShell").classList.remove("d-none");
  document.getElementById("userName").textContent = user.name;
  document.getElementById("userRole").textContent = user.role === "admin" ? "Administrator" : "Student";
  document.getElementById("userAvatar").textContent = user.name.charAt(0).toUpperCase();
  document.querySelectorAll(".admin-only").forEach(item => item.classList.toggle("d-none", user.role !== "admin"));
  document.querySelectorAll(".admin-page").forEach(item => item.classList.toggle("d-none", user.role !== "admin"));
  refreshPortal();
  showPage("dashboard");
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  currentUser = null;
  document.getElementById("appShell").classList.add("d-none");
  document.getElementById("loginScreen").classList.remove("d-none");
  document.getElementById("loginForm").reset();
  showToast("You have signed out.");
});

function showPage(page) {
  const allowed = ["dashboard","reports","upload","statistics"];
  if (!allowed.includes(page)) return;
  if (["upload","statistics"].includes(page) && currentUser?.role !== "admin") return;
  document.querySelectorAll(".page-section").forEach(section => section.classList.add("d-none"));
  document.getElementById(page + "Page").classList.remove("d-none");
  document.querySelectorAll(".side-nav .nav-link").forEach(link => link.classList.toggle("active", link.dataset.page === page));
  document.getElementById("currentSection").textContent = page.charAt(0).toUpperCase() + page.slice(1);
  document.getElementById("sidebar").classList.remove("open");
  if (page === "reports") renderReports();
  if (page === "statistics") renderStatistics();
}
document.querySelectorAll("[data-page]").forEach(link => link.addEventListener("click", e => {e.preventDefault();showPage(link.dataset.page);}));
document.querySelectorAll("[data-go]").forEach(button => button.addEventListener("click", () => showPage(button.dataset.go)));
document.getElementById("menuToggle").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));

function refreshPortal() {
  saveReports();
  const departments = new Set(reports.map(r => r.department));
  const years = new Set(reports.map(r => r.year));
  document.getElementById("totalReports").textContent = reports.length;
  document.getElementById("totalDepartments").textContent = departments.size;
  document.getElementById("totalYears").textContent = years.size;
  document.getElementById("recentReports").innerHTML = reports.slice().sort((a,b) => (b.date || "").localeCompare(a.date || "")).slice(0,3).map(reportCard).join("");
  fillFilters();
  renderStatistics();
}
function reportCard(report) {
  return `<article class="report-card">
    <div class="report-card-top"><div class="doc-icon"><i class="bi bi-file-earmark-pdf"></i></div><span class="year-pill">${escapeHTML(report.year)}</span></div>
    <h3>${escapeHTML(report.title)}</h3><p>${escapeHTML(report.description || "College annual report and institutional record.")}</p>
    <div class="report-tags"><span class="tag">${escapeHTML(report.department)}</span><span class="tag">${escapeHTML(report.category)}</span></div>
    <div class="report-card-actions"><button onclick="openReport(${report.id})">View details <i class="bi bi-arrow-up-right"></i></button>
    ${currentUser?.role === "admin" ? `<span class="admin-actions"><button title="Edit" onclick="editReport(${report.id})"><i class="bi bi-pencil"></i></button><button title="Delete" onclick="deleteReport(${report.id})"><i class="bi bi-trash3"></i></button></span>` : ""}</div>
  </article>`;
}
function fillFilters() {
  const years = [...new Set(reports.map(r=>r.year))].sort((a,b)=>b-a);
  const depts = [...new Set(reports.map(r=>r.department))].sort();
  const cats = [...new Set(reports.map(r=>r.category))].sort();
  setOptions("yearFilter", years, "All years");
  setOptions("departmentFilter", depts, "All departments");
  setOptions("categoryFilter", cats, "All categories");
  const yearSelect = document.getElementById("reportYear");
  yearSelect.innerHTML = '<option value="">Select year</option>' + Array.from({length:12},(_,i)=>2026-i).map(y=>`<option>${y}</option>`).join("");
}
function setOptions(id, values, firstLabel) {
  const select = document.getElementById(id), previous = select.value;
  select.innerHTML = `<option value="">${firstLabel}</option>` + values.map(v=>`<option value="${escapeHTML(v)}">${escapeHTML(v)}</option>`).join("");
  if (values.includes(previous)) select.value = previous;
}
["searchInput","yearFilter","departmentFilter","categoryFilter","sortFilter"].forEach(id => {
  document.getElementById(id).addEventListener(id === "searchInput" ? "input" : "change", renderReports);
});
document.getElementById("clearFilters").addEventListener("click", () => {
  document.getElementById("searchInput").value = "";
  ["yearFilter", "departmentFilter", "categoryFilter"].forEach(id => document.getElementById(id).value = "");
  document.getElementById("sortFilter").value = "newest";
  renderReports();
});
function renderReports() {
  const query = document.getElementById("searchInput").value.toLowerCase().trim();
  const year = document.getElementById("yearFilter").value;
  const dept = document.getElementById("departmentFilter").value;
  const cat = document.getElementById("categoryFilter").value;
  const sort = document.getElementById("sortFilter").value;
  const filtered = reports.filter(r => {
    const searchable = [r.title, r.description, r.department, r.category, r.year].join(" ").toLowerCase();
    return searchable.includes(query) && (!year || r.year === year) && (!dept || r.department === dept) && (!cat || r.category === cat);
  });
  filtered.sort((a,b) => {
    if (sort === "oldest") return (a.date || "").localeCompare(b.date || "");
    if (sort === "title") return a.title.localeCompare(b.title);
    return (b.date || "").localeCompare(a.date || "");
  });
  document.getElementById("reportsList").innerHTML = filtered.map(reportCard).join("");
  document.getElementById("resultsCount").textContent = `Showing ${filtered.length} of ${reports.length} reports`;
  document.getElementById("emptyState").classList.toggle("d-none", filtered.length !== 0);
}

function openReport(id) {
  const report = reports.find(r=>r.id===id);
  if (!report) return;
  document.getElementById("modalTitle").textContent = report.title;
  document.getElementById("modalMeta").innerHTML = [report.year,report.department,report.category].map(x=>`<span>${escapeHTML(x)}</span>`).join("");
  document.getElementById("modalDescription").textContent = report.description || "No additional description was provided.";
  const view = document.getElementById("modalViewFile"), download = document.getElementById("modalDownload");
  const previewWrap = document.getElementById("pdfPreviewWrap"), preview = document.getElementById("pdfPreview");
  if (report.fileData || report.fileUrl) {
    const documentUrl = report.fileData || report.fileUrl;
    view.href = documentUrl; view.classList.remove("disabled");
    download.href = documentUrl; download.download = report.fileName || "annual-report.pdf"; download.classList.remove("disabled");
    document.getElementById("modalFileNote").textContent = "Attached file: " + (report.fileName || "PDF document");
    preview.src = documentUrl;
    previewWrap.classList.remove("d-none");
  } else {
    view.removeAttribute("href"); download.removeAttribute("href");
    view.classList.add("disabled"); download.classList.add("disabled");
    document.getElementById("modalFileNote").textContent = "No PDF is attached to this report.";
    preview.removeAttribute("src");
    previewWrap.classList.add("d-none");
  }
  reportModal = bootstrap.Modal.getOrCreateInstance(document.getElementById("reportModal"));
  reportModal.show();
}

document.getElementById("reportForm").addEventListener("submit", async function(event) {
  event.preventDefault();
  if (currentUser?.role !== "admin") return;
  document.getElementById("formMessage").textContent = "";
  const id = document.getElementById("reportId").value;
  const file = document.getElementById("reportFile").files[0];
  if (file && file.type !== "application/pdf") {
    document.getElementById("formMessage").textContent = "Please select a PDF file only.";
    return;
  }
  const existing = reports.find(r=>r.id===Number(id));
  let fileData = existing?.fileData || "", fileName = existing?.fileName || "";
  if (file) {
    if (file.size > 1.5 * 1024 * 1024) {
      document.getElementById("formMessage").textContent = "Please use a PDF smaller than 1.5 MB.";
      return;
    }
    fileData = await readFile(file); fileName = file.name;
  }
  const report = {
    id: id ? Number(id) : Date.now(),
    title: document.getElementById("reportTitle").value.trim(),
    year: document.getElementById("reportYear").value,
    department: document.getElementById("reportDepartment").value,
    category: document.getElementById("reportCategory").value,
    description: document.getElementById("reportDescription").value.trim(),
    fileName, fileData, fileUrl: existing?.fileUrl || "", date: new Date().toISOString().slice(0,10)
  };
  if (id) reports = reports.map(r=>r.id===Number(id) ? report : r);
  else reports.push(report);
  try {
    saveReports();
  } catch (error) {
    document.getElementById("formMessage").textContent = "This PDF is too large for browser storage. Try a smaller PDF (under 1.5 MB) or use a linked PDF in the project reports folder.";
    return;
  }
  refreshPortal(); resetReportForm(); showPage("reports");
  showToast(id ? "Report updated successfully." : "New report added successfully.");
});
function readFile(file) {
  return new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
function editReport(id) {
  if (currentUser?.role !== "admin") return;
  const report = reports.find(r=>r.id===id); if (!report) return;
  document.getElementById("reportId").value = report.id;
  document.getElementById("reportTitle").value = report.title;
  document.getElementById("reportYear").value = report.year;
  document.getElementById("reportDepartment").value = report.department;
  document.getElementById("reportCategory").value = report.category;
  document.getElementById("reportDescription").value = report.description || "";
  document.getElementById("formHeading").textContent = "Edit report";
  document.getElementById("formMessage").textContent = "";
  showPage("upload");
}
function deleteReport(id) {
  if (currentUser?.role !== "admin") return;
  const report = reports.find(r=>r.id===id);
  if (report && confirm(`Delete "${report.title}"? This action cannot be undone.`)) {
    reports = reports.filter(r=>r.id!==id); saveReports(); refreshPortal(); renderReports(); showToast("Report deleted.");
  }
}
function resetReportForm() {
  document.getElementById("reportForm").reset();
  document.getElementById("reportId").value = "";
  document.getElementById("formHeading").textContent = "Add a report";
  document.getElementById("formMessage").textContent = "";
}
document.getElementById("cancelEdit").addEventListener("click", () => {resetReportForm();showPage("reports");});
document.getElementById("reportModal").addEventListener("hidden.bs.modal", () => {
  document.getElementById("pdfPreview").removeAttribute("src");
});

function renderStatistics() {
  if (!document.getElementById("yearChart")) return;
  document.getElementById("statTotal").textContent = reports.length;
  document.getElementById("statDepts").textContent = new Set(reports.map(r=>r.department)).size;
  document.getElementById("statCats").textContent = new Set(reports.map(r=>r.category)).size;
  drawBars("yearChart", countBy("year"));
  drawBars("departmentChart", countBy("department"));
}
function countBy(field) {
  const counts = {};
  reports.forEach(r=>counts[r[field]]=(counts[r[field]]||0)+1);
  return Object.entries(counts).sort((a,b)=>b[1]-a[1]);
}
function drawBars(id, items) {
  const max = Math.max(1,...items.map(item=>item[1]));
  document.getElementById(id).innerHTML = items.length ? items.map(([label,count])=>`<div class="bar-row"><span title="${escapeHTML(label)}">${escapeHTML(label)}</span><div class="bar-track"><div class="bar-fill" style="width:${count/max*100}%"></div></div><strong>${count}</strong></div>`).join("") : "<p class='text-muted small'>No report data available.</p>";
}

// Start with clean demo form defaults.
fillFilters();
