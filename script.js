/* ==========================================================================
   Club Desk — Application Logic & State Management
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'club_desk_workspace_v1';
  const TASK_STATUSES = ['Pending', 'In Progress', 'Completed', 'Blocked'];

  // --------------------------------------------------------------------------
  // Date & Formatting Utilities
  // --------------------------------------------------------------------------

  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDaysISO(offsetDays) {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) return 'No date';
    const [y, m, d] = isoDate.split('-').map(Number);
    if (!y || !m || !d) return isoDate;
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  function getMonthDay(isoDate) {
    if (!isoDate) return { month: 'TBD', day: '--' };
    const [y, m, d] = isoDate.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return {
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      day: String(d).padStart(2, '0'),
    };
  }

  function formatRelativeTime(timestamp) {
    const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
    if (diffSec < 60) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay}d ago`;
  }

  function getInitials(name) {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function generateId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  // --------------------------------------------------------------------------
  // Realistic Demo Seed Data
  // --------------------------------------------------------------------------

  function createDemoData() {
    const now = Date.now();
    const members = [
      { id: 'mem_1', name: 'Ananya Sharma', role: 'Club Secretary' },
      { id: 'mem_2', name: 'Rohan Patel', role: 'Events Lead' },
      { id: 'mem_3', name: 'Maya Chen', role: 'Technical Lead' },
      { id: 'mem_4', name: 'Liam Brooks', role: 'Design & Media Lead' },
      { id: 'mem_5', name: 'Priya Nair', role: 'Sponsorship & PR Lead' },
    ];

    const events = [
      {
        id: 'evt_1',
        title: 'Winter CodeSprint Hackathon',
        date: addDaysISO(9),
        location: 'Engineering Auditorium, Hall B',
        description: '24-hour inter-college buildathon featuring web, AI, and hardware tracks with faculty judges.',
      },
      {
        id: 'evt_2',
        title: 'Hands-On UI/UX & Figma Jam',
        date: addDaysISO(18),
        location: 'Innovation Lab 204',
        description: 'Practical design workshop helping freshmen prototype mobile apps and build component libraries.',
      },
      {
        id: 'evt_3',
        title: 'Tech Industry Alumni Panel',
        date: addDaysISO(27),
        location: 'Main Campus Seminar Room',
        description: 'Q&A session with graduating seniors and alumni engineers on internships and portfolios.',
      },
      {
        id: 'evt_4',
        title: 'Freshers Club Orientation Booth',
        date: addDaysISO(-14),
        location: 'Student Union Atrium',
        description: 'Sign-up drive, live robotics demo, and lightning intro talks for incoming students.',
      },
    ];

    const tasks = [
      {
        id: 'tsk_1',
        title: 'Confirm auditorium AV & projector setup',
        description: 'Coordinate with campus IT facilities for wireless mics, dual projectors, and extension strips.',
        assigneeId: 'mem_2',
        deadline: addDaysISO(3),
        eventId: 'evt_1',
        status: 'Blocked',
      },
      {
        id: 'tsk_2',
        title: 'Publish hackathon registration portal',
        description: 'Finalize team sign-up form, track rules, and send announcement newsletter to departments.',
        assigneeId: 'mem_3',
        deadline: addDaysISO(2),
        eventId: 'evt_1',
        status: 'Completed',
      },
      {
        id: 'tsk_3',
        title: 'Design event posters & stage banners',
        description: 'Prepare print-ready A3 posters and Instagram carousel graphics matching club brand colors.',
        assigneeId: 'mem_4',
        deadline: addDaysISO(4),
        eventId: 'evt_1',
        status: 'In Progress',
      },
      {
        id: 'tsk_4',
        title: 'Finalize judge rubrics & scorecards',
        description: 'Create judging sheet covering innovation, technical execution, UX, and demo clarity.',
        assigneeId: 'mem_1',
        deadline: addDaysISO(6),
        eventId: 'evt_1',
        status: 'Pending',
      },
      {
        id: 'tsk_5',
        title: 'Confirm catering & snack boxes',
        description: 'Submit final headcount quote to student council treasurer for midnight snacks and coffee.',
        assigneeId: 'mem_5',
        deadline: addDaysISO(5),
        eventId: 'evt_1',
        status: 'Blocked',
      },
      {
        id: 'tsk_6',
        title: 'Prepare starter Figma template file',
        description: 'Build reusable wireframe kit and typography styles for workshop attendees to duplicate.',
        assigneeId: 'mem_4',
        deadline: addDaysISO(12),
        eventId: 'evt_2',
        status: 'In Progress',
      },
      {
        id: 'tsk_7',
        title: 'Send speaker invite & schedule brief',
        description: 'Share panel topics and arrival instructions with three confirmed alumni speakers.',
        assigneeId: 'mem_1',
        deadline: addDaysISO(15),
        eventId: 'evt_3',
        status: 'Pending',
      },
      {
        id: 'tsk_8',
        title: 'Compile orientation sign-up sheet',
        description: 'Import 64 new student emails into club mailing list and send welcome handbook.',
        assigneeId: 'mem_1',
        deadline: addDaysISO(-10),
        eventId: 'evt_4',
        status: 'Completed',
      },
    ];

    const blockers = [
      {
        id: 'blk_1',
        description: 'Campus IT approval for Hall B overnight power & AV keys is still pending signature.',
        taskId: 'tsk_1',
        reportedById: 'mem_2',
        resolved: false,
        createdAt: now - 1000 * 60 * 95,
      },
      {
        id: 'blk_2',
        description: 'Waiting on student council budget release before confirming bakery invoice.',
        taskId: 'tsk_5',
        reportedById: 'mem_5',
        resolved: false,
        createdAt: now - 1000 * 60 * 240,
      },
      {
        id: 'blk_3',
        description: 'Registration domain SSL certificate needed DNS refresh from lab admin.',
        taskId: 'tsk_2',
        reportedById: 'mem_3',
        resolved: true,
        createdAt: now - 1000 * 60 * 60 * 26,
      },
    ];

    const activities = [
      {
        id: 'act_1',
        type: 'danger',
        text: 'Rohan Patel reported a blocker on "Confirm auditorium AV & projector setup".',
        timestamp: now - 1000 * 60 * 95,
      },
      {
        id: 'act_2',
        type: 'success',
        text: 'Maya Chen completed task "Publish hackathon registration portal".',
        timestamp: now - 1000 * 60 * 180,
      },
      {
        id: 'act_3',
        type: 'info',
        text: 'Liam Brooks moved "Design event posters & stage banners" to In Progress.',
        timestamp: now - 1000 * 60 * 320,
      },
      {
        id: 'act_4',
        type: 'indigo',
        text: 'Ananya Sharma scheduled "Tech Industry Alumni Panel".',
        timestamp: now - 1000 * 60 * 60 * 18,
      },
    ];

    return { members, events, tasks, blockers, activities };
  }

  // --------------------------------------------------------------------------
  // State Persistence
  // --------------------------------------------------------------------------

  let state = loadState();
  let ui = {
    activeView: 'dashboard',
    eventFilter: 'all',
    taskFilter: 'all',
    taskSearch: '',
    blockerFilter: 'unresolved',
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createDemoData();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        Array.isArray(parsed.events) &&
        Array.isArray(parsed.tasks) &&
        Array.isArray(parsed.blockers) &&
        Array.isArray(parsed.members)
      ) {
        if (!Array.isArray(parsed.activities)) parsed.activities = [];
        return parsed;
      }
    } catch (err) {
      console.warn('Could not load Club Desk state from localStorage:', err);
    }
    const seeded = createDemoData();
    saveState(seeded);
    return seeded;
  }

  function saveState(nextState = state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (err) {
      console.error('Failed to save Club Desk state:', err);
      showToast('Could not save changes to browser storage.', 'error');
    }
  }

  function logActivity(text, type = 'info') {
    state.activities.unshift({
      id: generateId('act'),
      type,
      text,
      timestamp: Date.now(),
    });
    if (state.activities.length > 25) {
      state.activities = state.activities.slice(0, 25);
    }
  }

  // --------------------------------------------------------------------------
  // Lookup Helpers
  // --------------------------------------------------------------------------

  function getMember(id) {
    return state.members.find((m) => m.id === id) || null;
  }

  function getEvent(id) {
    return state.events.find((e) => e.id === id) || null;
  }

  function getTask(id) {
    return state.tasks.find((t) => t.id === id) || null;
  }

  function getEventTiming(isoDate) {
    const today = getTodayISO();
    if (isoDate > today) return 'upcoming';
    if (isoDate === today) return 'today';
    return 'past';
  }

  function computeMetrics() {
    const totalEvents = state.events.length;
    const upcomingEventsCount = state.events.filter((e) => e.date >= getTodayISO()).length;
    const totalTasks = state.tasks.length;
    const completedTasks = state.tasks.filter((t) => t.status === 'Completed').length;
    const pendingTasks = state.tasks.filter((t) => t.status === 'Pending').length;
    const inProgressTasks = state.tasks.filter((t) => t.status === 'In Progress').length;
    const blockedTasks = state.tasks.filter((t) => t.status === 'Blocked').length;
    const progressPct = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
    const unresolvedBlockersCount = state.blockers.filter((b) => !b.resolved).length;

    return {
      totalEvents,
      upcomingEventsCount,
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      blockedTasks,
      progressPct,
      unresolvedBlockersCount,
    };
  }

  // --------------------------------------------------------------------------
  // DOM References
  // --------------------------------------------------------------------------

  const sidebar = document.getElementById('sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const openSidebarBtn = document.getElementById('open-sidebar-btn');
  const closeSidebarBtn = document.getElementById('close-sidebar-btn');
  const pageTitle = document.getElementById('page-title');
  const pageSubtitle = document.getElementById('page-subtitle');
  const primaryActionBtn = document.getElementById('primary-action-btn');
  const primaryActionLabel = document.getElementById('primary-action-label');
  const quickReportBlockerBtn = document.getElementById('quick-report-blocker-btn');
  const resetDemoBtn = document.getElementById('reset-demo-btn');

  const modalOverlay = document.getElementById('modal-overlay');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const toastContainer = document.getElementById('toast-container');

  // --------------------------------------------------------------------------
  // View Switching & Sidebar Drawer
  // --------------------------------------------------------------------------

  const VIEW_META = {
    dashboard: {
      title: 'Dashboard',
      subtitle: 'Club operations, deadlines, and blocker overview',
      actionLabel: 'New Task',
    },
    events: {
      title: 'Events',
      subtitle: 'Schedule club events, locations, and track readiness',
      actionLabel: 'Add Event',
    },
    tasks: {
      title: 'Tasks',
      subtitle: 'Assign deliverables, set deadlines, and update progress',
      actionLabel: 'Create Task',
    },
    blockers: {
      title: 'Blockers',
      subtitle: 'Report obstacles linked to tasks and resolve bottlenecks',
      actionLabel: 'Report Blocker',
    },
    team: {
      title: 'Team',
      subtitle: 'Manage club leads, members, and workload distribution',
      actionLabel: 'Add Member',
    },
  };

  function setActiveView(viewName) {
    if (!VIEW_META[viewName]) return;
    ui.activeView = viewName;

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    document.querySelectorAll('.view').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });

    const meta = VIEW_META[viewName];
    pageTitle.textContent = meta.title;
    pageSubtitle.textContent = meta.subtitle;
    primaryActionLabel.textContent = meta.actionLabel;

    closeSidebarDrawer();
    renderAll();
  }

  function openSidebarDrawer() {
    sidebar.classList.add('open');
    sidebarBackdrop.classList.add('open');
    sidebarBackdrop.setAttribute('aria-hidden', 'false');
  }

  function closeSidebarDrawer() {
    sidebar.classList.remove('open');
    sidebarBackdrop.classList.remove('open');
    sidebarBackdrop.setAttribute('aria-hidden', 'true');
  }

  // --------------------------------------------------------------------------
  // Toast Notifications
  // --------------------------------------------------------------------------

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconSvg = '';
    if (type === 'success') {
      iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
    } else if (type === 'error') {
      iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
    } else {
      iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
    }

    toast.innerHTML = `${iconSvg}<span>${escapeHtml(message)}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 180ms ease, transform 180ms ease';
      setTimeout(() => toast.remove(), 200);
    }, 3400);
  }

  // --------------------------------------------------------------------------
  // Modal Management
  // --------------------------------------------------------------------------

  function openModal(title, htmlContent) {
    modalTitle.textContent = title;
    modalBody.innerHTML = htmlContent;
    modalOverlay.classList.add('open');
    modalOverlay.setAttribute('aria-hidden', 'false');

    const firstInput = modalBody.querySelector('input, select, textarea');
    if (firstInput) {
      setTimeout(() => firstInput.focus(), 50);
    }
  }

  function closeModal() {
    modalOverlay.classList.remove('open');
    modalOverlay.setAttribute('aria-hidden', 'true');
    modalBody.innerHTML = '';
  }

  function openConfirmModal({ title, message, confirmLabel, confirmClass = 'btn-danger', onConfirm }) {
    openModal(
      title,
      `
      <p class="confirm-message">${escapeHtml(message)}</p>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" id="confirm-cancel-btn">Cancel</button>
        <button type="button" class="btn ${confirmClass}" id="confirm-ok-btn">${escapeHtml(confirmLabel)}</button>
      </div>
      `
    );

    document.getElementById('confirm-cancel-btn').addEventListener('click', closeModal);
    document.getElementById('confirm-ok-btn').addEventListener('click', () => {
      closeModal();
      onConfirm();
    });
  }

  // --------------------------------------------------------------------------
  // Validation Helper
  // --------------------------------------------------------------------------

  function validateField(inputEl, errorEl, message) {
    const val = inputEl.value.trim();
    if (!val) {
      inputEl.classList.add('is-invalid');
      errorEl.textContent = message;
      errorEl.classList.add('visible');
      return false;
    }
    inputEl.classList.remove('is-invalid');
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
    return true;
  }

  // --------------------------------------------------------------------------
  // Modals: Event Create / Edit
  // --------------------------------------------------------------------------

  function openEventModal(eventId = null) {
    const existing = eventId ? getEvent(eventId) : null;
    const titleText = existing ? 'Edit Event' : 'Add New Event';

    openModal(
      titleText,
      `
      <form id="event-form" class="form-grid" novalidate>
        <div class="form-group">
          <label class="form-label" for="evt-title">Event Title <span class="required-star">*</span></label>
          <input id="evt-title" class="form-control" type="text" placeholder="e.g., Spring Robotics Showcase" value="${escapeHtml(existing ? existing.title : '')}" />
          <span class="form-error" id="evt-title-err"></span>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="evt-date">Event Date <span class="required-star">*</span></label>
            <input id="evt-date" class="form-control" type="date" value="${escapeHtml(existing ? existing.date : '')}" />
            <span class="form-error" id="evt-date-err"></span>
          </div>

          <div class="form-group">
            <label class="form-label" for="evt-location">Location <span class="required-star">*</span></label>
            <input id="evt-location" class="form-control" type="text" placeholder="e.g., Student Center Hall A" value="${escapeHtml(existing ? existing.location : '')}" />
            <span class="form-error" id="evt-location-err"></span>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="evt-desc">Description</label>
          <textarea id="evt-desc" class="form-control" rows="3" placeholder="Brief summary, agenda, or target audience...">${escapeHtml(existing ? existing.description : '')}</textarea>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" id="evt-cancel-btn">Cancel</button>
          <button type="submit" class="btn btn-primary">${existing ? 'Save Changes' : 'Create Event'}</button>
        </div>
      </form>
      `
    );

    document.getElementById('evt-cancel-btn').addEventListener('click', closeModal);
    document.getElementById('event-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const titleInput = document.getElementById('evt-title');
      const dateInput = document.getElementById('evt-date');
      const locInput = document.getElementById('evt-location');
      const descInput = document.getElementById('evt-desc');

      const v1 = validateField(titleInput, document.getElementById('evt-title-err'), 'Please enter an event title.');
      const v2 = validateField(dateInput, document.getElementById('evt-date-err'), 'Please choose an event date.');
      const v3 = validateField(locInput, document.getElementById('evt-location-err'), 'Please enter a venue or location.');

      if (!v1 || !v2 || !v3) {
        showToast('Please fill in all required event fields.', 'error');
        return;
      }

      const payload = {
        title: titleInput.value.trim(),
        date: dateInput.value,
        location: locInput.value.trim(),
        description: descInput.value.trim(),
      };

      if (existing) {
        Object.assign(existing, payload);
        logActivity(`Updated event "${existing.title}".`, 'indigo');
        showToast('Event updated successfully.', 'success');
      } else {
        const newEvent = { id: generateId('evt'), ...payload };
        state.events.push(newEvent);
        logActivity(`Scheduled new event "${newEvent.title}".`, 'indigo');
        showToast('Event created successfully.', 'success');
      }

      saveState();
      closeModal();
      renderAll();
    });
  }

  function deleteEvent(eventId) {
    const evt = getEvent(eventId);
    if (!evt) return;
    const linkedTasks = state.tasks.filter((t) => t.eventId === eventId);

    openConfirmModal({
      title: 'Delete Event',
      message:
        linkedTasks.length > 0
          ? `Are you sure you want to delete "${evt.title}"? Its ${linkedTasks.length} linked task(s) will remain on your board as General Club Tasks.`
          : `Are you sure you want to delete "${evt.title}"? This action cannot be undone.`,
      confirmLabel: 'Delete Event',
      onConfirm: () => {
        state.events = state.events.filter((e) => e.id !== eventId);
        state.tasks.forEach((t) => {
          if (t.eventId === eventId) t.eventId = '';
        });
        logActivity(`Deleted event "${evt.title}".`, 'danger');
        saveState();
        renderAll();
        showToast('Event deleted.', 'info');
      },
    });
  }

  // --------------------------------------------------------------------------
  // Modals: Task Create / Edit
  // --------------------------------------------------------------------------

  function openTaskModal(taskId = null) {
    if (state.members.length === 0) {
      showToast('Add at least one team member in Team view before managing tasks.', 'error');
      return;
    }
    const existing = taskId ? getTask(taskId) : null;
    const titleText = existing ? 'Edit Task' : 'Create New Task';

    const memberOptions = [
      `<option value="">Select team member...</option>`,
      ...state.members.map(
        (m) =>
          `<option value="${escapeHtml(m.id)}" ${existing && existing.assigneeId === m.id ? 'selected' : ''}>${escapeHtml(m.name)} (${escapeHtml(m.role)})</option>`
      ),
    ].join('');

    const eventOptions = [
      `<option value="">General Club Task (No specific event)</option>`,
      ...state.events
        .slice()
        .sort((a, b) => a.date.localeCompare(b.date))
        .map(
          (ev) =>
            `<option value="${escapeHtml(ev.id)}" ${existing && existing.eventId === ev.id ? 'selected' : ''}>${escapeHtml(ev.title)} (${escapeHtml(formatDisplayDate(ev.date))})</option>`
        ),
    ].join('');

    const statusOptions = TASK_STATUSES.map(
      (st) => `<option value="${st}" ${existing && existing.status === st ? 'selected' : ''}>${st}</option>`
    ).join('');

    openModal(
      titleText,
      `
      <form id="task-form" class="form-grid" novalidate>
        <div class="form-group">
          <label class="form-label" for="tsk-title">Task Title <span class="required-star">*</span></label>
          <input id="tsk-title" class="form-control" type="text" placeholder="e.g., Book projector and microphones" value="${escapeHtml(existing ? existing.title : '')}" />
          <span class="form-error" id="tsk-title-err"></span>
        </div>

        <div class="form-group">
          <label class="form-label" for="tsk-desc">Description</label>
          <textarea id="tsk-desc" class="form-control" rows="2" placeholder="Deliverables, notes, or checklist details...">${escapeHtml(existing ? existing.description : '')}</textarea>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="tsk-assignee">Assign To <span class="required-star">*</span></label>
            <select id="tsk-assignee" class="form-control">${memberOptions}</select>
            <span class="form-error" id="tsk-assignee-err"></span>
          </div>

          <div class="form-group">
            <label class="form-label" for="tsk-deadline">Deadline <span class="required-star">*</span></label>
            <input id="tsk-deadline" class="form-control" type="date" value="${escapeHtml(existing ? existing.deadline : addDaysISO(5))}" />
            <span class="form-error" id="tsk-deadline-err"></span>
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="tsk-event">Connected Event</label>
            <select id="tsk-event" class="form-control">${eventOptions}</select>
          </div>

          <div class="form-group">
            <label class="form-label" for="tsk-status">Status</label>
            <select id="tsk-status" class="form-control">${statusOptions}</select>
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" id="tsk-cancel-btn">Cancel</button>
          <button type="submit" class="btn btn-primary">${existing ? 'Save Task' : 'Create Task'}</button>
        </div>
      </form>
      `
    );

    document.getElementById('tsk-cancel-btn').addEventListener('click', closeModal);
    document.getElementById('task-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const titleInput = document.getElementById('tsk-title');
      const descInput = document.getElementById('tsk-desc');
      const assigneeInput = document.getElementById('tsk-assignee');
      const deadlineInput = document.getElementById('tsk-deadline');
      const eventInput = document.getElementById('tsk-event');
      const statusInput = document.getElementById('tsk-status');

      const v1 = validateField(titleInput, document.getElementById('tsk-title-err'), 'Please enter a task title.');
      const v2 = validateField(assigneeInput, document.getElementById('tsk-assignee-err'), 'Please assign this task to a team member.');
      const v3 = validateField(deadlineInput, document.getElementById('tsk-deadline-err'), 'Please set a task deadline.');

      if (!v1 || !v2 || !v3) {
        showToast('Please complete all required task fields.', 'error');
        return;
      }

      const payload = {
        title: titleInput.value.trim(),
        description: descInput.value.trim(),
        assigneeId: assigneeInput.value,
        deadline: deadlineInput.value,
        eventId: eventInput.value,
        status: statusInput.value,
      };

      const member = getMember(payload.assigneeId);
      const actorName = member ? member.name : 'Team';

      if (existing) {
        const prevStatus = existing.status;
        Object.assign(existing, payload);
        if (prevStatus !== existing.status && existing.status === 'Completed') {
          logActivity(`${actorName} completed task "${existing.title}".`, 'success');
        } else {
          logActivity(`Updated task "${existing.title}" (${existing.status}).`, 'info');
        }
        showToast('Task updated successfully.', 'success');
      } else {
        const newTask = { id: generateId('tsk'), ...payload };
        state.tasks.unshift(newTask);
        logActivity(`Assigned "${newTask.title}" to ${actorName}.`, 'info');
        showToast('Task created successfully.', 'success');
      }

      saveState();
      closeModal();
      renderAll();
    });
  }

  function updateTaskStatus(taskId, newStatus) {
    const task = getTask(taskId);
    if (!task || !TASK_STATUSES.includes(newStatus) || task.status === newStatus) return;

    task.status = newStatus;
    const member = getMember(task.assigneeId);
    const actor = member ? member.name : 'Team';

    if (newStatus === 'Completed') {
      logActivity(`${actor} completed "${task.title}".`, 'success');
    } else if (newStatus === 'Blocked') {
      logActivity(`Task "${task.title}" was marked Blocked.`, 'danger');
    } else {
      logActivity(`Moved "${task.title}" to ${newStatus}.`, 'info');
    }

    saveState();
    renderAll();
    showToast(`Task marked as ${newStatus}.`, 'success');
  }

  function deleteTask(taskId) {
    const task = getTask(taskId);
    if (!task) return;
    const linkedBlockers = state.blockers.filter((b) => b.taskId === taskId);

    openConfirmModal({
      title: 'Delete Task',
      message:
        linkedBlockers.length > 0
          ? `Delete "${task.title}"? This will also remove ${linkedBlockers.length} blocker(s) linked to this task.`
          : `Are you sure you want to delete "${task.title}"?`,
      confirmLabel: 'Delete Task',
      onConfirm: () => {
        state.tasks = state.tasks.filter((t) => t.id !== taskId);
        state.blockers = state.blockers.filter((b) => b.taskId !== taskId);
        logActivity(`Deleted task "${task.title}".`, 'danger');
        saveState();
        renderAll();
        showToast('Task deleted.', 'info');
      },
    });
  }

  // --------------------------------------------------------------------------
  // Modals: Blocker Reporting & Resolution
  // --------------------------------------------------------------------------

  function openBlockerModal() {
    if (state.tasks.length === 0) {
      showToast('Create at least one task before reporting a blocker.', 'error');
      return;
    }
    if (state.members.length === 0) {
      showToast('Add at least one team member before reporting a blocker.', 'error');
      return;
    }

    const taskOptions = [
      `<option value="">Select affected task...</option>`,
      ...state.tasks.map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.title)} (${escapeHtml(t.status)})</option>`),
    ].join('');

    const memberOptions = [
      `<option value="">Select team member...</option>`,
      ...state.members.map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)} (${escapeHtml(m.role)})</option>`),
    ].join('');

    openModal(
      'Report Blocker',
      `
      <form id="blocker-form" class="form-grid" novalidate>
        <div class="form-group">
          <label class="form-label" for="blk-task">Linked Task <span class="required-star">*</span></label>
          <select id="blk-task" class="form-control">${taskOptions}</select>
          <span class="form-error" id="blk-task-err"></span>
        </div>

        <div class="form-group">
          <label class="form-label" for="blk-reporter">Reported By <span class="required-star">*</span></label>
          <select id="blk-reporter" class="form-control">${memberOptions}</select>
          <span class="form-error" id="blk-reporter-err"></span>
        </div>

        <div class="form-group">
          <label class="form-label" for="blk-desc">Blocker Description <span class="required-star">*</span></label>
          <textarea id="blk-desc" class="form-control" rows="3" placeholder="Explain what is blocking progress and what approval or resource is needed..."></textarea>
          <span class="form-error" id="blk-desc-err"></span>
        </div>

        <label class="form-checkbox-row">
          <input id="blk-mark-task" type="checkbox" checked />
          <span>Automatically mark the linked task status as <strong>Blocked</strong></span>
        </label>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" id="blk-cancel-btn">Cancel</button>
          <button type="submit" class="btn btn-danger">Submit Blocker</button>
        </div>
      </form>
      `
    );

    document.getElementById('blk-cancel-btn').addEventListener('click', closeModal);
    document.getElementById('blocker-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const taskInput = document.getElementById('blk-task');
      const reporterInput = document.getElementById('blk-reporter');
      const descInput = document.getElementById('blk-desc');
      const markTaskBlocked = document.getElementById('blk-mark-task').checked;

      const v1 = validateField(taskInput, document.getElementById('blk-task-err'), 'Please link this blocker to a task.');
      const v2 = validateField(reporterInput, document.getElementById('blk-reporter-err'), 'Please select who is reporting this blocker.');
      const v3 = validateField(descInput, document.getElementById('blk-desc-err'), 'Please describe the blocker.');

      if (!v1 || !v2 || !v3) {
        showToast('Please complete all required blocker fields.', 'error');
        return;
      }

      const newBlocker = {
        id: generateId('blk'),
        taskId: taskInput.value,
        reportedById: reporterInput.value,
        description: descInput.value.trim(),
        resolved: false,
        createdAt: Date.now(),
      };

      state.blockers.unshift(newBlocker);

      const linkedTask = getTask(newBlocker.taskId);
      if (markTaskBlocked && linkedTask) {
        linkedTask.status = 'Blocked';
      }

      const reporter = getMember(newBlocker.reportedById);
      const reporterName = reporter ? reporter.name : 'Team member';
      const taskTitle = linkedTask ? linkedTask.title : 'a task';

      logActivity(`${reporterName} reported a blocker on "${taskTitle}".`, 'danger');
      saveState();
      closeModal();
      renderAll();
      showToast('Blocker recorded and flagged on dashboard.', 'success');
    });
  }

  function resolveBlocker(blockerId) {
    const blocker = state.blockers.find((b) => b.id === blockerId);
    if (!blocker || blocker.resolved) return;

    blocker.resolved = true;
    const linkedTask = getTask(blocker.taskId);

    // If linked task was Blocked and has no other unresolved blockers, move it back to In Progress
    let taskUnblocked = false;
    if (linkedTask && linkedTask.status === 'Blocked') {
      const otherOpen = state.blockers.some((b) => b.taskId === linkedTask.id && !b.resolved);
      if (!otherOpen) {
        linkedTask.status = 'In Progress';
        taskUnblocked = true;
      }
    }

    const taskLabel = linkedTask ? `"${linkedTask.title}"` : 'linked task';
    logActivity(
      taskUnblocked
        ? `Resolved blocker on ${taskLabel} and moved task back to In Progress.`
        : `Resolved blocker on ${taskLabel}.`,
      'success'
    );

    saveState();
    renderAll();
    showToast(
      taskUnblocked ? 'Blocker resolved & task moved to In Progress.' : 'Blocker marked as resolved.',
      'success'
    );
  }

  function deleteBlocker(blockerId) {
    const blocker = state.blockers.find((b) => b.id === blockerId);
    if (!blocker) return;

    openConfirmModal({
      title: 'Remove Blocker Record',
      message: 'Remove this blocker entry from the log?',
      confirmLabel: 'Remove',
      onConfirm: () => {
        state.blockers = state.blockers.filter((b) => b.id !== blockerId);
        saveState();
        renderAll();
        showToast('Blocker removed.', 'info');
      },
    });
  }

  // --------------------------------------------------------------------------
  // Modals: Team Member Create / Edit / Delete
  // --------------------------------------------------------------------------

  function openMemberModal(memberId = null) {
    const existing = memberId ? getMember(memberId) : null;
    openModal(
      existing ? 'Edit Team Member' : 'Add Team Member',
      `
      <form id="member-form" class="form-grid" novalidate>
        <div class="form-group">
          <label class="form-label" for="mem-name">Full Name <span class="required-star">*</span></label>
          <input id="mem-name" class="form-control" type="text" placeholder="e.g., Jordan Alvarez" value="${escapeHtml(existing ? existing.name : '')}" />
          <span class="form-error" id="mem-name-err"></span>
        </div>

        <div class="form-group">
          <label class="form-label" for="mem-role">Club Role <span class="required-star">*</span></label>
          <input id="mem-role" class="form-control" type="text" placeholder="e.g., Logistics Coordinator" value="${escapeHtml(existing ? existing.role : '')}" />
          <span class="form-error" id="mem-role-err"></span>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" id="mem-cancel-btn">Cancel</button>
          <button type="submit" class="btn btn-primary">${existing ? 'Save Changes' : 'Add Member'}</button>
        </div>
      </form>
      `
    );

    document.getElementById('mem-cancel-btn').addEventListener('click', closeModal);
    document.getElementById('member-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('mem-name');
      const roleInput = document.getElementById('mem-role');

      const v1 = validateField(nameInput, document.getElementById('mem-name-err'), 'Please enter the member name.');
      const v2 = validateField(roleInput, document.getElementById('mem-role-err'), 'Please enter their club role.');

      if (!v1 || !v2) {
        showToast('Please fill in member name and role.', 'error');
        return;
      }

      if (existing) {
        existing.name = nameInput.value.trim();
        existing.role = roleInput.value.trim();
        logActivity(`Updated team member ${existing.name} (${existing.role}).`, 'info');
        showToast('Team member updated.', 'success');
      } else {
        const newMember = {
          id: generateId('mem'),
          name: nameInput.value.trim(),
          role: roleInput.value.trim(),
        };
        state.members.push(newMember);
        logActivity(`Added ${newMember.name} as ${newMember.role}.`, 'indigo');
        showToast(`${newMember.name} joined the team.`, 'success');
      }

      saveState();
      closeModal();
      renderAll();
    });
  }

  function deleteMember(memberId) {
    const member = getMember(memberId);
    if (!member) return;
    const assignedCount = state.tasks.filter((t) => t.assigneeId === memberId).length;

    openConfirmModal({
      title: 'Remove Team Member',
      message:
        assignedCount > 0
          ? `Remove ${member.name}? Their ${assignedCount} assigned task(s) will become Unassigned.`
          : `Remove ${member.name} from the club roster?`,
      confirmLabel: 'Remove Member',
      onConfirm: () => {
        state.members = state.members.filter((m) => m.id !== memberId);
        state.tasks.forEach((t) => {
          if (t.assigneeId === memberId) t.assigneeId = '';
        });
        logActivity(`Removed ${member.name} from the team roster.`, 'danger');
        saveState();
        renderAll();
        showToast('Team member removed.', 'info');
      },
    });
  }

  // --------------------------------------------------------------------------
  // Reset Demo Data
  // --------------------------------------------------------------------------

  function handleResetDemoData() {
    openConfirmModal({
      title: 'Reset Demo Data',
      message:
        'Restore the default college club demo events, tasks, blockers, and team roster? Any custom changes saved in this browser will be replaced.',
      confirmLabel: 'Reset Demo Data',
      confirmClass: 'btn-danger',
      onConfirm: () => {
        state = createDemoData();
        ui.taskSearch = '';
        const searchInput = document.getElementById('task-search-input');
        if (searchInput) searchInput.value = '';
        logActivity('Demo workspace data was restored.', 'indigo');
        saveState();
        renderAll();
        showToast('Demo data restored successfully.', 'success');
      },
    });
  }

  // --------------------------------------------------------------------------
  // Rendering: Sidebar Badges & Dashboard
  // --------------------------------------------------------------------------

  function renderSidebarMetrics(metrics) {
    document.getElementById('nav-badge-events').textContent = metrics.totalEvents;
    document.getElementById('nav-badge-tasks').textContent = metrics.totalTasks;

    const blockerBadge = document.getElementById('nav-badge-blockers');
    blockerBadge.textContent = metrics.unresolvedBlockersCount;
    blockerBadge.classList.toggle('is-zero', metrics.unresolvedBlockersCount === 0);

    document.getElementById('nav-badge-team').textContent = state.members.length;
    document.getElementById('sidebar-progress-pct').textContent = `${metrics.progressPct}%`;
    document.getElementById('sidebar-progress-fill').style.width = `${metrics.progressPct}%`;
  }

  function renderDashboard(metrics) {
    // KPI Cards
    document.getElementById('kpi-total-events').textContent = metrics.totalEvents;
    document.getElementById('kpi-events-meta').textContent = `${metrics.upcomingEventsCount} upcoming`;

    document.getElementById('kpi-total-tasks').textContent = metrics.totalTasks;
    document.getElementById('kpi-tasks-meta').textContent = `${metrics.inProgressTasks} in progress, ${metrics.blockedTasks} blocked`;

    document.getElementById('kpi-completed-tasks').textContent = metrics.completedTasks;
    document.getElementById('kpi-completed-meta').textContent =
      metrics.totalTasks > 0 ? `${metrics.progressPct}% of all tasks` : 'No tasks yet';

    document.getElementById('kpi-pending-tasks').textContent = metrics.pendingTasks;
    document.getElementById('kpi-pending-meta').textContent =
      metrics.blockedTasks > 0 ? `${metrics.blockedTasks} blocked needing help` : 'Awaiting start';

    document.getElementById('kpi-progress-pct').textContent = `${metrics.progressPct}%`;
    document.getElementById('kpi-progress-fill').style.width = `${metrics.progressPct}%`;

    // Upcoming Events Panel
    const today = getTodayISO();
    const upcomingEvents = state.events
      .filter((e) => e.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 4);

    const upcomingContainer = document.getElementById('dashboard-upcoming-events');
    if (upcomingEvents.length === 0) {
      upcomingContainer.innerHTML = renderEmptyState(
        'No upcoming events',
        'Schedule your next workshop, meeting, or hackathon.',
        true
      );
    } else {
      upcomingContainer.innerHTML = `<div class="compact-list">${upcomingEvents
        .map((ev) => {
          const { month, day } = getMonthDay(ev.date);
          const evTasks = state.tasks.filter((t) => t.eventId === ev.id);
          const evDone = evTasks.filter((t) => t.status === 'Completed').length;
          return `
            <div class="compact-item">
              <div class="date-pill">
                <span class="date-pill-month">${escapeHtml(month)}</span>
                <span class="date-pill-day">${escapeHtml(day)}</span>
              </div>
              <div class="compact-item-main">
                <div class="compact-item-title">${escapeHtml(ev.title)}</div>
                <div class="compact-item-sub">
                  <span>${escapeHtml(ev.location)}</span>
                  <span>${evDone}/${evTasks.length} tasks done</span>
                </div>
              </div>
              <span class="badge ${ev.date === today ? 'badge-today' : 'badge-upcoming'}">${ev.date === today ? 'Today' : 'Upcoming'}</span>
            </div>
          `;
        })
        .join('')}</div>`;
    }

    // Task Status Overview Panel
    const overviewContainer = document.getElementById('dashboard-task-overview');
    if (metrics.totalTasks === 0) {
      overviewContainer.innerHTML = renderEmptyState(
        'No tasks tracked yet',
        'Create tasks to visualize workflow distribution.',
        true
      );
    } else {
      const pct = (count) => Math.round((count / metrics.totalTasks) * 100);
      const rows = [
        { label: 'Completed', count: metrics.completedTasks, color: '#10b981', barClass: 'seg-completed' },
        { label: 'In Progress', count: metrics.inProgressTasks, color: '#3b82f6', barClass: 'seg-progress' },
        { label: 'Pending', count: metrics.pendingTasks, color: '#f59e0b', barClass: 'seg-pending' },
        { label: 'Blocked', count: metrics.blockedTasks, color: '#ef4444', barClass: 'seg-blocked' },
      ];

      overviewContainer.innerHTML = `
        <div class="status-overview">
          <div class="segmented-bar" aria-label="Task status proportion bar">
            ${rows
              .filter((r) => r.count > 0)
              .map((r) => `<div class="seg-bar-part ${r.barClass}" style="width: ${(r.count / metrics.totalTasks) * 100}%;" title="${r.label}: ${r.count}"></div>`)
              .join('')}
          </div>
          <div class="status-rows">
            ${rows
              .map(
                (r) => `
              <div class="status-row">
                <span class="status-row-label">
                  <span class="status-dot" style="background: ${r.color};"></span>
                  ${r.label}
                </span>
                <div class="status-row-bar">
                  <div class="status-row-fill" style="width: ${pct(r.count)}%; background: ${r.color};"></div>
                </div>
                <span class="status-row-count">${r.count} (${pct(r.count)}%)</span>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    // Active Blockers Panel
    const openBlockers = state.blockers.filter((b) => !b.resolved).slice(0, 4);
    const activeBlockersContainer = document.getElementById('dashboard-active-blockers');
    if (openBlockers.length === 0) {
      activeBlockersContainer.innerHTML = renderEmptyState(
        'All clear — zero active blockers',
        'No unresolved bottlenecks are holding back your team.',
        true
      );
    } else {
      activeBlockersContainer.innerHTML = `<div class="compact-list">${openBlockers
        .map((blk) => {
          const task = getTask(blk.taskId);
          const reporter = getMember(blk.reportedById);
          return `
            <div class="compact-item">
              <div class="compact-item-main">
                <div class="compact-item-title">${escapeHtml(blk.description)}</div>
                <div class="compact-item-sub">
                  <span>Task: <strong>${escapeHtml(task ? task.title : 'Removed task')}</strong></span>
                  <span>By ${escapeHtml(reporter ? reporter.name : 'Unknown')}</span>
                </div>
              </div>
              <button class="btn btn-emerald btn-sm" type="button" data-resolve-blocker="${escapeHtml(blk.id)}">Resolve</button>
            </div>
          `;
        })
        .join('')}</div>`;
    }

    // Recent Activity Panel
    const recentContainer = document.getElementById('dashboard-recent-activity');
    const recent = state.activities.slice(0, 6);
    if (recent.length === 0) {
      recentContainer.innerHTML = renderEmptyState(
        'No recent activity',
        'Actions across events, tasks, and blockers appear here.',
        true
      );
    } else {
      recentContainer.innerHTML = `<div class="activity-list">${recent
        .map((act) => {
          const dotType = ['info', 'success', 'danger', 'indigo'].includes(act.type) ? act.type : 'info';
          return `
            <div class="activity-item">
              <div class="activity-dot activity-dot-${dotType}" aria-hidden="true">
                ${getActivityIcon(dotType)}
              </div>
              <div class="activity-body">
                <div class="activity-text">${escapeHtml(act.text)}</div>
                <div class="activity-time">${escapeHtml(formatRelativeTime(act.timestamp))}</div>
              </div>
            </div>
          `;
        })
        .join('')}</div>`;
    }
  }

  function getActivityIcon(type) {
    if (type === 'success') {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
    }
    if (type === 'danger') {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line><circle cx="12" cy="12" r="10"></circle></svg>`;
    }
    if (type === 'indigo') {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line></svg>`;
    }
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polyline points="12 8 12 12 15 14"></polyline></svg>`;
  }

  // --------------------------------------------------------------------------
  // Rendering: Events View
  // --------------------------------------------------------------------------

  function renderEventCard(ev) {
    const timing = getEventTiming(ev.date);
    const badgeClass = timing === 'today' ? 'badge-today' : timing === 'upcoming' ? 'badge-upcoming' : 'badge-past';
    const badgeLabel = timing === 'today' ? 'Today' : timing === 'upcoming' ? 'Upcoming' : 'Past';

    const linkedTasks = state.tasks.filter((t) => t.eventId === ev.id);
    const doneTasks = linkedTasks.filter((t) => t.status === 'Completed').length;

    return `
      <article class="event-card ${timing === 'past' ? 'is-past' : ''}">
        <div class="event-card-top">
          <div>
            <span class="badge ${badgeClass}">${badgeLabel}</span>
            <h3 class="event-card-title">${escapeHtml(ev.title)}</h3>
          </div>
          <div class="card-actions">
            <button class="icon-btn" type="button" data-edit-event="${escapeHtml(ev.id)}" title="Edit event" aria-label="Edit event ${escapeHtml(ev.title)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button class="icon-btn icon-btn-danger" type="button" data-delete-event="${escapeHtml(ev.id)}" title="Delete event" aria-label="Delete event ${escapeHtml(ev.title)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>
            </button>
          </div>
        </div>

        <p class="event-card-desc">${escapeHtml(ev.description || 'No description provided.')}</p>

        <div class="event-meta-list">
          <div class="event-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            <span>${escapeHtml(formatDisplayDate(ev.date))}</span>
          </div>
          <div class="event-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            <span>${escapeHtml(ev.location)}</span>
          </div>
        </div>

        <div class="event-card-footer">
          <span class="event-tasks-pill">${doneTasks}/${linkedTasks.length} linked tasks completed</span>
        </div>
      </article>
    `;
  }

  function renderEventsView() {
    const container = document.getElementById('events-container');
    const today = getTodayISO();

    const upcoming = state.events
      .filter((e) => e.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date));
    const past = state.events
      .filter((e) => e.date < today)
      .sort((a, b) => b.date.localeCompare(a.date));

    if (state.events.length === 0) {
      container.innerHTML = renderEmptyState(
        'No events scheduled yet',
        'Click "Add Event" to plan your first club meeting, workshop, or showcase.'
      );
      return;
    }

    if (ui.eventFilter === 'upcoming') {
      container.innerHTML =
        upcoming.length > 0
          ? `<div class="cards-grid">${upcoming.map(renderEventCard).join('')}</div>`
          : renderEmptyState('No upcoming events', 'All scheduled events are in the past. Add a new upcoming event!');
      return;
    }

    if (ui.eventFilter === 'past') {
      container.innerHTML =
        past.length > 0
          ? `<div class="cards-grid">${past.map(renderEventCard).join('')}</div>`
          : renderEmptyState('No past events', 'Completed events from earlier dates will appear here.');
      return;
    }

    // "all": show Upcoming and Past clearly separated
    let html = '';
    if (upcoming.length > 0) {
      html += `
        <div class="events-section-group">
          <h3 class="section-heading">Upcoming Events <span class="section-count">${upcoming.length}</span></h3>
          <div class="cards-grid">${upcoming.map(renderEventCard).join('')}</div>
        </div>
      `;
    }
    if (past.length > 0) {
      html += `
        <div class="events-section-group">
          <h3 class="section-heading">Past Events <span class="section-count">${past.length}</span></h3>
          <div class="cards-grid">${past.map(renderEventCard).join('')}</div>
        </div>
      `;
    }
    container.innerHTML = html;
  }

  // --------------------------------------------------------------------------
  // Rendering: Tasks View
  // --------------------------------------------------------------------------

  function statusClassSlug(status) {
    return status.toLowerCase().replace(/\s+/g, '-');
  }

  function renderTasksView() {
    const container = document.getElementById('tasks-container');
    const query = ui.taskSearch.trim().toLowerCase();
    const today = getTodayISO();

    const filtered = state.tasks.filter((task) => {
      const matchesStatus = ui.taskFilter === 'all' || task.status === ui.taskFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      const member = getMember(task.assigneeId);
      const evt = getEvent(task.eventId);
      const haystack = `${task.title} ${task.description} ${member ? member.name : ''} ${evt ? evt.title : ''}`.toLowerCase();
      return haystack.includes(query);
    });

    if (filtered.length === 0) {
      const emptyTitle =
        state.tasks.length === 0 ? 'No tasks yet' : 'No tasks match your filter';
      const emptyMsg =
        state.tasks.length === 0
          ? 'Create your first task and assign it to a team member.'
          : 'Try choosing another status filter or clearing your search query.';
      container.innerHTML = renderEmptyState(emptyTitle, emptyMsg);
      return;
    }

    const rowsHtml = filtered
      .map((task) => {
        const member = getMember(task.assigneeId);
        const evt = getEvent(task.eventId);
        const isOverdue = task.deadline && task.deadline < today && task.status !== 'Completed';
        const statusSlug = statusClassSlug(task.status);

        const statusOptions = TASK_STATUSES.map(
          (st) => `<option value="${st}" ${task.status === st ? 'selected' : ''}>${st}</option>`
        ).join('');

        return `
          <tr>
            <td class="task-title-cell">
              <span class="task-title-text ${task.status === 'Completed' ? 'is-done' : ''}">${escapeHtml(task.title)}</span>
              ${task.description ? `<div class="task-desc-text">${escapeHtml(task.description)}</div>` : ''}
            </td>
            <td data-label="Assignee">
              ${
                member
                  ? `<div class="assignee-chip">
                      <span class="avatar-circle">${escapeHtml(getInitials(member.name))}</span>
                      <span>${escapeHtml(member.name)}</span>
                    </div>`
                  : `<span style="color: var(--text-muted);">Unassigned</span>`
              }
            </td>
            <td data-label="Event">
              <span>${escapeHtml(evt ? evt.title : 'General Club Task')}</span>
            </td>
            <td data-label="Deadline" class="deadline-cell ${isOverdue ? 'deadline-overdue' : ''}">
              <span>
                ${escapeHtml(formatDisplayDate(task.deadline))}
                ${isOverdue ? `<span class="badge badge-overdue" style="margin-left:6px;">Overdue</span>` : ''}
              </span>
            </td>
            <td data-label="Status">
              <select
                class="inline-status-select status-${statusSlug}"
                data-task-status-select="${escapeHtml(task.id)}"
                aria-label="Change status for ${escapeHtml(task.title)}"
              >
                ${statusOptions}
              </select>
            </td>
            <td data-label="Actions">
              <div class="card-actions">
                <button class="icon-btn" type="button" data-edit-task="${escapeHtml(task.id)}" title="Edit task" aria-label="Edit task ${escapeHtml(task.title)}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button class="icon-btn icon-btn-danger" type="button" data-delete-task="${escapeHtml(task.id)}" title="Delete task" aria-label="Delete task ${escapeHtml(task.title)}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="tasks-card-wrapper">
        <table class="tasks-table">
          <thead>
            <tr>
              <th>Task</th>
              <th>Assignee</th>
              <th>Event</th>
              <th>Deadline</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // Rendering: Blockers View
  // --------------------------------------------------------------------------

  function renderBlockersView() {
    const container = document.getElementById('blockers-container');

    const filtered = state.blockers.filter((b) => {
      if (ui.blockerFilter === 'unresolved') return !b.resolved;
      if (ui.blockerFilter === 'resolved') return b.resolved;
      return true;
    });

    if (filtered.length === 0) {
      let title = 'No blockers reported';
      let msg = 'Team members can report issues here whenever a task gets stuck.';
      if (ui.blockerFilter === 'unresolved' && state.blockers.length > 0) {
        title = 'All blockers resolved!';
        msg = 'Every reported issue has been cleared. Switch to "Resolved" to view history.';
      } else if (ui.blockerFilter === 'resolved') {
        title = 'No resolved blockers yet';
        msg = 'Blockers marked as resolved will appear in this archive.';
      }
      container.innerHTML = renderEmptyState(title, msg);
      return;
    }

    container.innerHTML = `<div class="blockers-list">${filtered
      .map((blk) => {
        const task = getTask(blk.taskId);
        const reporter = getMember(blk.reportedById);
        const evt = task ? getEvent(task.eventId) : null;

        return `
          <article class="blocker-card ${blk.resolved ? 'is-resolved' : ''}">
            <div class="blocker-main">
              <div class="blocker-header-row">
                <span class="badge ${blk.resolved ? 'badge-completed' : 'badge-blocked'}">
                  ${blk.resolved ? 'Resolved' : 'Unresolved'}
                </span>
                ${
                  task
                    ? `<span class="badge badge-${statusClassSlug(task.status)}">Task: ${escapeHtml(task.status)}</span>`
                    : ''
                }
                <span style="font-size:12px; color:var(--text-muted);">${escapeHtml(formatRelativeTime(blk.createdAt))}</span>
              </div>

              <p class="blocker-desc">${escapeHtml(blk.description)}</p>

              <div class="blocker-meta">
                <span><strong>Linked Task:</strong> ${escapeHtml(task ? task.title : 'Deleted task')}</span>
                ${evt ? `<span><strong>Event:</strong> ${escapeHtml(evt.title)}</span>` : ''}
                <span><strong>Reported By:</strong> ${escapeHtml(reporter ? reporter.name : 'Unknown')}</span>
              </div>
            </div>

            <div class="blocker-actions">
              ${
                !blk.resolved
                  ? `<button class="btn btn-emerald btn-sm" type="button" data-resolve-blocker="${escapeHtml(blk.id)}">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      <span>Mark Resolved</span>
                    </button>`
                  : ''
              }
              <button class="icon-btn icon-btn-danger" type="button" data-delete-blocker="${escapeHtml(blk.id)}" title="Remove blocker record" aria-label="Remove blocker record">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>
              </button>
            </div>
          </article>
        `;
      })
      .join('')}</div>`;
  }

  // --------------------------------------------------------------------------
  // Rendering: Team View
  // --------------------------------------------------------------------------

  function renderTeamView() {
    const container = document.getElementById('team-container');
    document.getElementById('team-summary-text').textContent = `${state.members.length} team member${state.members.length === 1 ? '' : 's'}`;

    if (state.members.length === 0) {
      container.innerHTML = renderEmptyState(
        'No team members added',
        'Add club secretaries, team leads, and volunteers to assign tasks.'
      );
      return;
    }

    container.innerHTML = `<div class="cards-grid">${state.members
      .map((member) => {
        const assigned = state.tasks.filter((t) => t.assigneeId === member.id);
        const completedCount = assigned.filter((t) => t.status === 'Completed').length;
        const activeCount = assigned.length - completedCount;

        return `
          <article class="team-card">
            <div class="team-card-header">
              <div class="team-identity">
                <div class="avatar-circle avatar-lg">${escapeHtml(getInitials(member.name))}</div>
                <div>
                  <h3 class="team-name">${escapeHtml(member.name)}</h3>
                  <p class="team-role">${escapeHtml(member.role)}</p>
                </div>
              </div>
              <div class="card-actions">
                <button class="icon-btn" type="button" data-edit-member="${escapeHtml(member.id)}" title="Edit member" aria-label="Edit ${escapeHtml(member.name)}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button class="icon-btn icon-btn-danger" type="button" data-delete-member="${escapeHtml(member.id)}" title="Remove member" aria-label="Remove ${escapeHtml(member.name)}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>
                </button>
              </div>
            </div>

            <div class="team-stats-row">
              <div class="team-stat-box">
                <span class="team-stat-num">${assigned.length}</span>
                <span class="team-stat-label">Assigned</span>
              </div>
              <div class="team-stat-box">
                <span class="team-stat-num">${activeCount}</span>
                <span class="team-stat-label">Active</span>
              </div>
              <div class="team-stat-box">
                <span class="team-stat-num">${completedCount}</span>
                <span class="team-stat-label">Completed</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('')}</div>`;
  }

  // --------------------------------------------------------------------------
  // Shared Empty State Builder & Master Render
  // --------------------------------------------------------------------------

  function renderEmptyState(title, text, compact = false) {
    return `
      <div class="empty-state ${compact ? 'empty-state-compact' : ''}">
        <div class="empty-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="9" y1="9" x2="15" y2="9"></line>
            <line x1="9" y1="13" x2="15" y2="13"></line>
          </svg>
        </div>
        <h3 class="empty-title">${escapeHtml(title)}</h3>
        <p class="empty-text">${escapeHtml(text)}</p>
      </div>
    `;
  }

  function renderAll() {
    const metrics = computeMetrics();
    renderSidebarMetrics(metrics);
    renderDashboard(metrics);
    renderEventsView();
    renderTasksView();
    renderBlockersView();
    renderTeamView();
  }

  // --------------------------------------------------------------------------
  // Event Listeners & Delegation
  // --------------------------------------------------------------------------

  function initEvents() {
    // Sidebar navigation
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => setActiveView(btn.dataset.view));
    });

    // Dashboard "View all" shortcuts
    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => setActiveView(btn.dataset.goto));
    });

    // Mobile drawer controls
    openSidebarBtn.addEventListener('click', openSidebarDrawer);
    closeSidebarBtn.addEventListener('click', closeSidebarDrawer);
    sidebarBackdrop.addEventListener('click', closeSidebarDrawer);

    // Topbar Primary Action adapts to current view
    primaryActionBtn.addEventListener('click', () => {
      switch (ui.activeView) {
        case 'events':
          openEventModal();
          break;
        case 'blockers':
          openBlockerModal();
          break;
        case 'team':
          openMemberModal();
          break;
        case 'tasks':
        case 'dashboard':
        default:
          openTaskModal();
          break;
      }
    });

    quickReportBlockerBtn.addEventListener('click', openBlockerModal);
    resetDemoBtn.addEventListener('click', handleResetDemoData);

    // View-specific create buttons
    document.getElementById('add-event-btn').addEventListener('click', () => openEventModal());
    document.getElementById('add-task-btn').addEventListener('click', () => openTaskModal());
    document.getElementById('add-blocker-btn').addEventListener('click', () => openBlockerModal());
    document.getElementById('add-member-btn').addEventListener('click', () => openMemberModal());

    // Event filter tabs
    document.querySelectorAll('[data-event-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.eventFilter = btn.dataset.eventFilter;
        document.querySelectorAll('[data-event-filter]').forEach((b) => b.classList.toggle('active', b === btn));
        renderEventsView();
      });
    });

    // Task status filter pills
    document.querySelectorAll('[data-task-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.taskFilter = btn.dataset.taskFilter;
        document.querySelectorAll('[data-task-filter]').forEach((b) => b.classList.toggle('active', b === btn));
        renderTasksView();
      });
    });

    // Task search input
    document.getElementById('task-search-input').addEventListener('input', (e) => {
      ui.taskSearch = e.target.value;
      renderTasksView();
    });

    // Blocker filter tabs
    document.querySelectorAll('[data-blocker-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.blockerFilter = btn.dataset.blockerFilter;
        document.querySelectorAll('[data-blocker-filter]').forEach((b) => b.classList.toggle('active', b === btn));
        renderBlockersView();
      });
    });

    // Delegated click handlers inside main content
    document.querySelector('.content-area').addEventListener('click', (e) => {
      const editEventBtn = e.target.closest('[data-edit-event]');
      if (editEventBtn) return openEventModal(editEventBtn.dataset.editEvent);

      const delEventBtn = e.target.closest('[data-delete-event]');
      if (delEventBtn) return deleteEvent(delEventBtn.dataset.deleteEvent);

      const editTaskBtn = e.target.closest('[data-edit-task]');
      if (editTaskBtn) return openTaskModal(editTaskBtn.dataset.editTask);

      const delTaskBtn = e.target.closest('[data-delete-task]');
      if (delTaskBtn) return deleteTask(delTaskBtn.dataset.deleteTask);

      const resolveBtn = e.target.closest('[data-resolve-blocker]');
      if (resolveBtn) return resolveBlocker(resolveBtn.dataset.resolveBlocker);

      const delBlockerBtn = e.target.closest('[data-delete-blocker]');
      if (delBlockerBtn) return deleteBlocker(delBlockerBtn.dataset.deleteBlocker);

      const editMemberBtn = e.target.closest('[data-edit-member]');
      if (editMemberBtn) return openMemberModal(editMemberBtn.dataset.editMember);

      const delMemberBtn = e.target.closest('[data-delete-member]');
      if (delMemberBtn) return deleteMember(delMemberBtn.dataset.deleteMember);
    });

    // Delegated change handler for inline task status dropdown
    document.getElementById('tasks-container').addEventListener('change', (e) => {
      const select = e.target.closest('[data-task-status-select]');
      if (select) {
        updateTaskStatus(select.dataset.taskStatusSelect, select.value);
      }
    });

    // Modal closing
    modalCloseBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (modalOverlay.classList.contains('open')) closeModal();
        if (sidebar.classList.contains('open')) closeSidebarDrawer();
      }
    });
  }

  // --------------------------------------------------------------------------
  // Initialize App
  // --------------------------------------------------------------------------

  initEvents();
  renderAll();
})();
