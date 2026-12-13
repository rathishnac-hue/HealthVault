/* ==========================================================================
   HealthVault JavaScript (app.js)
   Handles navigation, fictional sample data, Supabase medication records,
   document previews, and the doctor-friendly summary.
   ========================================================================== */

// --------------------------------------------------------------------------
// 1. FICTIONAL DEMONSTRATION DATA
// --------------------------------------------------------------------------

const supabaseUrl = "https://vkfasiwozlndfhcsnfhq.supabase.co";
const supabasePublishableKey = "sb_publishable_sMgRx8p_RQ012PLScGc5GA_bqytXnnP";

const supabaseClient = window.supabase.createClient(
  supabaseUrl,
  supabasePublishableKey
);









// Starting sample medications (users can add mozre or remove these)
let medications = [
  {
    id: 1,
    name: "Sample Vitamin D3",
    dosage: "1000 IU",
    schedule: "Once daily with breakfast",
    notes: "Fictional daily supplement example"
  },
  {
    id: 2,
    name: "Sample Cetirizine",
    dosage: "10 mg",
    schedule: "As needed in spring",
    notes: "Fictional seasonal allergy example"
  },
  {
    id: 3,
    name: "Sample Iron Supplement",
    dosage: "65 mg",
    schedule: "Every other morning",
    notes: "Fictional nutrition support example"
  }
];

// Starting sample health measurements
let measurements = [
  {
    id: 101,
    type: "Blood Pressure",
    value: "118/76",
    unit: "mmHg",
    date: "2026-11-16",
    note: "Morning seated reading (sample)"
  },
  {
    id: 102,
    type: "Resting Heart Rate",
    value: "72",
    unit: "bpm",
    date: "2026-11-16",
    note: "After 5 minutes rest (sample)"
  },
  {
    id: 103,
    type: "Body Temperature",
    value: "36.7",
    unit: "°C",
    date: "2026-11-10",
    note: "Routine wellness check (sample)"
  },
  {
    id: 104,
    type: "Body Weight",
    value: "64.5",
    unit: "kg",
    date: "2026-11-04",
    note: "Home scale log (sample)"
  }
];

// Fictional prescriptions and laboratory reports
const medicalDocuments = [
  {
    id: "doc-1",
    category: "lab",
    categoryLabel: "Laboratory Report",
    title: "Sample Annual Blood Panel (CBC)",
    date: "2026-10-12",
    source: "Harborview Diagnostics Lab (Fictional)",
    summary: "Demonstration laboratory layout showing sample routine blood count items.",
    details: [
      "Document Type: Fictional Laboratory Report",
      "Collection Date: 12 October 2026",
      "Ordering Clinician: Dr. Priya Nair (Fictional)",
      "Sample Line Items: Hemoglobin 13.4 g/dL • White Cell Count 6.2 x10^9/L • Platelets 245 x10^9/L",
      "Prototype Notice: Values are fictional placeholders and do not represent a real lab result or diagnosis."
    ]
  },
  {
    id: "doc-2",
    category: "prescription",
    categoryLabel: "Prescription Record",
    title: "Sample Prescription — Seasonal Allergy",
    date: "2026-09-20",
    source: "Greenleaf Pharmacy (Fictional)",
    summary: "Fictional pharmacy prescription sheet kept for personal medication reference.",
    details: [
      "Document Type: Fictional Prescription Copy",
      "Issue Date: 20 September 2026",
      "Prescriber: Dr. Priya Nair (Fictional)",
      "Sample Item: Sample Cetirizine 10 mg — 30 tablets",
      "Prototype Notice: Demonstration record only. Never use a prototype to verify real prescriptions."
    ]
  },
  {
    id: "doc-3",
    category: "lab",
    categoryLabel: "Laboratory Report",
    title: "Sample Lipid & Cholesterol Sheet",
    date: "2026-06-03",
    source: "Harborview Diagnostics Lab (Fictional)",
    summary: "Fictional wellness screening document included for document preview testing.",
    details: [
      "Document Type: Fictional Laboratory Report",
      "Collection Date: 03 June 2026",
      "Sample Line Items: Total Cholesterol 176 mg/dL • HDL 58 mg/dL • Triglycerides 92 mg/dL",
      "Prototype Notice: Demonstration data only — no medical interpretation is provided."
    ]
  },
  {
    id: "doc-4",
    category: "prescription",
    categoryLabel: "Prescription Record",
    title: "Sample Vitamin D3 Refill Note",
    date: "2026-04-18",
    source: "Harborview Community Clinic (Fictional)",
    summary: "Fictional clinic handout documenting daily vitamin guidance.",
    details: [
      "Document Type: Fictional Clinic Note",
      "Date: 18 April 2026",
      "Sample Item: Sample Vitamin D3 1000 IU daily",
      "Prototype Notice: Fictional placeholder content for student project testing."
    ]
  }
];

// Chronological health-history timeline events
let timelineEvents = [
  {
    date: "2026-10-12",
    category: "Lab Check",
    title: "Annual Blood Panel Uploaded (Sample)",
    description: "Fictional routine lab report added to Medical Documents."
  },
  {
    date: "2026-09-20",
    category: "Checkup",
    title: "Autumn Clinic Visit (Sample)",
    description: "Fictional primary care checkup at Harborview Community Clinic."
  },
  {
    date: "2026-06-03",
    category: "Lab Check",
    title: "Routine Wellness Screening (Sample)",
    description: "Fictional lipid screening record archived for reference."
  },
  {
    date: "2026-03-15",
    category: "Immunization",
    title: "Annual Flu Shot Logged (Sample)",
    description: "Fictional community pharmacy immunization record."
  }
];

// Keep track of the currently selected document filter
let activeDocFilter = "all";

// --------------------------------------------------------------------------
// 2. DOM ELEMENT REFERENCES
// --------------------------------------------------------------------------

const navLinks = document.querySelectorAll(".nav-link");
const pageSections = document.querySelectorAll(".page-section");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const sidebarNav = document.getElementById("sidebarNav");

const feedbackBanner = document.getElementById("feedbackBanner");
const feedbackMessage = document.getElementById("feedbackMessage");
const closeFeedbackBtn = document.getElementById("closeFeedbackBtn");

const medicationForm = document.getElementById("medicationForm");
const medicationList = document.getElementById("medicationList");

const measurementForm = document.getElementById("measurementForm");
const measurementsList = document.getElementById("measurementsList");
const measureDateInput = document.getElementById("measureDate");

const documentsGrid = document.getElementById("documentsGrid");
const docFilterButtons = document.querySelectorAll("[data-doc-filter]");

const timelineList = document.getElementById("timelineList");
const doctorSummarySheet = document.getElementById("doctorSummarySheet");

const documentModal = document.getElementById("documentModal");
const modalCategory = document.getElementById("modalCategory");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalDoneBtn = document.getElementById("modalDoneBtn");

// --------------------------------------------------------------------------
// 3. HELPER FUNCTIONS
// --------------------------------------------------------------------------

