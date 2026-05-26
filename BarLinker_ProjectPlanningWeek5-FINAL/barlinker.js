const STORAGE = {
  user: 'barlinker_user',
  reports: 'barlinker_reports',
  announcements: 'barlinker_announcements'
};

const accounts = [
  { email: 'resident@barangay.com', password: 'resident123', role: 'resident', name: 'Resident User' },
  { email: 'admin@barangay.com', password: 'admin123', role: 'admin', name: 'Admin User' }
];

function formatDate(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' });
}

function getStoredReports() {
  return JSON.parse(localStorage.getItem(STORAGE.reports) || '[]');
}

function saveReports(reports) {
  localStorage.setItem(STORAGE.reports, JSON.stringify(reports));
}

function getStoredAnnouncements() {
  return JSON.parse(localStorage.getItem(STORAGE.announcements) || '[]');
}

function saveAnnouncements(items) {
  localStorage.setItem(STORAGE.announcements, JSON.stringify(items));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem(STORAGE.user) || 'null');
}

function setCurrentUser(user) {
  if (user) {
    localStorage.setItem(STORAGE.user, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE.user);
  }
}

function logout() {
  setCurrentUser(null);
  window.location.href = 'index.html';
}

function generateId(prefix) {
  return `${prefix}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
}

function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function initSampleData() {
  if (!localStorage.getItem(STORAGE.reports)) {
    saveReports([
      {
        id: 'R-1001',
        name: 'Fernando Santos',
        title: 'Garbage not collected',
        description:
          'The eastern perimeter of Barangay San Isidro still has accumulated waste after the regular pickup was missed.',
        photo: '',
        status: 'Pending',
        createdAt: Date.now() - 86400000
      },
      {
        id: 'R-1002',
        name: 'Maria Cruz',
        title: 'Broken streetlight',
        description:
          'Streetlight at the intersection of Mabini and Rizal is being assessed by the maintenance team.',
        photo: '',
        status: 'In Progress',
        createdAt: Date.now() - 172800000
      },
      {
        id: 'R-1003',
        name: 'Jose Delgado',
        title: 'Flooded road',
        description:
          "Water from last weekend's heavy rain has been drained and the road has been cleared for safe passage.",
        photo: '',
        status: 'Resolved',
        createdAt: Date.now() - 259200000
      }
    ]);
  }

  if (!localStorage.getItem(STORAGE.announcements)) {
    saveAnnouncements([
      {
        id: 'A-2001',
        title: 'Barangay cleanup on Saturday',
        description:
          'Join the cleanup drive this Saturday at 8:00 AM at the barangay hall. Volunteers are welcome.',
        date: formatDate(Date.now() - 86400000)
      },
      {
        id: 'A-2002',
        title: 'Water interruption notice',
        description:
          'Water service will be temporarily interrupted on Thursday from 10:00 AM to 2:00 PM for pipeline maintenance.',
        date: formatDate(Date.now() - 43200000)
      }
    ]);
  }
}

function requireAuth(allowedRoles, fallbackUrl) {
  const user = getCurrentUser();

  if (!user) {
    window.location.href = 'index.html';
    return null;
  }

  if (!allowedRoles.includes(user.role)) {
    window.location.href = fallbackUrl || (user.role === 'admin' ? 'admin.html' : 'dashboard.html');
    return null;
  }

  return user;
}

function statusClass(status) {
  if (status === 'Pending') return 'status-pending';
  if (status === 'In Progress') return 'status-progress';
  return 'status-resolved';
}

function adminControls(report) {
  return `
    <div class="mt-5 grid gap-3 sm:grid-cols-3">
      <select data-report-id="${report.id}" class="status-select w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200">
        <option value="Pending" ${report.status === 'Pending' ? 'selected' : ''}>Pending</option>
        <option value="In Progress" ${report.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
        <option value="Resolved" ${report.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
      </select>
      <button data-update-id="${report.id}" class="rounded-2xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-700">Update</button>
      <button data-delete-id="${report.id}" class="rounded-2xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700">Delete</button>
    </div>
  `;
}

function renderReportCards(reports, targetId, showControls) {
  const container = document.getElementById(targetId);
  if (!container) return;

  const sortedReports = reports.slice().sort((a, b) => b.createdAt - a.createdAt);

  if (!sortedReports.length) {
    container.innerHTML = '<p class="rounded-3xl bg-slate-50 p-6 text-center text-slate-500">No reports available.</p>';
    return;
  }

  container.innerHTML = sortedReports
    .map(report => `
      <article class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 class="text-xl font-semibold text-slate-900">${escapeHtml(report.title)}</h3>
            <p class="mt-3 text-sm text-slate-600">${escapeHtml(report.description)}</p>
            <p class="mt-4 text-sm text-slate-500">Submitted by <span class="font-semibold text-slate-900">${escapeHtml(report.name)}</span></p>
          </div>
          <span class="rounded-full px-4 py-2 text-sm font-semibold ${statusClass(report.status)}">${report.status}</span>
        </div>
        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <div class="rounded-2xl bg-slate-50 p-4">
            <p class="text-xs uppercase tracking-[0.2em] text-slate-500">Report ID</p>
            <p class="mt-2 font-semibold text-slate-900">${report.id}</p>
          </div>
          <div class="rounded-2xl bg-slate-50 p-4">
            <p class="text-xs uppercase tracking-[0.2em] text-slate-500">Created</p>
            <p class="mt-2 font-semibold text-slate-900">${formatDate(report.createdAt)}</p>
          </div>
        </div>
        ${report.photo ? `<img src="${escapeHtml(report.photo)}" alt="Issue photo" class="mt-5 h-56 w-full rounded-3xl object-cover" onerror="this.style.display='none'">` : ''}
        ${showControls ? adminControls(report) : ''}
      </article>
    `)
    .join('');
}

function renderAnnouncements(targetId, showDelete) {
  const container = document.getElementById(targetId);
  if (!container) return;

  const announcements = getStoredAnnouncements()
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  if (!announcements.length) {
    container.innerHTML = '<p class="rounded-3xl bg-slate-50 p-6 text-center text-slate-500">No announcements yet.</p>';
    return;
  }

  container.innerHTML = announcements
    .map(item => `
      <article class="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h4 class="text-lg font-semibold text-slate-900">${escapeHtml(item.title)}</h4>
            <p class="mt-2 text-sm text-slate-600">${escapeHtml(item.description)}</p>
          </div>
          <div class="flex items-center gap-3">
            <span class="rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-700">${escapeHtml(item.date)}</span>
            ${showDelete ? `<button data-announcement-id="${item.id}" class="delete-announcement rounded-2xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700">Delete</button>` : ''}
          </div>
        </div>
      </article>
    `)
    .join('');
}

function updateStatus(reportId, status) {
  const reports = getStoredReports();
  const report = reports.find(r => r.id === reportId);
  if (!report) return;
  report.status = status;
  saveReports(reports);
}

function deleteReport(reportId) {
  saveReports(getStoredReports().filter(report => report.id !== reportId));
}

function deleteAnnouncement(id) {
  saveAnnouncements(getStoredAnnouncements().filter(item => item.id !== id));
}

function initLoginPage() {
  const user = getCurrentUser();
  if (user) {
    window.location.href = user.role === 'admin' ? 'admin.html' : 'dashboard.html';
    return;
  }

  const form = document.getElementById('loginForm');
  const email = document.getElementById('loginEmail');
  const password = document.getElementById('loginPassword');
  const error = document.getElementById('loginError');

  if (!form) return;

  form.addEventListener('submit', event => {
    event.preventDefault();

    const account = accounts.find(
      acc => acc.email === email.value.trim().toLowerCase() && acc.password === password.value
    );

    if (!account) {
      error.textContent = 'Invalid email or password. Please try again.';
      error.classList.remove('hidden');
      return;
    }

    error.classList.add('hidden');
    setCurrentUser({ email: account.email, role: account.role, name: account.name });
    window.location.href = account.role === 'admin' ? 'admin.html' : 'dashboard.html';
  });
}

function renderResidentPage(user) {
  const reports = getStoredReports();
  document.getElementById('reportCount').textContent = reports.length;
  document.getElementById('pendingCount').textContent = reports.filter(report => report.status === 'Pending').length;
  renderReportCards(reports, 'residentReports', false);
  renderAnnouncements('residentAnnouncements', false);

  const announcementCount = getStoredAnnouncements().length;
  document.getElementById('announcementCount').textContent = `${announcementCount} post${announcementCount === 1 ? '' : 's'}`;
}

function initResidentPage() {
  const user = requireAuth(['resident', 'admin']);
  if (!user) return;

  document.getElementById('welcomeName').textContent = user.name;
  document.getElementById('welcomeRole').textContent = user.role === 'admin' ? 'Admin' : 'Resident';
  document.getElementById('logoutButton')?.addEventListener('click', logout);
  document.getElementById('refreshButton')?.addEventListener('click', () => renderResidentPage(user));

  const switchButton = document.getElementById('switchAdmin');
  if (switchButton) {
    switchButton.classList.toggle('hidden', user.role !== 'admin');
  }

  renderResidentPage(user);
}

function initAdminPage() {
  const user = requireAuth(['admin'], 'dashboard.html');
  if (!user) return;

  document.getElementById('welcomeNameAdmin').textContent = user.name;
  document.getElementById('logoutButton')?.addEventListener('click', logout);
  document.getElementById('switchResident')?.addEventListener('click', () => {
    window.location.href = 'dashboard.html';
  });

  document.getElementById('announcementForm')?.addEventListener('submit', event => {
    event.preventDefault();

    const title = document.getElementById('announcementTitle').value.trim();
    const description = document.getElementById('announcementDescription').value.trim();
    const dateValue = document.getElementById('announcementDate').value;

    if (!title || !description || !dateValue) return;

    const announcements = getStoredAnnouncements();
    announcements.unshift({
      id: generateId('A'),
      title,
      description,
      date: formatDate(new Date(dateValue).getTime())
    });

    saveAnnouncements(announcements);
    event.target.reset();
    renderAdminPage();
  });

  document.getElementById('refreshButton')?.addEventListener('click', renderAdminPage);
  renderAdminPage();
}

function renderAdminPage() {
  renderReportCards(getStoredReports(), 'adminReportList', true);
  renderAnnouncements('adminAnnouncements', true);

  const announcementCount = getStoredAnnouncements().length;
  document.getElementById('adminAnnouncementCount').textContent = `${announcementCount} post${announcementCount === 1 ? '' : 's'}`;

  document.querySelectorAll('.status-select').forEach(select => {
    select.onchange = event => updateStatus(event.target.dataset.reportId, event.target.value);
  });

  document.querySelectorAll('[data-update-id]').forEach(button => {
    button.onclick = event => {
      const id = event.currentTarget.dataset.updateId;
      const select = document.querySelector(`[data-report-id="${id}"]`);
      if (select) updateStatus(id, select.value);
      renderAdminPage();
    };
  });

  document.querySelectorAll('[data-delete-id]').forEach(button => {
    button.onclick = event => {
      deleteReport(event.currentTarget.dataset.deleteId);
      renderAdminPage();
    };
  });

  document.querySelectorAll('.delete-announcement').forEach(button => {
    button.onclick = event => {
      deleteAnnouncement(event.currentTarget.dataset.announcementId);
      renderAdminPage();
    };
  });
}

function initReportPage() {
  const user = requireAuth(['resident', 'admin']);
  if (!user) return;

  document.getElementById('reportOwner').textContent = user.name;
  document.getElementById('backDashboard').href = user.role === 'admin' ? 'admin.html' : 'dashboard.html';
  document.getElementById('logoutButton')?.addEventListener('click', logout);

  document.getElementById('reportForm')?.addEventListener('submit', event => {
    event.preventDefault();

    const name = document.getElementById('reportName').value.trim();
    const title = document.getElementById('reportTitle').value.trim();
    const description = document.getElementById('reportDescription').value.trim();
    const photo = document.getElementById('reportPhoto').value.trim();

    if (!name || !title || !description) return;

    const reports = getStoredReports();
    reports.unshift({
      id: generateId('R'),
      name,
      title,
      description,
      photo,
      status: 'Pending',
      createdAt: Date.now()
    });

    saveReports(reports);
    window.location.href = user.role === 'admin' ? 'admin.html' : 'dashboard.html';
  });
}

function initAnnouncementsPage() {
  const user = getCurrentUser();
  const headline = document.getElementById('announcementsHeadline');
  const actionLink = document.getElementById('announcementActionLink');

  if (headline) {
    headline.textContent = user ? 'Community announcements' : 'Public announcements';
  }

  if (actionLink) {
    if (user) {
      actionLink.textContent = user.role === 'admin' ? 'Go to admin dashboard' : 'Go to resident dashboard';
      actionLink.href = user.role === 'admin' ? 'admin.html' : 'dashboard.html';
    } else {
      actionLink.textContent = 'Login to report';
      actionLink.href = 'index.html';
    }
  }

  renderAnnouncements('announcementsList', false);
}

function initSuccessPage() {
  const user = getCurrentUser();
  const actionLink = document.getElementById('successActionLink');

  if (!actionLink) return;

  if (user) {
    actionLink.textContent = user.role === 'admin' ? 'Go to admin dashboard' : 'Go to dashboard';
    actionLink.href = user.role === 'admin' ? 'admin.html' : 'dashboard.html';
  } else {
    actionLink.textContent = 'Go to login';
    actionLink.href = 'index.html';
  }
}

function initPage() {
  initSampleData();

  const page = document.body.dataset.page;

  if (page === 'login') initLoginPage();
  if (page === 'resident') initResidentPage();
  if (page === 'admin') initAdminPage();
  if (page === 'report') initReportPage();
  if (page === 'announcements') initAnnouncementsPage();
  if (page === 'success') initSuccessPage();
}

window.addEventListener('load', initPage);
