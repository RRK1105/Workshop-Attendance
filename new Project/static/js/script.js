// Toggle Sidebar
document.getElementById("menu-toggle")?.addEventListener("click", function(e) {
    e.preventDefault();
    document.getElementById("wrapper").classList.toggle("toggled");
});

// Update Header DateTime
function updateDateTime() {
    const header = document.getElementById("datetime-header");
    if(header) {
        const now = new Date();
        header.innerText = now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' });
    }
}
updateDateTime();

// Toast Helper
function showToast(message, isError = false) {
    const toastEl = document.getElementById('liveToast');
    const toastBody = document.getElementById('toastMessage');
    toastBody.innerText = message;
    
    toastEl.classList.remove('text-bg-success', 'text-bg-danger');
    toastEl.classList.add(isError ? 'text-bg-danger' : 'text-bg-success');
    
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
}

// ----- Participants (Registration) API -----
let participantsArray = [];

async function loadParticipants() {
    const tbody = document.getElementById('participantList');
    if(!tbody) return;
    
    try {
        const res = await fetch('/api/participants');
        participantsArray = await res.json();
        renderParticipants(participantsArray);
    } catch(err) {
        showToast('Error loading participants', true);
    }
}

function renderParticipants(data) {
    const tbody = document.getElementById('participantList');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    if(data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted">No participants found.</td></tr>`;
        return;
    }
    
    data.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="fw-semibold">${p.reg_no}</td>
            <td>${p.full_name}</td>
            <td>${p.department || '-'}</td>
            <td>${p.college || '-'}</td>
            <td>${p.phone}<br><small class="text-muted">${p.email || ''}</small></td>
            <td class="text-end">
                <button class="btn btn-sm btn-light text-primary border me-1" onclick='editParticipant(${JSON.stringify(p)})'><i class="ph ph-pencil-simple"></i></button>
                <button class="btn btn-sm btn-light text-danger border" onclick="deleteParticipant(${p.id})"><i class="ph ph-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function resetForm() {
    document.getElementById('participantForm').reset();
    document.getElementById('participantId').value = '';
    document.getElementById('modalTitle').innerText = 'Add Participant';
}

function editParticipant(p) {
    document.getElementById('participantId').value = p.id;
    document.getElementById('regNo').value = p.reg_no;
    document.getElementById('fullName').value = p.full_name;
    document.getElementById('department').value = p.department;
    document.getElementById('year').value = p.year;
    document.getElementById('college').value = p.college;
    document.getElementById('phone').value = p.phone;
    document.getElementById('email').value = p.email;
    
    document.getElementById('modalTitle').innerText = 'Edit Participant';
    const modal = new bootstrap.Modal(document.getElementById('participantModal'));
    modal.show();
}

async function saveParticipant() {
    const id = document.getElementById('participantId').value;
    const isEdit = !!id;
    
    const data = {
        reg_no: document.getElementById('regNo').value,
        full_name: document.getElementById('fullName').value,
        department: document.getElementById('department').value,
        year: document.getElementById('year').value,
        college: document.getElementById('college').value,
        phone: document.getElementById('phone').value,
        email: document.getElementById('email').value,
    };
    
    // Basic validation
    if(!data.reg_no || !data.full_name || !data.phone) {
        showToast("Please fill all required fields", true);
        return;
    }
    
    const url = isEdit ? `/api/participants/${id}` : `/api/participants`;
    const method = isEdit ? 'PUT' : 'POST';
    
    try {
        const res = await fetch(url, {
            method: method,
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        });
        const result = await res.json();
        
        if(result.success) {
            bootstrap.Modal.getInstance(document.getElementById('participantModal')).hide();
            showToast(isEdit ? "Participant updated" : "Participant registered");
            loadParticipants();
        } else {
            showToast(result.message || "Operation failed", true);
        }
    } catch(err) {
        showToast("Network error", true);
    }
}

async function deleteParticipant(id) {
    if(!confirm("Are you sure you want to delete this participant? Data and attendance will be lost.")) return;
    
    try {
        const res = await fetch(`/api/participants/${id}`, { method: 'DELETE' });
        const result = await res.json();
        if(result.success) {
            showToast("Participant deleted");
            loadParticipants();
        } else {
            showToast(result.message || "Failed to delete", true);
        }
    } catch(err) {
        showToast("Network error", true);
    }
}

function filterParticipants() {
    const q = document.getElementById('searchInput').value.toLowerCase();
    const filtered = participantsArray.filter(p => 
        p.full_name.toLowerCase().includes(q) || 
        p.reg_no.toLowerCase().includes(q) || 
        (p.department && p.department.toLowerCase().includes(q))
    );
    renderParticipants(filtered);
}