// Shows a friendly confirmation banner at the top of the screen
function showFeedback(message) {
  feedbackMessage.textContent = message;
  feedbackBanner.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Safely prevents raw HTML characters from user inputs
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Switches which page section is currently visible
function navigateToSection(sectionName) {
  pageSections.forEach((section) => {
    const isMatch = section.id === "section-" + sectionName;
    section.classList.toggle("active", isMatch);
  });

  navLinks.forEach((btn) => {
    const isActive = btn.dataset.section === sectionName;
    btn.classList.toggle("active", isActive);
    if (isActive) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  });

  // Close the mobile navigation drawer after clicking a link
  sidebarNav.classList.remove("open");
  mobileMenuBtn.setAttribute("aria-expanded", "false");
}

// --------------------------------------------------------------------------
// 4. RENDER FUNCTIONS (Update the screen whenever data changes)
// --------------------------------------------------------------------------

function renderDashboard() {
  document.getElementById("dashMedCount").textContent = medications.length;
  document.getElementById("dashDocCount").textContent = medicalDocuments.length;
  document.getElementById("dashTimelineCount").textContent = timelineEvents.length;

  // Show the newest measurement on the dashboard
  if (measurements.length > 0) {
    const latest = measurements[0];
    document.getElementById("dashLatestMeasure").textContent = latest.value + " " + latest.unit;
    document.getElementById("dashLatestMeasureLabel").textContent = latest.type + " (" + latest.date + ")";
    document.getElementById("mobileLatestMeasurement").textContent = latest.value + " " + latest.unit;
    document.getElementById("mobileLatestMeasurementMeta").textContent = latest.type + " · " + latest.date;
  } else {
    document.getElementById("dashLatestMeasure").textContent = "—";
    document.getElementById("dashLatestMeasureLabel").textContent = "No sample entries";
    document.getElementById("mobileLatestMeasurement").textContent = "—";
    document.getElementById("mobileLatestMeasurementMeta").textContent = "No sample readings yet";
  }

  // Preview up to 3 medications
  const medPreviewEl = document.getElementById("dashMedPreview");
  if (medications.length === 0) {
    medPreviewEl.innerHTML = "<li><span>No sample medications listed yet.</span></li>";
  } else {
    medPreviewEl.innerHTML = medications
      .slice(0, 3)
      .map((med) => `
        <li>
          <span><strong>${escapeHtml(med.name)}</strong> — ${escapeHtml(med.dosage)}</span>
          <span class="pill">Sample</span>
        </li>
      `)
      .join("");
  }

  // Preview up to 3 recent timeline events
  const sortedEvents = [...timelineEvents].sort((a, b) => b.date.localeCompare(a.date));
  const timelinePreviewEl = document.getElementById("dashTimelinePreview");
  timelinePreviewEl.innerHTML = sortedEvents
    .slice(0, 3)
    .map((item) => `
      <li>
        <span><strong>${escapeHtml(item.title)}</strong></span>
        <span class="stat-hint">${escapeHtml(item.date)}</span>
      </li>
    `)
    .join("");
}

function renderMedications() {
  if (medications.length === 0) {
    medicationList.innerHTML = `
      <div class="card">
        <p class="med-details">No sample medications are currently listed. Use the form above to add a demonstration entry.</p>
      </div>
    `;
    return;
  }

  medicationList.innerHTML = medications
    .map((med) => `
      <article class="med-item">
        <div>
          <div class="med-title">${escapeHtml(med.name)} <span class="pill">${escapeHtml(med.dosage)}</span></div>
          <p class="med-details"><strong>Schedule:</strong> ${escapeHtml(med.schedule)}</p>
          ${med.notes ? `<p class="med-details"><strong>Note:</strong> ${escapeHtml(med.notes)}</p>` : ""}
        </div>
        <button
          class="btn btn-danger-outline"
          type="button"
          data-remove-med="${med.id}"
          aria-label="Remove ${escapeHtml(med.name)}">
          Remove
        </button>
      </article>
    `)
    .join("");
}

function renderDocuments() {
  const filtered = activeDocFilter === "all"
    ? medicalDocuments
    : medicalDocuments.filter((doc) => doc.category === activeDocFilter);

  documentsGrid.innerHTML = filtered
    .map((doc) => `
      <article class="doc-card">
        <span class="pill">${escapeHtml(doc.categoryLabel)}</span>
        <h3>${escapeHtml(doc.title)}</h3>
        <p class="doc-meta">${escapeHtml(doc.date)} • ${escapeHtml(doc.source)}</p>
        <p>${escapeHtml(doc.summary)}</p>
        <button class="btn btn-secondary" type="button" data-open-doc="${doc.id}">
          Preview Document
        </button>
      </article>
    `)
    .join("");
}

function renderMeasurements() {
  if (measurements.length === 0) {
    measurementsList.innerHTML = `
      <div class="card">
        <p class="med-details">No sample measurements recorded yet. Add one using the form above.</p>
      </div>
    `;
    return;
  }

  measurementsList.innerHTML = measurements
    .map((item) => `
      <article class="stat-card">
        <span class="stat-label">${escapeHtml(item.type)}</span>
        <strong class="stat-value">${escapeHtml(item.value)} ${escapeHtml(item.unit)}</strong>
        <p class="stat-hint">Date: ${escapeHtml(item.date)}</p>
        ${item.note ? `<p class="stat-hint">${escapeHtml(item.note)}</p>` : ""}
      </article>
    `)
    .join("");
}

function renderTimeline() {
  const sorted = [...timelineEvents].sort((a, b) => b.date.localeCompare(a.date));

  timelineList.innerHTML = sorted
    .map((event) => `
      <li class="timeline-item">
        <div class="timeline-date">${escapeHtml(event.date)} • ${escapeHtml(event.category)}</div>
        <h3 class="timeline-title">${escapeHtml(event.title)}</h3>
        <p class="timeline-desc">${escapeHtml(event.description)}</p>
      </li>
    `)
    .join("");
}

function renderDoctorSummary() {


    const patient = accountProfile || {};
  const patientName = patient.full_name || "Patient";
  const patientDob = patient.date_of_birth || "Not provided";
  const patientBloodType = patient.blood_type || "Not provided";
  const patientClinic = patient.clinic || "Not provided";
  const patientAllergies = patient.allergies || "Not provided";






















  const medRows = databaseMedicationRows.length > 0
    ? databaseMedicationRows.map((m) => `
        <tr>
          <td>${escapeHtml(m.medication_name)}</td>
          <td>${escapeHtml(m.dosage || "Not provided")}</td>
          <td>${escapeHtml(m.frequency || "Not provided")}</td>
        </tr>
      `).join("")
    : `<tr><td colspan="3">No saved medications yet.</td></tr>`;


  const measureRows = accountMeasurements.length > 0
    ? accountMeasurements.slice(0, 5).map((m) => `
        <tr>
          <td>${escapeHtml(m.measurement_type)}</td>
          <td>${escapeHtml(m.value)} ${escapeHtml(m.unit || "")}</td>
          <td>${escapeHtml(m.measured_on || "Not provided")}</td>
        </tr>
      `).join("")
    : `<tr><td colspan="3">No saved measurements yet.</td></tr>`;


  const recentEvents = [
    ...databaseMedicationRows.map((row) => ({
      date: row.created_at?.slice(0, 10) || "",
      title: "Medication: " + (row.medication_name || "Saved record")
    })),
    ...accountMeasurements.map((row) => ({
      date: row.measured_on || "",
      title: String(row.measurement_type || "Measurement") + ": " + String(row.value || "") + (row.unit ? " " + row.unit : "")
    })),
    ...accountDocuments.map((row) => ({
      date: row.document_date || row.created_at?.slice(0, 10) || "",
      title: "Document: " + (row.title || "Saved record")
    }))
  ]
    .filter((event) => event.date)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4)
    .map((event) => "<li><strong>" + escapeHtml(event.date) + ":</strong> " + escapeHtml(event.title) + "</li>")
    .join("") || "<li>No saved account activity yet.</li>";

  doctorSummarySheet.innerHTML = `
    <div class="summary-sheet-head">
      <div>
        <span class="pill">PROTOTYPE APPOINTMENT SUMMARY</span>
        <h3 style="margin: 8px 0 4px;">${escapeHtml(patientName)}</h3>
        <p class="doc-meta">DOB: ${escapeHtml(patientDob)} • Blood Type: ${escapeHtml(patientBloodType)} • ID: ${escapeHtml(patient.user_id || "Not provided")}</p>
      </div>
      <div>
       <p class="doc-meta"><strong>Allergies:</strong> ${escapeHtml(patientAllergies)}</p>
<p class="doc-meta"><strong>Clinic:</strong> ${escapeHtml(patientClinic)}</p>
      </div>
    </div>

    <div class="summary-block">
      <h4>Current Medications (${databaseMedicationRows.length})</h4>
      <table class="summary-table">
        <thead>
          <tr>
            <th>Medication</th>
            <th>Dosage</th>
            <th>Schedule</th>
          </tr>
        </thead>
        <tbody>${medRows}</tbody>
      </table>
    </div>

    <div class="summary-block">
      <h4>Recent Measurements</h4>
      <table class="summary-table">
        <thead>
          <tr>
            <th>Measurement</th>
            <th>Value</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>${measureRows}</tbody>
      </table>
    </div>

    <div class="summary-block">
      <h4>Recent Timeline Highlights</h4>
      <ul class="simple-list">${recentEvents}</ul>
    </div>

    <p class="form-hint">
     Disclaimer: This summary displays saved HealthVault records. Please verify all information before sharing with a healthcare professional.
    </p>
  `;
}

// Convenience function that updates every view at once
function renderAll() {
  renderDashboard();
  renderMedications();
  renderDocuments();
  renderMeasurements();
  renderTimeline();
  renderDoctorSummary();
}

// --------------------------------------------------------------------------
// 5. EVENT LISTENERS (Handling clicks and form submissions)
// --------------------------------------------------------------------------

// Sidebar navigation links
navLinks.forEach((btn) => {
  btn.addEventListener("click", () => {
    navigateToSection(btn.dataset.section);
  });
});

// Dashboard quick-jump buttons
document.addEventListener("click", (event) => {
  const jumpBtn = event.target.closest("[data-jump]");
  if (jumpBtn) {
    navigateToSection(jumpBtn.dataset.jump);
  }
});

// Mobile menu toggle
mobileMenuBtn.addEventListener("click", () => {
  const isOpen = sidebarNav.classList.toggle("open");
  mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
});

// Close feedback alert
closeFeedbackBtn.addEventListener("click", () => {
  feedbackBanner.classList.add("hidden");
});

// Save a fictional medication test row for the currently signed-in account.
medicationForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("medName").value.trim();
  const dosage = document.getElementById("medDosage").value.trim();
  const schedule = document.getElementById("medSchedule").value.trim();
  const notes = document.getElementById("medNotes").value.trim();

  if (!name || !dosage || !schedule) return;

  const { data: userData, error: userError } = await supabaseClient.auth.getUser();
  if (userError || !userData.user) {
    showFeedback("Please sign in again before saving a medication test record.");
    return;
  }

  const { data: savedRow, error: insertError } = await supabaseClient
    .from("medications")
    .insert({
      user_id: userData.user.id,
      medication_name: name,
      dosage,
      frequency: schedule,
      instructions: notes
    })
    .select("id")
    .single();

  if (insertError) {
    showFeedback(`Medication test insert failed: ${insertError.message}`);
    return;
  }

  medicationForm.reset();
  showFeedback(`Fictional test record saved to this account (record ID ${savedRow.id}).`);
  await loadDatabaseMedications(userData.user.id);
});
// Remove a sample medication using event delegation
medicationList.addEventListener("click", (event) => {
  const removeBtn = event.target.closest("[data-remove-med]");
  if (!removeBtn) return;

  const idToRemove = Number(removeBtn.dataset.removeMed);
  const removedItem = medications.find((m) => m.id === idToRemove);

  medications = medications.filter((m) => m.id !== idToRemove);
  renderAll();

  if (removedItem) {
    showFeedback(`Removed "${removedItem.name}" from your sample medication list.`);
  }
});

