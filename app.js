// Admin static account
const ADMIN = { username: 'admin', password: 'admin123', role: 'admin' };

// Load users and students from localStorage
let users = JSON.parse(localStorage.getItem('users')) || [];
let students = JSON.parse(localStorage.getItem('students')) || [];
let editIndex = null;

// -------------------------
// LOGIN & SIGNUP FUNCTIONS
// -------------------------
document.addEventListener('DOMContentLoaded', () => {

  // LOGIN FORM
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      const username = document.getElementById('loginUser').value;
      const password = document.getElementById('loginPass').value;

      if (username === ADMIN.username && password === ADMIN.password) {
        localStorage.setItem('currentUser', JSON.stringify(ADMIN));
        window.location.href = 'dashboard.html';
        return;
      }

      const user = users.find(u => u.username === username && u.password === password);
      if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        window.location.href = 'dashboard.html';
      } else {
        alert('Invalid credentials');
      }
    });
  }

  // SIGNUP FORM
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', e => {
      e.preventDefault();
      const username = document.getElementById('suUser').value;
      const password = document.getElementById('suPass').value;

      if (users.find(u => u.username === username) || username === ADMIN.username) {
        alert('Username already exists');
        return;
      }

      users.push({ username, password, role: 'user' });
      localStorage.setItem('users', JSON.stringify(users));
      alert('Account created successfully!');
      window.location.href = 'login.html';
    });
  }

  // DASHBOARD PAGE SETUP
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (currentUser) {
    document.getElementById('userRoleText').innerText = currentUser.role;
    document.getElementById('accRole').innerText = currentUser.role;

    // Hide "Add Student" button for non-admin users
    if (currentUser.role !== 'admin') document.getElementById('addStudentBtn').style.display = 'none';

    renderTable(currentUser);
  }
});

// -------------------------
// LOGOUT
// -------------------------
function logout() {
  localStorage.removeItem('currentUser');
  window.location.href = 'login.html';
}

// -------------------------
// SECTION NAVIGATION
// -------------------------
function showSection(id) {
  document.querySelectorAll('main section').forEach(s => s.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
}

// -------------------------
// ADD / EDIT STUDENT MODAL
// -------------------------
function openStudentModal(index = null) {
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (currentUser.role !== 'admin') { alert('Only admin can add/edit'); return; }

  const modal = document.getElementById('studentModal');
  modal.classList.remove('hidden');

  if (index !== null) {
    editIndex = index;
    const s = students[index];
    document.getElementById('modalTitle').innerText = 'Edit Student';
    document.getElementById('modalName').value = s.name;
    document.getElementById('modalAge').value = s.age;
    document.getElementById('modalCourse').value = s.course;
  } else {
    editIndex = null;
    document.getElementById('modalTitle').innerText = 'Add Student';
    document.getElementById('modalName').value = '';
    document.getElementById('modalAge').value = '';
    document.getElementById('modalCourse').value = '';
  }

  document.getElementById('modalPic').value = '';
  // Reset preview if using live preview
  const previewImg = document.getElementById('modalPicPreview');
  if (previewImg) previewImg.src = '';
}

function closeStudentModal() {
  document.getElementById('studentModal').classList.add('hidden');
}

// -------------------------
// SAVE STUDENT
// -------------------------
function saveStudent() {
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (currentUser.role !== 'admin') { alert('Only admin can save'); return; }

  const name = document.getElementById('modalName').value;
  const age = document.getElementById('modalAge').value;
  const course = document.getElementById('modalCourse').value;

  if (!name || !age || !course) { alert('Fill all fields'); return; }

  const picInput = document.getElementById('modalPic');

  if (picInput.files.length > 0) {
    const file = picInput.files[0];
    const reader = new FileReader();
    reader.onload = function (e) {
      saveStudentData(e.target.result, name, age, course);
    };
    reader.readAsDataURL(file);
  } else {
    const picData = editIndex !== null ? students[editIndex].pic : '';
    saveStudentData(picData, name, age, course);
  }
}

// Save student data helper
function saveStudentData(picData, name, age, course) {
  if (editIndex !== null) {
    students[editIndex] = { name, age, course, pic: picData };
    editIndex = null;
  } else {
    students.push({ name, age, course, pic: picData });
  }
  localStorage.setItem('students', JSON.stringify(students));
  closeStudentModal();
  renderTable(JSON.parse(localStorage.getItem('currentUser')));
}

// -------------------------
// RENDER TABLE
// -------------------------
function renderTable(user) {
  const tbody = document.getElementById('studentTable');
  tbody.innerHTML = '';
  students.forEach((s, i) => {
    let tr = document.createElement('tr');
    tr.innerHTML = `
      <td><img src="${s.pic || 'https://via.placeholder.com/50'}"></td>
      <td>${s.name}</td>
      <td>${s.age}</td>
      <td>${s.course}</td>
      <td class="actions">
        ${user.role === 'admin' ? `
          <button class="btn-primary" onclick="openStudentModal(${i})">Edit</button>
          <button class="delete-btn" onclick="deleteStudent(${i})">Delete</button>
          <button class="btn-secondary" onclick="viewStudent(${i})">View</button>` :
          `<button class="btn-secondary" onclick="viewStudent(${i})">View</button>`}
      </td>`;
    tbody.appendChild(tr);
  });
  document.getElementById('totalStudents').innerText = students.length;
}

// -------------------------
// DELETE STUDENT
// -------------------------
function deleteStudent(index) {
  if (confirm('Delete this student?')) {
    students.splice(index, 1);
    localStorage.setItem('students', JSON.stringify(students));
    renderTable(JSON.parse(localStorage.getItem('currentUser')));
  }
}

// -------------------------
// VIEW STUDENT
// -------------------------
function viewStudent(index) {
  const s = students[index];
  document.getElementById('viewPic').src = s.pic || 'https://via.placeholder.com/100';
  document.getElementById('viewName').innerText = s.name;
  document.getElementById('viewAge').innerText = s.age;
  document.getElementById('viewCourse').innerText = s.course;
  document.getElementById('viewModal').classList.remove('hidden');
}

function closeViewModal() {
  document.getElementById('viewModal').classList.add('hidden');
}
