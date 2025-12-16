// ================= IMPORTS =================
import { auth, db } from "./firebase.js";

import {
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";

import {
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";


// ================= AUTH PROTECTION =================
onAuthStateChanged(auth, (user) => {
  if (!user) window.location.href = "signin.html";
});


// ================= LOGOUT =================
document.getElementById("logoutBtn").addEventListener("click", () => {
  signOut(auth).then(() => {
    window.location.href = "signin.html";
  });
});


// ================= GLOBALS =================
const rwcContainer = document.getElementById("rwcContainer");
const rwiContainer = document.getElementById("rwiContainer");

let currentDocId = null;
let currentCollection = null;

const notesModal = document.getElementById("notesModal");
const notesText = document.getElementById("notesText");
const saveNotesBtn = document.getElementById("saveNotesBtn");
const closeNotesModal = document.getElementById("closeNotesModal");

const fullModal = document.getElementById("fullModal");
const closeFullModal = document.getElementById("closeFullModal");
const accordionContainer = document.getElementById("accordionContainer");


// ================= MAKE openNotes GLOBAL =================
window.openNotes = function (docId, collectionName, existingNotes) {
  currentDocId = docId;
  currentCollection = collectionName;

  notesText.value = existingNotes || "";
  notesModal.style.display = "flex";
};


// ================= CLOSE NOTES MODAL =================
closeNotesModal.addEventListener("click", () => {
  notesModal.style.display = "none";
});


// ================= SAVE NOTES =================
saveNotesBtn.addEventListener("click", async () => {
  if (!currentDocId || !currentCollection) return;

  const ref = doc(db, currentCollection, currentDocId);
  await updateDoc(ref, { notes: notesText.value });

  notesModal.style.display = "none";
  alert("Notes saved!");

  loadRWC();
  loadRWI();
});


// ================= ACCORDION =================
function accordion(header, content) {
  return `
    <div class="accordion">
      <div class="accordion-header">${header}</div>
      <div class="accordion-content">${content}</div>
    </div>
  `;
}

document.addEventListener("click", (e) => {
  if (e.target.classList.contains("accordion-header")) {
    const box = e.target.nextElementSibling;
    box.style.display = box.style.display === "block" ? "none" : "block";
  }
});


// ================= OPEN FULL MODAL =================
function openFullModal(title, sectionsHTML) {
  document.getElementById("modalTitle").textContent = title;
  accordionContainer.innerHTML = sectionsHTML;
  fullModal.style.display = "flex";
}

closeFullModal.addEventListener("click", () => {
  fullModal.style.display = "none";
});


// ===============================================================
// ========================== LOAD RWC ============================
// ===============================================================
async function loadRWC() {
  const snap = await getDocs(collection(db, "rwc_enrollments"));

  if (snap.empty) {
    rwcContainer.innerHTML = `<p class="empty-message">No RWC submissions found.</p>`;
    return;
  }

  let html = `
    <table class="data-table">
      <tr>
        <th>Date</th>
        <th>Child</th>
        <th>Grade</th>
        <th>Parent</th>
        <th>Reasons</th>
        <th>Notes</th>
        <th>View</th>
      </tr>
  `;

  snap.forEach((docSnap) => {
    const d = docSnap.data();
    const reasons = (d.reasonsSelected || []).join(", ");

    html += `
      <tr>
        <td>${d.referralDate || ""}</td>
        <td>${d.childName || ""}</td>
        <td>${d.currentGrade || ""}</td>
        <td>${d.parentName || ""}</td>
        <td>${reasons}</td>
        <td>
          <button class="btn" onclick="openNotes('${docSnap.id}', 'rwc_enrollments', \`${d.notes || ""}\`)">
            Notes
          </button>
        </td>
        <td>
          <button class="btn" onclick="viewRWC('${docSnap.id}')">View</button>
        </td>
      </tr>
    `;
  });

  html += "</table>";
  rwcContainer.innerHTML = html;
}


// ================= RWC VIEW FULL =================
window.viewRWC = async function (id) {
  const ref = doc(db, "rwc_enrollments", id);
  const snap = await getDoc(ref);
  const d = snap.data();

  let sections = "";

  sections += accordion("Referrer Information", `
    Date: ${d.referralDate}<br>
    Organization: ${d.orgName}<br>
    Address: ${d.referrerAddress}<br>
    Name: ${d.referrerName}<br>
    Position: ${d.referrerPosition}<br>
    Phone: ${d.referrerPhone}<br>
    Email: ${d.referrerEmail}<br>
  `);

  sections += accordion("Child Information", `
    Name: ${d.childName}<br>
    School: ${d.schoolAttending}<br>
    Grade: ${d.currentGrade}<br>
    DOB: ${d.dob}<br>
    Age: ${d.age}<br>
  `);

  sections += accordion("Parent/Guardian Information", `
    Name: ${d.parentName}<br>
    Relationship: ${d.parentRelationship}<br>
    Address: ${d.parentAddress}<br>
    Phone: ${d.parentPhone}<br>
    Email: ${d.parentEmail}<br>
  `);

  sections += accordion("Insurance", `
    Type: ${d.insuranceType}<br>
    ID: ${d.insuranceId}<br>
  `);

  sections += accordion("Reasons for Referral", `
    Selected: ${(d.reasonsSelected || []).join(", ")}<br>
    Masterclass #: ${d.masterclassNumber}<br>
    Other: ${d.otherReason}<br>
  `);

  sections += accordion("Background & Needs", `
    Background: ${d.referralBackground}<br><br>
    Needs & Goals: ${d.clientNeeds}<br><br>
    Services Received: ${d.servicesReceived}<br><br>
    Special Considerations: ${d.specialConsiderations}<br>
  `);

  sections += accordion("Admin Notes", d.notes || "<i>No notes yet</i>");

  openFullModal(`${d.childName} — Full RWC Details`, sections);
};


// ===============================================================
// ========================== LOAD RWI ============================
// ===============================================================
async function loadRWI() {
  const snap = await getDocs(collection(db, "rwi_referrals"));

  if (snap.empty) {
    rwiContainer.innerHTML = `<p class="empty-message">No RWI referrals found.</p>`;
    return;
  }

  let html = `
    <table class="data-table">
      <tr>
        <th>Date</th>
        <th>Child</th>
        <th>Grade</th>
        <th>School</th>
        <th>Forums</th>
        <th>Notes</th>
        <th>View</th>
      </tr>
  `;

  snap.forEach((docSnap) => {
    const d = docSnap.data();
    const forums = (d.forums || []).join(", ");

    html += `
      <tr>
        <td>${d.dateToday || ""}</td>
        <td>${d.childName || ""}</td>
        <td>${d.grade || ""}</td>
        <td>${d.school || ""}</td>
        <td>${forums}</td>
        <td>
          <button class="btn" onclick="openNotes('${docSnap.id}', 'rwi_referrals', \`${d.notes || ""}\`)">
            Notes
          </button>
        </td>
        <td>
          <button class="btn" onclick="viewRWI('${docSnap.id}')">View</button>
        </td>
      </tr>
    `;
  });

  html += "</table>";
  rwiContainer.innerHTML = html;
}


// ================== RWI FULL VIEW ==================
window.viewRWI = async function (id) {
  const ref = doc(db, "rwi_referrals", id);
  const snap = await getDoc(ref);
  const d = snap.data();

  let sections = "";

  sections += accordion("Child Information", `
    Name: ${d.childName}<br>
    School: ${d.school}<br>
    Grade: ${d.grade}<br>
    DOB: ${d.dob}<br>
    Referral Date: ${d.dateToday}<br>
  `);

  sections += accordion("Referrer Information", `
    Organization: ${d.org}<br>
    Address: ${d.address}<br>
    Name: ${d.referrerName}<br>
    Position: ${d.position}<br>
    Phone: ${d.phone}<br>
    Email: ${d.email}<br>
  `);

  sections += accordion("Selected Forums", `
    ${(d.forums || []).join(", ")}
  `);

  sections += accordion("Referral Details", `
    ${d.details || "<i>No details provided</i>"}
  `);

  sections += accordion("Admin Notes", d.notes || "<i>No notes yet</i>");

  openFullModal(`${d.childName} — Full RWI Details`, sections);
};


// ================= TAB SWITCH =================
document.getElementById("btnRWC").addEventListener("click", () => {
  rwcContainer.style.display = "block";
  rwiContainer.style.display = "none";
  btnRWC.classList.add("active");
  btnRWI.classList.remove("active");
});

document.getElementById("btnRWI").addEventListener("click", () => {
  rwcContainer.style.display = "none";
  rwiContainer.style.display = "block";
  btnRWI.classList.add("active");
  btnRWC.classList.remove("active");
});


// ================ INITIAL LOAD ================
loadRWC();
loadRWI();