// Add a new sample health measurement
measurementForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const typeAndUnit = document.getElementById("measureType").value.split("|");
  const type = typeAndUnit[0];
  const unit = typeAndUnit[1];
  const value = document.getElementById("measureValue").value.trim();
  const date = document.getElementById("measureDate").value;
  const note = document.getElementById("measureNote").value.trim();

  if (!value || !date) {
    return;
  }

  measurements.unshift({
    id: Date.now(),
    type,
    value,
    unit,
    date,
    note
  });

  timelineEvents.unshift({
    date,
    category: "Measurement",
    title: `Logged sample ${type}: ${value} ${unit}`,
    description: note || "Added via Health Measurements form."
  });

  measurementForm.reset();
  measureDateInput.value = new Date().toISOString().slice(0, 10);
  renderAll();
  showFeedback(`Added sample ${type} reading (${value} ${unit}).`);
});

// Document category filters
docFilterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeDocFilter = btn.dataset.docFilter;
    docFilterButtons.forEach((b) => b.classList.toggle("active", b === btn));
    renderDocuments();
  });
});

// Open document preview modal
documentsGrid.addEventListener("click", (event) => {
  const openBtn = event.target.closest("[data-open-doc]");
  if (!openBtn) return;

  const doc = medicalDocuments.find((d) => d.id === openBtn.dataset.openDoc);
  if (!doc) return;

  modalCategory.textContent = doc.categoryLabel;
  modalTitle.textContent = doc.title;
  modalBody.innerHTML = `
    <p><strong>Date:</strong> ${escapeHtml(doc.date)}</p>
    <p><strong>Source:</strong> ${escapeHtml(doc.source)}</p>
    <ul class="simple-list">
      ${doc.details.map((line) => `<li><span>${escapeHtml(line)}</span></li>`).join("")}
    </ul>
  `;
  documentModal.classList.remove("hidden");
});

function closeModal() {
  documentModal.classList.add("hidden");
}

closeModalBtn.addEventListener("click", closeModal);
modalDoneBtn.addEventListener("click", closeModal);
documentModal.addEventListener("click", (event) => {
  if (event.target === documentModal) {
    closeModal();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !documentModal.classList.contains("hidden")) {
    closeModal();
  }
});

// Doctor Summary buttons: Print and Copy Text
document.getElementById("printSummaryBtn").addEventListener("click", () => {
  if (window.AndroidPrint && typeof window.AndroidPrint.printPage === "function") {
    window.AndroidPrint.printPage();
  } else {
    window.print();
  }
});

document.getElementById("copySummaryBtn").addEventListener("click", async () => {
  const lines = doctorSummarySheet.innerText.trim();

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(lines);
      showFeedback("Copied the saved account summary.");
    } else {
      showFeedback("Summary ready! Use Print / Save PDF or select text on this page.");
    }
  } catch (err) {
    showFeedback("Summary ready! Use Print / Save PDF to export this page.");
  }
});

// --------------------------------------------------------------------------
// 6. INITIALIZE THE PAGE WHEN LOADED
// --------------------------------------------------------------------------
measureDateInput.value = new Date().toISOString().slice(0, 10);
if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
  fetch("http://localhost:3000/")
    .then((response) => response.json())
    .then((data) => console.log("Backend connected:", data.message))
    .catch((error) => console.error("Backend connection failed:", error));
}

  // Sign-in and account creation
const authPanel = document.getElementById("authPanel");
const appShell = document.querySelector(".app-shell");
const authForm = document.getElementById("authForm");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const authMessage = document.getElementById("authMessage");
const signUpBtn = document.getElementById("signUpBtn");

function updateAuthView(session) {
  const isSignedIn = Boolean(session);
  authPanel.classList.toggle("hidden", isSignedIn);
  appShell.classList.toggle("hidden", !isSignedIn);

  if (isSignedIn) {
    authPassword.value = "";
    authMessage.textContent = "";
  }
}
const databaseMedicationList = document.getElementById("databaseMedicationList");
const databaseMedicationSearch = document.getElementById("databaseMedicationSearch");
let databaseMedicationRows = [];
let medicationLoadVersion = 0;

function renderDatabaseMedications() {
  const query = databaseMedicationSearch.value.trim().toLowerCase();

  if (databaseMedicationRows.length === 0) {
    databaseMedicationList.innerHTML = "<p>No saved demo medications for this account yet. Add a fictional example above.</p>";
    return;
  }

  const filteredRows = databaseMedicationRows.filter((row) => {
    const searchableText = [
      row.medication_name,
      row.dosage,
      row.frequency,
      row.instructions
    ].join(" ").toLowerCase();
    return searchableText.includes(query);
  });

  if (filteredRows.length === 0) {
    databaseMedicationList.innerHTML = "<p>No saved demo medications match your search.</p>";
    return;
  }

  databaseMedicationList.innerHTML = filteredRows.map((row) => `
    <article class="med-item">
      <div>
        <div class="med-title">${escapeHtml(row.medication_name || "Medication")} <span class="pill">${escapeHtml(row.dosage || "—")}</span></div>
        <p class="med-details"><strong>Frequency:</strong> ${escapeHtml(row.frequency || "—")}</p>
        ${row.instructions ? `<p class="med-details"><strong>Instructions:</strong> ${escapeHtml(row.instructions)}</p>` : ""}
      </div>
      <div class="form-actions">
        <button class="btn btn-secondary" type="button" data-edit-db-med="${row.id}">Edit</button>
        <button class="btn btn-danger-outline" type="button" data-delete-db-med="${row.id}">Delete demo record</button>
      </div>
    </article>
  `).join("");
}

async function loadDatabaseMedications(userId) {
  if (!databaseMedicationList) return;
  const loadVersion = ++medicationLoadVersion;

  databaseMedicationList.innerHTML = "<p>Loading records…</p>";

  const { data: rows, error } = await supabaseClient
    .from("medications")
    .select("id, medication_name, dosage, frequency, instructions, created_at")
    .eq("user_id", userId)
    .order("id", { ascending: false });

  if (loadVersion !== medicationLoadVersion) return;

  if (error) {
    databaseMedicationList.innerHTML = `<p>Could not load records: ${escapeHtml(error.message)}</p>`;
    return;
  }

  databaseMedicationRows = rows || [];
  renderDatabaseMedications();
  if (typeof renderAccountDashboard === "function") renderAccountDashboard();
  if (typeof renderAccountTimeline === "function") renderAccountTimeline();
  if (typeof renderAccountSummary === "function") renderAccountSummary();
}

databaseMedicationSearch.addEventListener("input", renderDatabaseMedications);

const medicationEditModal = document.getElementById("medicationEditModal");
const medicationEditForm = document.getElementById("databaseMedicationEditForm");
const medicationEditName = document.getElementById("editMedName");
const medicationEditDosage = document.getElementById("editMedDosage");
const medicationEditFrequency = document.getElementById("editMedFrequency");
const medicationEditInstructions = document.getElementById("editMedInstructions");
const medicationEditMessage = document.getElementById("medicationEditMessage");
const medicationEditClose = document.getElementById("medicationEditClose");
const medicationEditCancel = document.getElementById("medicationEditCancel");
let editingMedicationId = null;
let editingMedicationUserId = null;

function closeMedicationEditModal() {
  medicationEditModal.classList.add("hidden");
  medicationEditForm.reset();
  medicationEditMessage.textContent = "";
  editingMedicationId = null;
  editingMedicationUserId = null;
}

databaseMedicationList.addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-edit-db-med]");
  const deleteButton = event.target.closest("[data-delete-db-med]");
  if (!editButton && !deleteButton) return;

  const { data: userData, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !userData.user) {
    showFeedback("Please sign in again before changing a saved demo record.");
    return;
  }

  if (deleteButton) {
    if (!confirm("Delete this fictional demo medication from your account?")) return;

    const recordId = Number(deleteButton.dataset.deleteDbMed);
    const { error: deleteError } = await supabaseClient
      .from("medications")
      .delete()
      .eq("id", recordId)
      .eq("user_id", userData.user.id);

    if (deleteError) {
      showFeedback(`Could not delete the demo record: ${deleteError.message}`);
      return;
    }

    showFeedback("Fictional demo medication deleted.");
    await loadDatabaseMedications(userData.user.id);
    return;
  }

  const recordId = Number(editButton.dataset.editDbMed);
  const { data: row, error: readError } = await supabaseClient
    .from("medications")
    .select("medication_name, dosage, frequency, instructions")
    .eq("id", recordId)
    .eq("user_id", userData.user.id)
    .single();

  if (readError) {
    showFeedback(`Could not open the record: ${readError.message}`);
    return;
  }

  editingMedicationId = recordId;
  editingMedicationUserId = userData.user.id;
  medicationEditName.value = row.medication_name || "";
  medicationEditDosage.value = row.dosage || "";
  medicationEditFrequency.value = row.frequency || "";
  medicationEditInstructions.value = row.instructions || "";
  medicationEditMessage.textContent = "";
  medicationEditModal.classList.remove("hidden");
  medicationEditName.focus();
});

medicationEditForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (editingMedicationId === null || editingMedicationUserId === null) return;

  const { data: userData, error: userError } = await supabaseClient.auth.getUser();
  if (userError || !userData.user || userData.user.id !== editingMedicationUserId) {
    medicationEditMessage.textContent = "Please sign in again before saving this record.";
    return;
  }

  const { error: updateError } = await supabaseClient
    .from("medications")
    .update({
      medication_name: medicationEditName.value.trim(),
      dosage: medicationEditDosage.value.trim(),
      frequency: medicationEditFrequency.value.trim(),
      instructions: medicationEditInstructions.value.trim(),
      updated_at: new Date().toISOString()
    })
    .eq("id", editingMedicationId)
    .eq("user_id", userData.user.id);

  if (updateError) {
    medicationEditMessage.textContent = `Could not save changes: ${updateError.message}`;
    return;
  }

  closeMedicationEditModal();
  showFeedback("Fictional demo medication updated.");
  await loadDatabaseMedications(userData.user.id);
});