// Global Sorting Config
let sortAsc = true;
function sortTable(colIndex) {
    sortAsc = !sortAsc;
    const sorted = [...participantsArray].sort((a,b) => {
        let valA = colIndex === 0 ? a.reg_no : a.full_name;
        let valB = colIndex === 0 ? b.reg_no : b.full_name;
        if(valA < valB) return sortAsc ? -1 : 1;
        if(valA > valB) return sortAsc ? 1 : -1;
        return 0;
    });
    renderParticipants(sorted);
}

// ----- Attendance API -----
async function loadAttendance(day) {
    const tbody = document.getElementById('attendanceList');
    if(!tbody) return;
    
    try {
        const res = await fetch('/api/participants');
        participantsArray = await res.json();
        renderAttendance(participantsArray, day);
    } catch(err) {
        showToast('Error loading attendance', true);
    }
}

function renderAttendance(data, day) {
    const tbody = document.getElementById('attendanceList');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    data.forEach(p => {
        const isPresent = day === 'day1' ? p.day1_present : p.day2_present;
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="fw-semibold">${p.reg_no}</td>
            <td>${p.full_name}</td>
            <td>${p.department || '-'}</td>
            <td class="text-center align-middle">
                ${isPresent ? '<span class="badge bg-success">Present</span>' : '<span class="badge bg-danger">Absent</span>'}
            </td>
            <td class="text-end">
                <div class="form-check form-switch d-inline-block">
                    <input class="form-check-input" type="checkbox" role="switch" style="cursor:pointer;" 
                           onchange="markAttendance('${day}', ${p.id}, this.checked)" ${isPresent ? 'checked' : ''}>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function filterParticipantsAttendance() {
    const q = document.getElementById('searchInput').value.toLowerCase();
    const filtered = participantsArray.filter(p => 
        p.full_name.toLowerCase().includes(q) || 
        p.reg_no.toLowerCase().includes(q)
    );
    // DAY comes from template script tag
    renderAttendance(filtered, window.DAY);
}

async function markAttendance(day, id, present) {
    try {
        const res = await fetch(`/api/attendance/${day}/${id}`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({present: present})
        });
        const result = await res.json();
        if(result.success) {
            // update local array
            const idx = participantsArray.findIndex(p => p.id === id);
            if(day === 'day1') participantsArray[idx].day1_present = present;
            if(day === 'day2') participantsArray[idx].day2_present = present;
            renderAttendance(participantsArray, day); // redraw
        } else {
            showToast("Failed to mark attendance", true);
            loadAttendance(day); // Revert switch if fail
        }
    } catch(err) {
        showToast("Error updating", true);
        loadAttendance(day); // Revert switch if fail
    }
}

async function bulkMark(day, present) {
    if(!confirm(`Are you sure you want to mark ALL participants as ${present ? 'Present' : 'Absent'}?`)) return;
    
    try {
        const res = await fetch(`/api/attendance/bulk/${day}`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({present: present})
        });
        const result = await res.json();
        if(result.success) {
            showToast(`All marked ${present ? 'present' : 'absent'}`);
            loadAttendance(day);
        }
    } catch(err) {
        showToast("Error bulk updating", true);
    }
}


// ----- Report API -----
async function loadReport() {
    try {
        const res = await fetch('/api/participants');
        participantsArray = await res.json();
        renderReport(participantsArray);
    } catch(err) {
        showToast('Error loading report', true);
    }
}

function renderReport(data) {
    const tbody = document.getElementById('reportList');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    data.forEach(p => {
        const d1 = p.day1_present;
        const d2 = p.day2_present;
        const total = (d1 ? 1 : 0) + (d2 ? 1 : 0);
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.reg_no}</td>
            <td><strong>${p.full_name}</strong></td>
            <td class="text-center">${d1 ? '✅' : '❌'}</td>
            <td class="text-center">${d2 ? '✅' : '❌'}</td>
            <td class="text-center fw-bold">${total}</td>
        `;
        tbody.appendChild(tr);
    });
}

function filterReport(mode, btn) {
    // update buttons ui
    document.querySelectorAll('[onclick^="filterReport("]').forEach(b => {
        b.classList.remove('active');
    });
    btn.classList.add('active');
    
    let filtered = [];
    if(mode === 'all') filtered = participantsArray;
    else if(mode === 'both') filtered = participantsArray.filter(p => p.day1_present && p.day2_present);
    else if(mode === 'day1') filtered = participantsArray.filter(p => p.day1_present && !p.day2_present);
    else if(mode === 'day2') filtered = participantsArray.filter(p => !p.day1_present && p.day2_present);
    else if(mode === 'absent') filtered = participantsArray.filter(p => !p.day1_present && !p.day2_present);
    
    renderReport(filtered);
}

function exportPDF() {
    const element = document.getElementById('pdfReportContainer');
    document.getElementById('pdfTitle').classList.remove('d-none');
    
    var opt = {
      margin:       1,
      filename:     'attendance_report.pdf',
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2 },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    
    html2pdf().set(opt).from(element).save().then(() => {
        document.getElementById('pdfTitle').classList.add('d-none');
    });
}