medicationEditClose.addEventListener("click", closeMedicationEditModal);
medicationEditCancel.addEventListener("click", closeMedicationEditModal);
medicationEditModal.addEventListener("click", (event) => {
  if (event.target === medicationEditModal) closeMedicationEditModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !medicationEditModal.classList.contains("hidden")) {
    closeMedicationEditModal();
  }
});

































authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  authMessage.textContent = "Signing in…";

  let signInResult;
  try {
    signInResult = await supabaseClient.auth.signInWithPassword({
      email: authEmail.value.trim(),
      password: authPassword.value
    });
  } catch (error) {
    authMessage.textContent =
      "Could not reach the sign-in service. Check your connection and try again.";
    console.error("Sign-in request failed:", error.message);
    return;
  }

  const { data, error } = signInResult;
  if (error) {
    const message = String(error.message || "").toLowerCase();
    if (message.includes("email not confirmed")) {
      authMessage.textContent =
        "Please confirm your email using the latest confirmation link, then sign in.";
    } else if (message.includes("invalid login credentials")) {
      authMessage.textContent =
        "The email or password did not match. Check them and try again.";
    } else {
      authMessage.textContent = "Sign-in failed: " + error.message;
    }
    console.error("Supabase sign-in error:", error.message);
    return;
  }

  updateAuthView(data.session);

  const { data: rows, error: readError } = await supabaseClient
    .from("medications")
    .select("id")
    .eq("user_id", data.user.id);

  if (readError) {
    showFeedback("Medication read check failed: " + readError.message);
  } else {
    showFeedback("Database read check passed. This account can see " + rows.length + " of its medication rows.");
  }
  await loadDatabaseMedications(data.user.id);
});
const signUpFieldIds = [
  "signUpNameField",
  "signUpDobField",
  "signUpBloodTypeField",
  "signUpHeightField",
  "signUpWeightField",
  "signUpAllergiesField",
  "signUpConditionsField"
];

function showSignUpFields(show) {
  signUpFieldIds.forEach((id) => {
    document.getElementById(id).hidden = !show;
  });
     signUpBtn.hidden = show;
  authPassword.autocomplete = show
    ? "new-password"
    : "current-password";

  const submitButton = authForm.querySelector(
    'button[type="submit"]'
  );

  if (submitButton) {
    submitButton.textContent = show
      ? "Create account"
      : "Sign in";
  }
}


















signUpBtn.addEventListener("click", async () => {

  const isSignUpMode = document.getElementById("signUpNameField").hidden;

  if (isSignUpMode) {
    showSignUpFields(true);
    authMessage.textContent =
      "Enter your patient details, then click Create account again.";
    return;
  }

  authMessage.textContent = "Creating your account…";


  const { data, error } = await supabaseClient.auth.signUp({
    email: authEmail.value.trim(),
    password: authPassword.value,
    options: {
      data: {
        healthvault_profile: {
          full_name: document.getElementById("signUpFullName").value.trim(),
          date_of_birth: document.getElementById("signUpDob").value || null,
          blood_type: document.getElementById("signUpBloodType").value.trim(),
          allergies: document.getElementById("signUpAllergies").value.trim(),
          conditions: document.getElementById("signUpConditions").value.trim(),
          height_cm: document.getElementById("signUpHeight").value.trim(),
          weight_kg: document.getElementById("signUpWeight").value.trim()
        }
      }
    }
  });

  if (error) {
    authMessage.textContent =
      `Account creation failed: ${error.message}`;
    console.error("Supabase sign-up error:", error);
    return;
  }

  if (!data.user) {
    authMessage.textContent =
      "No user account was returned. Please try again.";
    console.error("Supabase returned no user.");
    return;
  }

  if (data.user.identities?.length === 0) {
    authMessage.textContent =
      "Sign-up could not be completed with these details. " +
      "If you already registered, try signing in or resetting your password.";
    console.warn("Sign-up returned no identities.");
    return;
  }

  if (data.session) {
    authMessage.textContent =
      "Account created and signed in successfully.";
  } else {
    authMessage.textContent =
      "Supabase accepted the sign-up request. " +
      "Check your email for confirmation, then sign in.";
  }

  console.log("Sign-up result:", {
    hasUser: Boolean(data.user),
    hasSession: Boolean(data.session),
    identityCount: data.user.identities?.length
  });
});



supabaseClient.auth.onAuthStateChange((_event, session) => {
  updateAuthView(session);
});
supabaseClient.auth.getSession().then(({ data, error }) => {
  if (error) {
    authMessage.textContent = "Could not check your sign-in. Please refresh and try again.";
    updateAuthView(null);
    return;
  }

  updateAuthView(data.session);
  if (data.session?.user) {
    loadDatabaseMedications(data.session.user.id);
  }
});
const signOutBtn = document.getElementById("signOutBtn");

signOutBtn.addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    authMessage.textContent = "Sign-out failed. Please try again.";
  } else {
    authMessage.textContent = "";
  }
});
const resendConfirmationBtn = document.getElementById("resendConfirmationBtn");

resendConfirmationBtn.addEventListener("click", async () => {
  authMessage.textContent = "Requesting a new confirmation email…";

  const { error } = await supabaseClient.auth.resend({
    type: "signup",
    email: authEmail.value.trim()
  });

  if (error) {
    authMessage.textContent = `Could not resend: ${error.message}`;
  } else {
    authMessage.textContent =
      "Request sent. Check your email and open the newest message on this laptop.";
  }
});

// --------------------------------------------------------------------------
// 7. SIGNED-IN ACCOUNT FEATURES (Fictional prototype records stored in Supabase)
// --------------------------------------------------------------------------

const accountProfileForm = document.getElementById("accountProfileForm");
const accountProfileMessage = document.getElementById("accountProfileMessage");
const accountMeasurementsList = document.getElementById("accountMeasurementsList");
const accountMeasurementForm = document.getElementById("accountMeasurementForm");
const accountMeasurementMessage = document.getElementById("accountMeasurementMessage");
const accountMeasurementSearch = document.getElementById("accountMeasurementSearch");
const accountMeasureSubmit = document.getElementById("accountMeasureSubmit");
const accountMeasureCancelEdit = document.getElementById("accountMeasureCancelEdit");
const accountDocumentForm = document.getElementById("accountDocumentForm");
const accountDocumentMessage = document.getElementById("accountDocumentMessage");
const accountDocumentCancelEdit = document.getElementById("accountDocumentCancelEdit");
const accountDocumentsList = document.getElementById("accountDocumentsList");
const accountDocumentSearch = document.getElementById("accountDocumentSearch");
const accountTimelineList = document.getElementById("accountTimelineList");
const accountSummarySheet = document.getElementById("accountSummarySheet");
const careRecordsForm = document.getElementById("careRecordsForm");
const conditionFilterList = document.getElementById("conditionFilterList");
const conditionDoctorsList = document.getElementById("conditionDoctorsList");
const conditionMedicationList = document.getElementById("conditionMedicationList");
const careRecordsMessage = document.getElementById("careRecordsMessage");

let accountProfile = null;
const signUpProfileImportPromises = new Map();
let accountMeasurements = [];
let accountDocuments = [];
let careRecords = [];
let selectedCareCondition = "All conditions";
let editingAccountMeasurementId = null;
let editingAccountDocumentId = null;
let priorDocumentStoragePath = null;
let accountLoadVersion = 0;
let scannedReportFile = null;

function renderConditionOrganizer() {
  const commonConditions = ["Diabetes", "Hypertension", "Asthma", "Allergies"];
  const conditionNames = [...new Set([
    ...commonConditions,
    ...careRecords.map((record) => record.condition_name.trim()).filter(Boolean)
  ])].sort((a, b) => a.localeCompare(b));
  const filters = ["All conditions", ...conditionNames];
  if (!filters.some((condition) => condition.toLowerCase() === selectedCareCondition.toLowerCase())) {
    selectedCareCondition = "All conditions";
  }

  conditionFilterList.innerHTML = filters.map((condition) => `
    <button class="condition-filter-btn${condition.toLowerCase() === selectedCareCondition.toLowerCase() ? " active" : ""}"
      type="button" data-condition-filter="${escapeHtml(condition)}">${escapeHtml(condition)}</button>
  `).join("");

  const visibleRecords = careRecords
    .filter((record) => selectedCareCondition === "All conditions" || record.condition_name.toLowerCase() === selectedCareCondition.toLowerCase())
    .sort((a, b) => (b.record_date || "").localeCompare(a.record_date || ""));
  const uniqueDoctors = [...new Map(visibleRecords.map((record) => {
    const key = `${record.doctor_name.trim().toLowerCase()}|${(record.clinic_name || "").trim().toLowerCase()}`;
    return [key, record];
  })).values()];

  conditionDoctorsList.innerHTML = uniqueDoctors.length
    ? uniqueDoctors.map((record) => `
        <article class="care-record-card"><strong>${escapeHtml(record.doctor_name)}</strong>
          <p class="med-details">${escapeHtml(record.clinic_name || "Clinic not listed")}</p>
          <p class="med-details">Linked to ${escapeHtml(record.condition_name)}</p></article>
      `).join("")
    : "<p>No doctor entries for this condition yet.</p>";

  conditionMedicationList.innerHTML = visibleRecords.length
    ? visibleRecords.map((record) => `
        <article class="care-record-card">
          <strong>${escapeHtml(record.medication_name)}</strong>
          <p class="med-details">${escapeHtml(record.dosage || "Dosage not listed")}${record.frequency ? ` · ${escapeHtml(record.frequency)}` : ""}</p>
          <p class="med-details">Recorded by ${escapeHtml(record.doctor_name)} · ${escapeHtml(record.record_date || "Date not set")}</p>
          ${record.notes ? `<p class="med-details">${escapeHtml(record.notes)}</p>` : ""}
          <button class="btn btn-danger-outline" type="button" data-delete-care-record="${escapeHtml(record.id)}">Delete demo entry</button>
        </article>
      `).join("")
    : "<p>No medication entries for this condition yet.</p>";
}

conditionFilterList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-condition-filter]");
  if (!button) return;
  selectedCareCondition = button.dataset.conditionFilter;
  renderConditionOrganizer();
});

conditionMedicationList.addEventListener("click", async (event) => {
  const deleteButton = event.target.closest("[data-delete-care-record]");
  if (!deleteButton) return;
  if (!confirm("Delete this linked fictional care entry?")) return;
  const userId = await signedInUserId();
  if (!userId) return;
  const { error } = await supabaseClient.from("care_records").delete()
    .eq("id", deleteButton.dataset.deleteCareRecord).eq("user_id", userId);
  if (error) {
    careRecordsMessage.textContent = `Could not delete the entry: ${error.message}`;
    return;
  }
  careRecordsMessage.textContent = "Linked demo care entry deleted.";
  await loadAllAccountData(userId);
});

careRecordsForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const userId = await signedInUserId();
  if (!userId) return;
  const record = {
    user_id: userId,
    condition_name: document.getElementById("careConditionName").value.trim(),
    doctor_name: document.getElementById("careDoctorName").value.trim(),
    clinic_name: document.getElementById("careClinicName").value.trim(),
    medication_name: document.getElementById("careMedicationName").value.trim(),
    dosage: document.getElementById("careMedicationDosage").value.trim(),
    frequency: document.getElementById("careMedicationFrequency").value.trim(),
    record_date: document.getElementById("careRecordDate").value,
    notes: document.getElementById("careRecordNotes").value.trim(),
    updated_at: new Date().toISOString()
  };
  const submitButton = document.getElementById("careRecordSubmit");
  submitButton.disabled = true;
  careRecordsMessage.textContent = "Saving linked demo record…";
  const { error } = await supabaseClient.from("care_records").insert(record);
  submitButton.disabled = false;
  if (error) {
    careRecordsMessage.textContent = error.code === "42P01" || error.code === "PGRST205"
      ? "Run healthvault_conditions.sql in Supabase SQL Editor to enable this section, then reload the app."
      : `Could not save the linked record: ${error.message}`;
    return;
  }
  selectedCareCondition = record.condition_name;
  careRecordsForm.reset();
  careRecordsMessage.textContent = "Linked fictional care record saved.";
  await loadAllAccountData(userId);
});

const reportScanFile = document.getElementById("reportScanFile");
const scanReportBtn = document.getElementById("scanReportBtn");
const reportScanStatus = document.getElementById("reportScanStatus");
const reportReviewForm = document.getElementById("reportReviewForm");

function reportDateFromText(text) {
  const iso = text.match(/\b(20\d{2})[-/](0?[1-9]|1[0-2])[-/]([0-2]?\d|3[01])\b/);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  const us = text.match(/\b(0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])[-/](20\d{2})\b/);
  return us ? `${us[3]}-${us[1].padStart(2, "0")}-${us[2].padStart(2, "0")}` : "";
}

function parseReportText(text) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const bpMatch = text.match(/(?:blood\s*pressure|\bBP\b)\s*[:=\-]?\s*(\d{2,3}\s*\/\s*\d{2,3})\b/i);
  let glucoseMatch = null;
  for (const line of lines) {
    if (!/(blood\s*(?:glucose|sugar)|glucose|\b(?:FBS|RBS)\b|\bsugar\b)/i.test(line)) continue;
    glucoseMatch = line.match(/(\d{1,3}(?:\.\d{1,2})?)\s*(mg\s*\/\s*dL|mmol\s*\/\s*L)?/i);
    if (glucoseMatch) break;
  }
  const diagnosisMatch = text.match(/(?:diagnosis|impression)\s*[:\-]\s*([^\r\n]+)/i);
  const diagnosis = diagnosisMatch ? diagnosisMatch[1].trim().slice(0, 1000) : "";
  const unit = glucoseMatch?.[2] ? (/mmol/i.test(glucoseMatch[2]) ? "mmol/L" : "mg/dL") : "mg/dL";
  return {
    bp: bpMatch ? bpMatch[1].replace(/\s/g, "") : "",
    glucose: glucoseMatch?.[1] || "",
    glucoseUnit: unit,
    diagnosis,
    date: reportDateFromText(text)
  };
}

reportScanFile.addEventListener("change", () => {
  reportReviewForm.classList.add("hidden");
  scannedReportFile = null;
  reportScanStatus.textContent = "";
});

scanReportBtn.addEventListener("click", async () => {
  const file = reportScanFile.files[0];
  if (!file) {
    reportScanStatus.textContent = "Choose a JPEG or PNG report photo first.";
    return;
  }
  if (!["image/jpeg", "image/png"].includes(file.type) || file.size > 10 * 1024 * 1024) {
    reportScanStatus.textContent = "Choose a JPEG or PNG image smaller than 10 MB. PDFs can still be saved with the document form below.";
    return;
  }
  if (!window.Tesseract?.createWorker) {
    reportScanStatus.textContent = "The text-recognition tool did not load. Check your internet connection and reload the page.";
    return;
  }

  scanReportBtn.disabled = true;
  reportReviewForm.classList.add("hidden");
  reportScanStatus.textContent = "Reading the image on this device…";
  let worker;
  try {
    worker = await Tesseract.createWorker("eng", 1, {
      logger: (message) => {
        if (message.status === "recognizing text") {
          reportScanStatus.textContent = `Reading report text… ${Math.round((message.progress || 0) * 100)}%`;
        }
      }
    });
    const { data } = await worker.recognize(file);
    const found = parseReportText(data.text || "");
    scannedReportFile = file;
    document.getElementById("reviewSaveBp").checked = false;
    document.getElementById("reviewSaveGlucose").checked = false;
    document.getElementById("reviewConfirm").checked = false;
    document.getElementById("reviewBpValue").value = found.bp;
    document.getElementById("reviewGlucoseValue").value = found.glucose;
    document.getElementById("reviewGlucoseUnit").value = found.glucoseUnit;
    document.getElementById("reviewDiagnosis").value = found.diagnosis;
    document.getElementById("reviewReportDate").value = found.date;
    document.getElementById("reviewReportTitle").value = file.name.replace(/\.[^.]+$/, "") || "Scanned sample report";
    reportReviewForm.classList.remove("hidden");
    reportScanStatus.textContent = found.bp || found.glucose || found.diagnosis
      ? "Suggestions ready. Check each one against the report before saving."
      : "No supported values were clearly recognized. You can enter reviewed details manually or discard the scan.";
  } catch (error) {
    reportScanStatus.textContent = `Could not read this image: ${error.message || "please try a clearer photo"}`;
  } finally {
    if (worker) await worker.terminate();
    scanReportBtn.disabled = false;
  }
});

document.getElementById("cancelReportScanBtn").addEventListener("click", () => {
  scannedReportFile = null;
  reportScanFile.value = "";
  reportReviewForm.reset();
  reportReviewForm.classList.add("hidden");
  reportScanStatus.textContent = "Scan discarded. Nothing was saved.";
});

reportReviewForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const userId = await signedInUserId();
  if (!userId) return;
  if (!scannedReportFile) {
    reportScanStatus.textContent = "Choose and scan the report photo again.";
    return;
  }

  const saveBp = document.getElementById("reviewSaveBp").checked;
  const saveGlucose = document.getElementById("reviewSaveGlucose").checked;
  const bp = document.getElementById("reviewBpValue").value.trim();
  const glucose = document.getElementById("reviewGlucoseValue").value.trim();
  if (saveBp && !/^\d{2,3}\/\d{2,3}$/.test(bp)) {
    reportScanStatus.textContent = "Check the blood pressure format (for example, 120/80) or untick it.";
    return;
  }
  if (saveGlucose && !/^\d{1,3}(?:\.\d{1,2})?$/.test(glucose)) {
    reportScanStatus.textContent = "Enter a valid glucose number or untick it.";
    return;
  }

  const saveButton = document.getElementById("saveScannedReportBtn");
  saveButton.disabled = true;
  reportScanStatus.textContent = "Saving the reviewed demo report…";
  let storagePath = null;
  let documentId = null;
  try {
    const safeName = scannedReportFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    storagePath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
    const { error: uploadError } = await supabaseClient.storage.from("healthvault-documents")
      .upload(storagePath, scannedReportFile, { contentType: scannedReportFile.type, upsert: false });
    if (uploadError) throw uploadError;

    const diagnosis = document.getElementById("reviewDiagnosis").value.trim();
    const details = [
      "On-device OCR suggestions; checked by the user.",
      diagnosis ? `Diagnosis text explicitly stated in report: ${diagnosis}` : "No diagnosis text was saved."
    ].join(" ");
    const { data: savedDocument, error: documentError } = await supabaseClient.from("medical_documents")
      .insert({
        user_id: userId,
        title: document.getElementById("reviewReportTitle").value.trim() || "Scanned sample report",
        category: "lab",
        document_date: document.getElementById("reviewReportDate").value || null,
        source: "On-device OCR; reviewed by user",
        summary: details,
        storage_path: storagePath,
        mime_type: scannedReportFile.type,
        updated_at: new Date().toISOString()
      }).select("id").single();
    if (documentError) throw documentError;
    documentId = savedDocument.id;

    const measuredOn = document.getElementById("reviewReportDate").value || new Date().toISOString().slice(0, 10);
    const measurements = [];
    if (saveBp) measurements.push({
      user_id: userId, measurement_type: "Blood Pressure", value: bp, unit: "mmHg", measured_on: measuredOn,
      note: "Read from sample report by on-device OCR; reviewed by user.", updated_at: new Date().toISOString()
    });
    if (saveGlucose) measurements.push({
      user_id: userId, measurement_type: "Blood Glucose", value: glucose,
      unit: document.getElementById("reviewGlucoseUnit").value, measured_on: measuredOn,
      note: "Read from sample report by on-device OCR; reviewed by user.", updated_at: new Date().toISOString()
    });
    if (measurements.length) {
      const { error: measurementError } = await supabaseClient.from("measurements").insert(measurements);
      if (measurementError) throw measurementError;
    }

    reportReviewForm.reset();
    reportReviewForm.classList.add("hidden");
    reportScanFile.value = "";
    scannedReportFile = null;
    reportScanStatus.textContent = "Reviewed sample report and selected readings saved to this account.";
    await loadAllAccountData(userId);
  } catch (error) {
    if (documentId !== null) await supabaseClient.from("medical_documents").delete().eq("id", documentId).eq("user_id", userId);
    if (storagePath) await supabaseClient.storage.from("healthvault-documents").remove([storagePath]);
    reportScanStatus.textContent = `Could not save the report: ${error.message || "please try again"}`;
  } finally {
    saveButton.disabled = false;
  }
});

function signedInUserId() {
  return supabaseClient.auth.getUser().then(({ data, error }) => {
    if (error || !data.user) {
      showFeedback("Please sign in again to use your saved account records.");
      return null;
    }
    return data.user.id;
  });
}

function renderPatientIdentity() {
  const fullName = accountProfile?.full_name?.trim() || "Patient";
  const initials = fullName.split(/\s+/).filter(Boolean).slice(0, 2)
    .map((part) => part[0]).join("").toUpperCase() || "P";
  const latestMeasurement = (type) => accountMeasurements.find(
    (row) => String(row.measurement_type || "").toLowerCase() === type.toLowerCase()
  );
  const formatMeasurement = (row) => row
    ? String(row.value) + (row.unit ? " " + row.unit : "")
    : "Not provided";
  const values = {
    dashboardPatientName: fullName,
    profilePatientName: fullName,
    dashboardPatientAvatar: initials,
    profilePatientAvatar: initials,
    profilePatientDob: accountProfile?.date_of_birth || "Not provided",
    profilePatientBloodType: "Blood group: " + (accountProfile?.blood_type || "Not provided"),
    profilePatientHeight: "Height: " + formatMeasurement(latestMeasurement("Height")),
    profilePatientWeight: "Weight: " + formatMeasurement(latestMeasurement("Weight")),
    profileDetailBloodType: accountProfile?.blood_type || "Not provided",
    profileDetailAllergies: accountProfile?.allergies || "Not provided",
    profileDetailClinic: accountProfile?.clinic || "Not provided",
    profileDetailHeight: formatMeasurement(latestMeasurement("Height")),
    profileDetailWeight: formatMeasurement(latestMeasurement("Weight"))
  };
  Object.entries(values).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  });
}

function renderAccountProfile() {
  const name = accountProfile?.full_name || "No profile saved yet";
  document.getElementById("accountProfileName").value = accountProfile?.full_name || "";
  document.getElementById("accountProfileDob").value = accountProfile?.date_of_birth || "";
  document.getElementById("accountProfileBloodType").value = accountProfile?.blood_type || "";
  document.getElementById("accountProfileClinic").value = accountProfile?.clinic || "";
  document.getElementById("accountProfileAllergies").value = accountProfile?.allergies || "";

  document.getElementById("accountProfileSummary").innerHTML = `
    <div class="info-row"><dt>Display name</dt><dd>${escapeHtml(name)}</dd></div>
    <div class="info-row"><dt>Date of birth</dt><dd>${escapeHtml(accountProfile?.date_of_birth || "—")}</dd></div>
    <div class="info-row"><dt>Blood type</dt><dd>${escapeHtml(accountProfile?.blood_type || "—")}</dd></div>
    <div class="info-row"><dt>Clinic</dt><dd>${escapeHtml(accountProfile?.clinic || "—")}</dd></div>
    <div class="info-row"><dt>Allergies</dt><dd>${escapeHtml(accountProfile?.allergies || "—")}</dd></div>
  `;
  document.getElementById("dashboardProfileSummary").textContent = accountProfile
    ? `${accountProfile.full_name}${accountProfile.clinic ? ` • ${accountProfile.clinic}` : ""}`
    : "No saved profile yet";
  renderPatientIdentity();
}

function renderAccountMeasurements() {
  const query = accountMeasurementSearch.value.trim().toLowerCase();
  const rows = accountMeasurements.filter((row) =>
    [row.measurement_type, row.value, row.unit, row.measured_on, row.note]
      .join(" ").toLowerCase().includes(query)
  );

  if (accountMeasurements.length === 0) {
    accountMeasurementsList.innerHTML = "<article class=\"card\"><p>No saved demo measurements yet.</p></article>";
    return;
  }
  if (rows.length === 0) {
    accountMeasurementsList.innerHTML = "<article class=\"card\"><p>No saved measurements match your search.</p></article>";
    return;
  }

  accountMeasurementsList.innerHTML = rows.map((row) => `
    <article class="stat-card">
      <span class="stat-label">${escapeHtml(row.measurement_type)}</span>
      <strong class="stat-value">${escapeHtml(row.value)} ${escapeHtml(row.unit || "")}</strong>
      <p class="stat-hint">Date: ${escapeHtml(row.measured_on)}</p>
      ${row.note ? `<p class="stat-hint">${escapeHtml(row.note)}</p>` : ""}
      <div class="form-actions">
        <button class="btn btn-secondary" type="button" data-edit-account-measure="${row.id}">Edit</button>
        <button class="btn btn-danger-outline" type="button" data-delete-account-measure="${row.id}">Delete</button>
      </div>
    </article>
  `).join("");
}

function renderAccountDocuments() {
  const query = accountDocumentSearch.value.trim().toLowerCase();
  const rows = accountDocuments.filter((row) =>
    [row.title, row.category, row.source, row.summary, row.document_date]
      .join(" ").toLowerCase().includes(query)
  );

  if (accountDocuments.length === 0) {
    accountDocumentsList.innerHTML = "<article class=\"card\"><p>No saved demo documents yet.</p></article>";
    return;
  }
  if (rows.length === 0) {
    accountDocumentsList.innerHTML = "<article class=\"card\"><p>No saved documents match your search.</p></article>";
    return;
  }

  accountDocumentsList.innerHTML = rows.map((row) => `
    <article class="doc-card">
      <span class="pill">${escapeHtml(row.category)}</span>
      <h3>${escapeHtml(row.title)}</h3>
      <p class="doc-meta">${escapeHtml(row.document_date || "No date")}${row.source ? ` • ${escapeHtml(row.source)}` : ""}</p>
      ${row.summary ? `<p>${escapeHtml(row.summary)}</p>` : ""}
      <div class="form-actions">
        ${row.storage_path ? `<button class="btn btn-secondary" type="button" data-open-account-doc="${row.id}">Open file</button>` : "<span class=\"form-hint\">Details only; no file attached.</span>"}
        <button class="btn btn-secondary" type="button" data-edit-account-doc="${row.id}">Edit</button>
        <button class="btn btn-danger-outline" type="button" data-delete-account-doc="${row.id}">Delete</button>
      </div>
    </article>
  `).join("");
}

function renderAccountDashboard() {
  const medicationCount = databaseMedicationRows.length;
  const measurementCount = accountMeasurements.length;
  const documentCount = accountDocuments.length;
  document.getElementById("dashAccountRecordCount").textContent = medicationCount + measurementCount + documentCount;
  document.getElementById("dashAccountRecordBreakdown").textContent =
    `${medicationCount} medications, ${measurementCount} measurements, ${documentCount} documents`;
}

function renderAccountTimeline() {
  const events = [
    ...databaseMedicationRows.map((row) => ({
      date: row.created_at?.slice(0, 10) || "",
      category: "Medication",
      title: `Saved demo medication: ${row.medication_name}`,
      description: `${row.dosage || ""}${row.frequency ? ` • ${row.frequency}` : ""}`
    })),
    ...accountMeasurements.map((row) => ({
      date: row.measured_on || row.created_at?.slice(0, 10) || "",
      category: "Measurement",
      title: `${row.measurement_type}: ${row.value} ${row.unit || ""}`,
      description: row.note || "Saved fictional demo measurement."
    })),
    ...accountDocuments.map((row) => ({
      date: row.document_date || row.created_at?.slice(0, 10) || "",
      category: "Document",
      title: `Saved demo document: ${row.title}`,
      description: row.summary || row.source || "Saved to this demo account."
    }))
  ].sort((a, b) => b.date.localeCompare(a.date));

  accountTimelineList.innerHTML = events.length
    ? events.map((event) => `
        <li class="timeline-item">
          <div class="timeline-date">${escapeHtml(event.date || "Date not set")} • ${escapeHtml(event.category)}</div>
          <h3 class="timeline-title">${escapeHtml(event.title)}</h3>
          <p class="timeline-desc">${escapeHtml(event.description)}</p>
        </li>
      `).join("")
    : "<li class=\"timeline-item\"><p>No saved account activity yet.</p></li>";
}

function renderAccountSummary() {
  const profileText = accountProfile
    ? `${escapeHtml(accountProfile.full_name)}${accountProfile.date_of_birth ? ` • DOB ${escapeHtml(accountProfile.date_of_birth)}` : ""}${accountProfile.blood_type ? ` • Blood type ${escapeHtml(accountProfile.blood_type)}` : ""}`
    : "No demo profile saved.";
  const medications = databaseMedicationRows.length
    ? databaseMedicationRows.map((row) => `<li>${escapeHtml(row.medication_name)} — ${escapeHtml(row.dosage || "")} — ${escapeHtml(row.frequency || "")}</li>`).join("")
    : "<li>No saved demo medications.</li>";
  const measurements = accountMeasurements.length
    ? accountMeasurements.slice(0, 5).map((row) => `<li>${escapeHtml(row.measured_on)}: ${escapeHtml(row.measurement_type)} = ${escapeHtml(row.value)} ${escapeHtml(row.unit || "")}</li>`).join("")
    : "<li>No saved demo measurements.</li>";
  const documents = accountDocuments.length
    ? accountDocuments.map((row) => `<li>${escapeHtml(row.document_date || "Undated")}: ${escapeHtml(row.title)} (${escapeHtml(row.category)})</li>`).join("")
    : "<li>No saved demo documents.</li>";

  accountSummarySheet.innerHTML = `
    <p class="form-hint">Fictional demo account information. Not a clinical record.</p>
    <h3>Profile</h3><p>${profileText}</p>
    <h3>Saved medications</h3><ul class="simple-list">${medications}</ul>
    <h3>Saved measurements</h3><ul class="simple-list">${measurements}</ul>
    <h3>Saved documents</h3><ul class="simple-list">${documents}</ul>
  `;
}

async function importSignUpDetailsIfMissing(user, currentProfile) {
  const savedDetails = user?.user_metadata?.healthvault_profile;
  if (!savedDetails?.full_name || user.user_metadata?.healthvault_profile_imported === true) {
    return { profile: currentProfile, measurements: [], error: null };
  }

  const pendingImport = signUpProfileImportPromises.get(user.id);
  if (pendingImport) return pendingImport;

  const importPromise = (async () => {
    const profileRecord = {
      user_id: user.id,
      full_name: savedDetails.full_name,
      date_of_birth: savedDetails.date_of_birth || null,
      blood_type: savedDetails.blood_type || "",
      allergies: savedDetails.allergies || "",
      clinic: currentProfile?.clinic || ""
    };
    const { data: profile, error: profileError } = await supabaseClient
      .from("profiles")
      .upsert(profileRecord, { onConflict: "user_id" })
      .select("user_id, full_name, date_of_birth, blood_type, allergies, clinic")
      .single();
    if (profileError) return { profile: currentProfile, measurements: [], error: profileError };

    const { data: savedMeasures, error: measureReadError } = await supabaseClient
      .from("measurements")
      .select("id, measurement_type, value, unit, measured_on, note, created_at")
      .eq("user_id", user.id)
      .in("measurement_type", ["Height", "Weight"]);
    if (measureReadError) return { profile, measurements: [], error: measureReadError };

    const setupTypes = new Set((savedMeasures || [])
      .filter((row) => row.note === "Added during account setup")
      .map((row) => String(row.measurement_type || "").toLowerCase()));
    const measuredOn = new Date().toISOString().slice(0, 10);
    const initialMeasures = [];
    if (savedDetails.height_cm && !setupTypes.has("height")) initialMeasures.push({
      user_id: user.id, measurement_type: "Height", value: String(savedDetails.height_cm),
      unit: "cm", measured_on: measuredOn, note: "Added during account setup"
    });
    if (savedDetails.weight_kg && !setupTypes.has("weight")) initialMeasures.push({
      user_id: user.id, measurement_type: "Weight", value: String(savedDetails.weight_kg),
      unit: "kg", measured_on: measuredOn, note: "Added during account setup"
    });

    let importedMeasures = savedMeasures || [];
    if (initialMeasures.length) {
      const { data, error } = await supabaseClient.from("measurements")
        .insert(initialMeasures)
        .select("id, measurement_type, value, unit, measured_on, note, created_at");
      if (error) return { profile, measurements: importedMeasures, error };
      importedMeasures = [...importedMeasures, ...(data || [])];
    }

    const { error: markerError } = await supabaseClient.auth.updateUser({
      data: { healthvault_profile_imported: true }
    });
    if (markerError) return { profile, measurements: importedMeasures, error: markerError };
    return { profile, measurements: importedMeasures, error: null };
  })();

  signUpProfileImportPromises.set(user.id, importPromise);
  try {
    return await importPromise;
  } finally {
    signUpProfileImportPromises.delete(user.id);
  }
}async function loadAllAccountData(userId) {
  const loadVersion = ++accountLoadVersion;
  accountProfile = null;
  accountMeasurements = [];
  accountDocuments = [];

  const [profileResult, measurementsResult, documentsResult, careRecordsResult] = await Promise.all([
    supabaseClient.from("profiles").select("user_id, full_name, date_of_birth, blood_type, allergies, clinic").eq("user_id", userId).maybeSingle(),
    supabaseClient.from("measurements").select("id, measurement_type, value, unit, measured_on, note, created_at").eq("user_id", userId).order("measured_on", { ascending: false }),
    supabaseClient.from("medical_documents").select("id, title, category, document_date, source, summary, storage_path, mime_type, created_at").eq("user_id", userId).order("document_date", { ascending: false }),
    supabaseClient.from("care_records").select("id, condition_name, doctor_name, clinic_name, medication_name, dosage, frequency, record_date, notes").eq("user_id", userId).order("record_date", { ascending: false })
  ]);

  const { data: currentUserData, error: currentUserError } = await supabaseClient.auth.getUser();
  if (loadVersion !== accountLoadVersion || currentUserError || currentUserData.user?.id !== userId) return;

  if (profileResult.error || measurementsResult.error || documentsResult.error) {
    accountProfileForm.reset();
    accountProfileMessage.textContent = "Run healthvault_setup.sql in Supabase to enable profile, measurements, and documents.";
    accountMeasurementsList.innerHTML = "<article class=\"card\"><p>Complete the Supabase setup to load saved measurements.</p></article>";
    accountDocumentsList.innerHTML = "<article class=\"card\"><p>Complete the Supabase setup to load saved documents.</p></article>";
    await loadDatabaseMedications(userId);
    renderAccountDashboard();
    renderAccountTimeline();
    renderAccountSummary();
    showFeedback("The saved profile, measurements, and documents need the HealthVault SQL setup script in Supabase.");
    return;
  }

  const signupImport = await importSignUpDetailsIfMissing(
    currentUserData.user,
    profileResult.data
  );
  if (signupImport.error) {
    accountProfileMessage.textContent =
      "Sign-up details could not be saved to the profile tables. Please review and save them in your account profile.";
  }
  accountProfile = signupImport.profile || profileResult.data || null;
  const measurementsById = new Map(
    [...(measurementsResult.data || []), ...(signupImport.measurements || [])]
      .map((row) => [row.id, row])
  );
  accountMeasurements = [...measurementsById.values()].sort((a, b) =>
    String(b.measured_on || "").localeCompare(String(a.measured_on || ""))
  );
  accountDocuments = documentsResult.data || [];
  careRecords = careRecordsResult.error ? [] : (careRecordsResult.data || []);
  careRecordsMessage.textContent = careRecordsResult.error
    ? "Run healthvault_conditions.sql in Supabase SQL Editor to load condition-linked doctor and medication entries."
    : "Entries shown here are linked demo records, grouped by the condition you select.";
  renderAccountProfile();
  renderAccountMeasurements();
  renderAccountDocuments();
  renderConditionOrganizer();
  await loadDatabaseMedications(userId);
   renderAccountDashboard();
  renderAccountTimeline();
  renderAccountSummary();
  renderDoctorSummary();
}

function clearAccountData() {
  accountLoadVersion += 1;
  medicationLoadVersion += 1;
  accountProfile = null;
  accountMeasurements = [];
  accountDocuments = [];
  careRecords = [];
  databaseMedicationRows = [];
  accountProfileForm.reset();
  accountMeasurementForm.reset();
  accountDocumentForm.reset();
  careRecordsForm.reset();
  accountMeasurementSearch.value = "";
  accountDocumentSearch.value = "";
  document.getElementById("databaseMedicationSearch").value = "";
  accountProfileMessage.textContent = "";
  accountMeasurementMessage.textContent = "";
  accountDocumentMessage.textContent = "";
  careRecordsMessage.textContent = "Sign in to view your linked demo care records.";
  accountMeasurementsList.innerHTML = "";
  accountDocumentsList.innerHTML = "";
  databaseMedicationList.innerHTML = "";
  accountTimelineList.innerHTML = "";
  accountSummarySheet.innerHTML = "";
  renderConditionOrganizer();
  document.getElementById("dashAccountRecordCount").textContent = "0";
  document.getElementById("dashAccountRecordBreakdown").textContent = "0 medications, 0 measurements, 0 documents";
  document.getElementById("dashboardProfileSummary").textContent = "Sign in to load your saved demo profile.";
  resetMeasurementEdit();
  resetDocumentEdit();
}

accountProfileForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const userId = await signedInUserId();
  if (!userId) return;

  const profile = {
    user_id: userId,
    full_name: document.getElementById("accountProfileName").value.trim(),
    date_of_birth: document.getElementById("accountProfileDob").value || null,
    blood_type: document.getElementById("accountProfileBloodType").value.trim(),
    clinic: document.getElementById("accountProfileClinic").value.trim(),
    allergies: document.getElementById("accountProfileAllergies").value.trim(),
    updated_at: new Date().toISOString()
  };
  const { error } = await supabaseClient.from("profiles").upsert(profile, { onConflict: "user_id" });
  if (error) {
    accountProfileMessage.textContent = `Could not save the profile: ${error.message}`;
    return;
  }

  accountProfile = profile;
  accountProfileMessage.textContent = "Fictional demo profile saved to this account.";
  renderAccountProfile();
  renderAccountSummary();
  renderDoctorSummary();
});

function resetMeasurementEdit() {
  editingAccountMeasurementId = null;
  accountMeasurementForm.reset();
  accountMeasureSubmit.textContent = "Save Demo Measurement";
  accountMeasureCancelEdit.classList.add("hidden");
}

accountMeasureCancelEdit.addEventListener("click", resetMeasurementEdit);
accountMeasurementSearch.addEventListener("input", renderAccountMeasurements);
accountMeasurementForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const userId = await signedInUserId();
  if (!userId) return;

  const typeAndUnit = document.getElementById("accountMeasureType").value.split("|");
  const record = {
    user_id: userId,
    measurement_type: typeAndUnit[0],
    unit: typeAndUnit[1] || "",
    value: document.getElementById("accountMeasureValue").value.trim(),
    measured_on: document.getElementById("accountMeasureDate").value,
    note: document.getElementById("accountMeasureNote").value.trim(),
    updated_at: new Date().toISOString()
  };

  const result = editingAccountMeasurementId === null
    ? await supabaseClient.from("measurements").insert(record)
    : await supabaseClient.from("measurements").update(record).eq("id", editingAccountMeasurementId).eq("user_id", userId);

  if (result.error) {
    accountMeasurementMessage.textContent = `Could not save the measurement: ${result.error.message}`;
    return;
  }

  resetMeasurementEdit();
  accountMeasurementMessage.textContent = "Fictional demo measurement saved.";
  await loadAllAccountData(userId);
});

accountMeasurementsList.addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-edit-account-measure]");
  const deleteButton = event.target.closest("[data-delete-account-measure]");
  if (!editButton && !deleteButton) return;

  const userId = await signedInUserId();
  if (!userId) return;

  if (deleteButton) {
    if (!confirm("Delete this fictional demo measurement?")) return;
    const { error } = await supabaseClient.from("measurements").delete()
      .eq("id", Number(deleteButton.dataset.deleteAccountMeasure)).eq("user_id", userId);
    if (error) {
      showFeedback(`Could not delete the measurement: ${error.message}`);
      return;
    }
    showFeedback("Fictional demo measurement deleted.");
    await loadAllAccountData(userId);
    return;
  }

  const row = accountMeasurements.find((item) => item.id === Number(editButton.dataset.editAccountMeasure));
  if (!row) return;
  editingAccountMeasurementId = row.id;
  document.getElementById("accountMeasureType").value = `${row.measurement_type}|${row.unit}`;
  document.getElementById("accountMeasureValue").value = row.value;
  document.getElementById("accountMeasureDate").value = row.measured_on;
  document.getElementById("accountMeasureNote").value = row.note || "";
  accountMeasureSubmit.textContent = "Update Demo Measurement";
  accountMeasureCancelEdit.classList.remove("hidden");
  accountMeasurementForm.scrollIntoView({ behavior: "smooth", block: "center" });
});

function resetDocumentEdit() {
  editingAccountDocumentId = null;
  priorDocumentStoragePath = null;
  accountDocumentForm.reset();
  accountDocumentForm.querySelector('button[type="submit"]').textContent = "Save Demo Document";
  accountDocumentCancelEdit.classList.add("hidden");
}

accountDocumentCancelEdit.addEventListener("click", resetDocumentEdit);
accountDocumentSearch.addEventListener("input", renderAccountDocuments);
accountDocumentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const userId = await signedInUserId();
  if (!userId) return;

  const fileInput = document.getElementById("accountDocumentFile");
  const file = fileInput.files[0] || null;
  if (file && file.size > 10 * 1024 * 1024) {
    accountDocumentMessage.textContent = "Choose a PDF or image smaller than 10 MB.";
    return;
  }
  if (file && !["application/pdf", "image/jpeg", "image/png"].includes(file.type)) {
    accountDocumentMessage.textContent = "Only PDF, JPEG, and PNG demo files are supported.";
    return;
  }

  accountDocumentMessage.textContent = "Saving fictional demo document…";
  let storagePath = priorDocumentStoragePath;
  let newlyUploadedPath = null;

  if (file) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    storagePath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
    const { error: uploadError } = await supabaseClient.storage
      .from("healthvault-documents")
      .upload(storagePath, file, { contentType: file.type, upsert: false });
    if (uploadError) {
      accountDocumentMessage.textContent = `Could not upload the file: ${uploadError.message}`;
      return;
    }
    newlyUploadedPath = storagePath;
  }

  const documentRecord = {
    user_id: userId,
    title: document.getElementById("accountDocumentTitle").value.trim(),
    category: document.getElementById("accountDocumentCategory").value,
    document_date: document.getElementById("accountDocumentDate").value || null,
    source: document.getElementById("accountDocumentSource").value.trim(),
    summary: document.getElementById("accountDocumentSummary").value.trim(),
    storage_path: storagePath,
    mime_type: file?.type || (editingAccountDocumentId ? accountDocuments.find((row) => row.id === editingAccountDocumentId)?.mime_type : null) || null,
    updated_at: new Date().toISOString()
  };

  const result = editingAccountDocumentId === null
    ? await supabaseClient.from("medical_documents").insert(documentRecord)
    : await supabaseClient.from("medical_documents").update(documentRecord)
        .eq("id", editingAccountDocumentId).eq("user_id", userId);

  if (result.error) {
    if (newlyUploadedPath) {
      await supabaseClient.storage.from("healthvault-documents").remove([newlyUploadedPath]);
    }
    accountDocumentMessage.textContent = `Could not save document details: ${result.error.message}`;
    return;
  }

  if (editingAccountDocumentId !== null && file && priorDocumentStoragePath) {
    await supabaseClient.storage.from("healthvault-documents").remove([priorDocumentStoragePath]);
  }
  resetDocumentEdit();
  accountDocumentMessage.textContent = "Fictional demo document saved.";
  await loadAllAccountData(userId);
});

accountDocumentsList.addEventListener("click", async (event) => {
  const openButton = event.target.closest("[data-open-account-doc]");
  const editButton = event.target.closest("[data-edit-account-doc]");
  const deleteButton = event.target.closest("[data-delete-account-doc]");
  if (!openButton && !editButton && !deleteButton) return;

  const userId = await signedInUserId();
  if (!userId) return;
  const recordId = Number((openButton || editButton || deleteButton).dataset.openAccountDoc ||
    (openButton || editButton || deleteButton).dataset.editAccountDoc ||
    (openButton || editButton || deleteButton).dataset.deleteAccountDoc);
  const row = accountDocuments.find((item) => item.id === recordId);
  if (!row) return;

  if (openButton) {
    if (!row.storage_path) {
      showFeedback("This saved document contains details only and has no attached file.");
      return;
    }
    const { data, error } = await supabaseClient.storage.from("healthvault-documents")
      .createSignedUrl(row.storage_path, 60);
    if (error) {
      showFeedback(`Could not open the file: ${error.message}`);
      return;
    }
    window.location.assign(data.signedUrl);
    return;
  }

  if (deleteButton) {
    if (!confirm("Delete this fictional demo document and its attached file?")) return;
    const { error } = await supabaseClient.from("medical_documents").delete()
      .eq("id", recordId).eq("user_id", userId);
    if (error) {
      showFeedback(`Could not delete the document: ${error.message}`);
      return;
    }
    if (row.storage_path) {
      await supabaseClient.storage.from("healthvault-documents").remove([row.storage_path]);
    }
    showFeedback("Fictional demo document deleted.");
    await loadAllAccountData(userId);
    return;
  }

  editingAccountDocumentId = row.id;
  priorDocumentStoragePath = row.storage_path;
  document.getElementById("accountDocumentTitle").value = row.title;
  document.getElementById("accountDocumentCategory").value = row.category;
  document.getElementById("accountDocumentDate").value = row.document_date || "";
  document.getElementById("accountDocumentSource").value = row.source || "";
  document.getElementById("accountDocumentSummary").value = row.summary || "";
  accountDocumentForm.querySelector('button[type="submit"]').textContent = "Update Demo Document";
  accountDocumentCancelEdit.classList.remove("hidden");
  accountDocumentForm.scrollIntoView({ behavior: "smooth", block: "center" });
});

async function initializeAccountData() {
  const { data, error } = await supabaseClient.auth.getSession();
  if (!error && data.session?.user) {
    await loadAllAccountData(data.session.user.id);
  } else {
    clearAccountData();
  }
}

supabaseClient.auth.onAuthStateChange((_event, session) => {
  if (session?.user) {
    setTimeout(() => loadAllAccountData(session.user.id), 0);
  } else {
    clearAccountData();
  }
});

initializeAccountData();

renderAll();
