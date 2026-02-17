/* ============================================
   Planificator Nuntă AI - Frontend Application
   ============================================ */

// State Management
const state = {
  apiKey: localStorage.getItem('gemini_api_key') || '',
  chatHistory: [],
  checklist: JSON.parse(localStorage.getItem('wedding_checklist') || 'null'),
  budget: JSON.parse(localStorage.getItem('wedding_budget') || '{"total":0,"expenses":[]}'),
  guests: JSON.parse(localStorage.getItem('wedding_guests') || '[]'),
  currentFilter: 'all',
};

// Initialize default checklist if none exists
if (!state.checklist) {
  state.checklist = getDefaultChecklist();
  saveChecklist();
}

// ============================================
// Page Navigation
// ============================================

function switchPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item[data-page]').forEach(n => n.classList.remove('active'));

  document.getElementById(`page-${page}`).classList.add('active');
  document.querySelector(`.nav-item[data-page="${page}"]`).classList.add('active');

  // Close sidebar on mobile
  document.getElementById('sidebar').classList.remove('open');
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ============================================
// Settings
// ============================================

function openSettings() {
  document.getElementById('settingsModal').classList.add('active');
  document.getElementById('apiKeyInput').value = state.apiKey;
}

function closeSettings() {
  document.getElementById('settingsModal').classList.remove('active');
}

function saveSettings() {
  state.apiKey = document.getElementById('apiKeyInput').value.trim();
  localStorage.setItem('gemini_api_key', state.apiKey);
  closeSettings();
}

// Close modal on backdrop click
document.getElementById('settingsModal').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeSettings();
});

// ============================================
// Chat
// ============================================

function handleChatKeydown(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
}

async function sendMessage() {
  const input = document.getElementById('chatInput');
  const message = input.value.trim();
  if (!message) return;

  // Add user message
  addChatMessage('user', message);
  state.chatHistory.push({ role: 'user', content: message });
  input.value = '';
  input.style.height = 'auto';

  // Show typing indicator
  const typingEl = addTypingIndicator();

  // Disable send button
  const sendBtn = document.getElementById('sendBtn');
  sendBtn.disabled = true;

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        history: state.chatHistory.slice(0, -1),
        apiKey: state.apiKey,
      }),
    });

    const data = await response.json();

    // Remove typing indicator
    typingEl.remove();

    if (data.error) {
      addChatMessage('bot', data.error);
      if (data.error.includes('cheia API') || data.error.includes('API')) {
        setTimeout(() => openSettings(), 1000);
      }
    } else {
      const formatted = formatMarkdown(data.response);
      addChatMessage('bot', formatted, true);
      state.chatHistory.push({ role: 'assistant', content: data.response });
    }
  } catch (error) {
    typingEl.remove();
    addChatMessage('bot', 'A apărut o eroare de conexiune. Te rog să verifici dacă serverul rulează și încearcă din nou.');
  }

  sendBtn.disabled = false;
  scrollChatToBottom();
}

function addChatMessage(role, content, isHTML = false) {
  const container = document.getElementById('chatMessages');
  const msgEl = document.createElement('div');
  msgEl.className = `message ${role === 'user' ? 'user' : 'bot'}`;

  const avatar = role === 'user' ? '👤' : '💍';
  msgEl.innerHTML = `
    <div class="message-avatar">${avatar}</div>
    <div class="message-content">${isHTML ? content : `<p>${escapeHtml(content)}</p>`}</div>
  `;

  container.appendChild(msgEl);
  scrollChatToBottom();
}

function addTypingIndicator() {
  const container = document.getElementById('chatMessages');
  const typingEl = document.createElement('div');
  typingEl.className = 'message bot';
  typingEl.innerHTML = `
    <div class="message-avatar">💍</div>
    <div class="message-content">
      <div class="typing-indicator">
        <span></span><span></span><span></span>
      </div>
    </div>
  `;
  container.appendChild(typingEl);
  scrollChatToBottom();
  return typingEl;
}

function scrollChatToBottom() {
  const container = document.getElementById('chatMessages');
  setTimeout(() => {
    container.scrollTop = container.scrollHeight;
  }, 50);
}

// Auto-resize textarea
document.getElementById('chatInput').addEventListener('input', function() {
  this.style.height = 'auto';
  this.style.height = Math.min(this.scrollHeight, 120) + 'px';
});

// ============================================
// Suggestions
// ============================================

async function getSuggestion(category) {
  const resultEl = document.getElementById('suggestionResult');
  const details = document.getElementById('suggestionDetails').value;

  // Highlight active card
  document.querySelectorAll('.suggestion-card').forEach(c => c.classList.remove('active'));
  event.currentTarget.classList.add('active');

  resultEl.innerHTML = `
    <div class="loading-spinner">
      <div class="spinner"></div>
      <span>Se generează sugestii...</span>
    </div>
  `;

  try {
    const response = await fetch('/api/suggestions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category,
        details,
        apiKey: state.apiKey,
      }),
    });

    const data = await response.json();

    if (data.error) {
      resultEl.innerHTML = `<p style="color: var(--danger);">${data.error}</p>`;
      if (data.error.includes('cheia API') || data.error.includes('API')) {
        setTimeout(() => openSettings(), 1000);
      }
    } else {
      resultEl.innerHTML = formatMarkdown(data.response);
    }
  } catch (error) {
    resultEl.innerHTML = `<p style="color: var(--danger);">A apărut o eroare. Verifică conexiunea și încearcă din nou.</p>`;
  }
}

// ============================================
// Checklist
// ============================================

function getDefaultChecklist() {
  return {
    '12-luni': {
      title: '12 luni înainte',
      items: [
        { id: 1, text: 'Stabilește bugetul total', done: false },
        { id: 2, text: 'Alege data nunții', done: false },
        { id: 3, text: 'Începe căutarea locațiilor', done: false },
        { id: 4, text: 'Creează lista preliminară de invitați', done: false },
        { id: 5, text: 'Alege nașii', done: false },
      ]
    },
    '9-luni': {
      title: '9 luni înainte',
      items: [
        { id: 6, text: 'Rezervă locația / restaurantul', done: false },
        { id: 7, text: 'Alege fotograful și videograful', done: false },
        { id: 8, text: 'Contactează formații / DJ', done: false },
        { id: 9, text: 'Începe căutarea rochiei de mireasă', done: false },
      ]
    },
    '6-luni': {
      title: '6 luni înainte',
      items: [
        { id: 10, text: 'Comandă rochia de mireasă', done: false },
        { id: 11, text: 'Alege costumul mirelui', done: false },
        { id: 12, text: 'Rezervă florista', done: false },
        { id: 13, text: 'Stabilește meniul cu restaurantul', done: false },
        { id: 14, text: 'Comandă tortul de nuntă', done: false },
      ]
    },
    '3-luni': {
      title: '3 luni înainte',
      items: [
        { id: 15, text: 'Trimite invitațiile', done: false },
        { id: 16, text: 'Alege verighetele', done: false },
        { id: 17, text: 'Planifică luna de miere', done: false },
        { id: 18, text: 'Stabilește decorațiunile', done: false },
        { id: 19, text: 'Programare probă coafură și machiaj', done: false },
      ]
    },
    '1-luna': {
      title: '1 lună înainte',
      items: [
        { id: 20, text: 'Confirmă cu toți furnizorii', done: false },
        { id: 21, text: 'Probă finală rochie', done: false },
        { id: 22, text: 'Stabilește aranjarea meselor', done: false },
        { id: 23, text: 'Pregătește playlist-ul pentru DJ', done: false },
        { id: 24, text: 'Confirmă numărul final de invitați', done: false },
      ]
    },
    '1-sapt': {
      title: '1 săptămână înainte',
      items: [
        { id: 25, text: 'Verifică toate detaliile cu restaurantul', done: false },
        { id: 26, text: 'Pregătește plicul pentru nași', done: false },
        { id: 27, text: 'Verifică documentele pentru primărie/biserică', done: false },
        { id: 28, text: 'Pregătește valizele pentru luna de miere', done: false },
      ]
    },
    'ziua': {
      title: 'Ziua nunții',
      items: [
        { id: 29, text: 'Relaxează-te și bucură-te!', done: false },
        { id: 30, text: 'Verifică ultimele detalii dimineața', done: false },
        { id: 31, text: 'Adu verighetele!', done: false },
      ]
    }
  };
}

function renderChecklist() {
  const container = document.getElementById('checklistSections');
  container.innerHTML = '';

  const categories = Object.keys(state.checklist);
  let totalItems = 0;
  let completedItems = 0;

  categories.forEach(cat => {
    const section = state.checklist[cat];
    const sectionComplete = section.items.filter(i => i.done).length;
    totalItems += section.items.length;
    completedItems += sectionComplete;

    const sectionEl = document.createElement('div');
    sectionEl.className = 'checklist-section';
    sectionEl.innerHTML = `
      <div class="checklist-section-header" onclick="this.parentElement.querySelector('.checklist-items').classList.toggle('collapsed')">
        <h3>${section.title}</h3>
        <span class="checklist-section-count">${sectionComplete}/${section.items.length}</span>
      </div>
      <div class="checklist-items">
        ${section.items.map(item => `
          <div class="checklist-item ${item.done ? 'completed' : ''}" data-id="${item.id}">
            <input type="checkbox" ${item.done ? 'checked' : ''} onchange="toggleTask('${cat}', ${item.id})">
            <span class="checklist-item-text">${escapeHtml(item.text)}</span>
            <button class="checklist-item-delete" onclick="deleteTask('${cat}', ${item.id})">&#10005;</button>
          </div>
        `).join('')}
      </div>
    `;
    container.appendChild(sectionEl);
  });

  // Update progress
  const progress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
  document.getElementById('checklistProgress').style.width = `${progress}%`;
  document.getElementById('checklistProgressText').textContent = `${progress}% completat`;
}

function addTask() {
  const input = document.getElementById('newTaskInput');
  const category = document.getElementById('newTaskCategory').value;
  const text = input.value.trim();
  if (!text) return;

  const allItems = Object.values(state.checklist).flatMap(s => s.items);
  const maxId = allItems.length > 0 ? Math.max(...allItems.map(i => i.id)) : 0;

  state.checklist[category].items.push({
    id: maxId + 1,
    text,
    done: false,
  });

  input.value = '';
  saveChecklist();
  renderChecklist();
}

function toggleTask(category, id) {
  const item = state.checklist[category].items.find(i => i.id === id);
  if (item) {
    item.done = !item.done;
    saveChecklist();
    renderChecklist();
  }
}

function deleteTask(category, id) {
  state.checklist[category].items = state.checklist[category].items.filter(i => i.id !== id);
  saveChecklist();
  renderChecklist();
}

function saveChecklist() {
  localStorage.setItem('wedding_checklist', JSON.stringify(state.checklist));
}

// ============================================
// Budget
// ============================================

function renderBudget() {
  const { total, expenses } = state.budget;
  const spent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const remaining = total - spent;

  document.getElementById('totalBudget').textContent = formatCurrency(total);
  document.getElementById('totalSpent').textContent = formatCurrency(spent);
  document.getElementById('totalRemaining').textContent = formatCurrency(remaining);

  // Update progress bar
  const progress = total > 0 ? Math.min((spent / total) * 100, 100) : 0;
  const progressFill = document.getElementById('budgetProgressFill');
  progressFill.style.width = `${progress}%`;

  if (progress > 90) {
    progressFill.style.background = 'linear-gradient(90deg, var(--warning), var(--danger))';
  } else if (progress > 70) {
    progressFill.style.background = 'linear-gradient(90deg, var(--success), var(--warning))';
  } else {
    progressFill.style.background = 'linear-gradient(90deg, var(--success), var(--primary))';
  }

  // Render expenses
  const listEl = document.getElementById('expensesList');
  if (expenses.length === 0) {
    listEl.innerHTML = '<p style="text-align:center;color:var(--gray-400);padding:20px;">Nu ai adăugat cheltuieli încă.</p>';
  } else {
    listEl.innerHTML = expenses.map((expense, index) => `
      <div class="expense-item">
        <span class="expense-category-badge">${escapeHtml(expense.category)}</span>
        <span class="expense-name">${escapeHtml(expense.name)}</span>
        <span class="expense-amount">${formatCurrency(expense.amount)}</span>
        <button class="expense-delete" onclick="deleteExpense(${index})">&#10005;</button>
      </div>
    `).join('');
  }
}

function editTotalBudget() {
  const current = state.budget.total;
  const input = prompt('Introdu bugetul total (RON):', current || '');
  if (input !== null) {
    const amount = parseFloat(input);
    if (!isNaN(amount) && amount >= 0) {
      state.budget.total = amount;
      saveBudget();
      renderBudget();
    }
  }
}

function addExpense() {
  const name = document.getElementById('expenseName').value.trim();
  const category = document.getElementById('expenseCategory').value;
  const amount = parseFloat(document.getElementById('expenseAmount').value);

  if (!name || isNaN(amount) || amount <= 0) {
    alert('Te rog completează toate câmpurile corect.');
    return;
  }

  state.budget.expenses.push({ name, category, amount });
  document.getElementById('expenseName').value = '';
  document.getElementById('expenseAmount').value = '';
  saveBudget();
  renderBudget();
}

function deleteExpense(index) {
  state.budget.expenses.splice(index, 1);
  saveBudget();
  renderBudget();
}

function saveBudget() {
  localStorage.setItem('wedding_budget', JSON.stringify(state.budget));
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('ro-RO', { 
    style: 'decimal', 
    minimumFractionDigits: 0,
    maximumFractionDigits: 0 
  }).format(amount) + ' RON';
}

// ============================================
// Guests
// ============================================

function renderGuests() {
  const guests = filterGuestsList(state.guests, state.currentFilter);

  // Update stats
  const totalPersons = state.guests.reduce((sum, g) => sum + g.count, 0);
  const confirmedPersons = state.guests.filter(g => g.status === 'confirmed').reduce((sum, g) => sum + g.count, 0);
  const pendingPersons = state.guests.filter(g => g.status === 'pending').reduce((sum, g) => sum + g.count, 0);
  const declinedPersons = state.guests.filter(g => g.status === 'declined').reduce((sum, g) => sum + g.count, 0);

  document.getElementById('totalGuests').textContent = totalPersons;
  document.getElementById('confirmedGuests').textContent = confirmedPersons;
  document.getElementById('pendingGuests').textContent = pendingPersons;
  document.getElementById('declinedGuests').textContent = declinedPersons;

  // Render list
  const listEl = document.getElementById('guestsList');
  if (guests.length === 0) {
    listEl.innerHTML = '<p style="text-align:center;color:var(--gray-400);padding:20px;">Nu ai adăugat invitați încă.</p>';
  } else {
    listEl.innerHTML = guests.map((guest, index) => {
      const realIndex = state.guests.indexOf(guest);
      const statusLabels = { confirmed: 'Confirmat', pending: 'În așteptare', declined: 'Nu vine' };
      return `
        <div class="guest-item" data-index="${realIndex}">
          <span class="guest-name">${escapeHtml(guest.name)}</span>
          <span class="guest-count">${guest.count} pers.</span>
          <span class="guest-side ${guest.side}">${guest.side === 'mire' ? 'Mirele' : 'Mireasa'}</span>
          <button class="guest-status ${guest.status}" onclick="cycleGuestStatus(${realIndex})">
            ${statusLabels[guest.status]}
          </button>
          <button class="guest-delete" onclick="deleteGuest(${realIndex})">&#10005;</button>
        </div>
      `;
    }).join('');
  }
}

function filterGuestsList(guests, filter) {
  if (filter === 'all') return guests;
  if (['confirmed', 'pending', 'declined'].includes(filter)) {
    return guests.filter(g => g.status === filter);
  }
  return guests.filter(g => g.side === filter);
}

function filterGuests(filter) {
  state.currentFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  event.currentTarget.classList.add('active');
  renderGuests();
}

function addGuest() {
  const name = document.getElementById('guestName').value.trim();
  const count = parseInt(document.getElementById('guestCount').value) || 1;
  const side = document.getElementById('guestSide').value;
  const status = document.getElementById('guestStatus').value;

  if (!name) {
    alert('Te rog introdu numele invitatului.');
    return;
  }

  state.guests.push({ name, count, side, status });
  document.getElementById('guestName').value = '';
  document.getElementById('guestCount').value = '1';
  saveGuests();
  renderGuests();
}

function cycleGuestStatus(index) {
  const statuses = ['pending', 'confirmed', 'declined'];
  const current = statuses.indexOf(state.guests[index].status);
  state.guests[index].status = statuses[(current + 1) % statuses.length];
  saveGuests();
  renderGuests();
}

function deleteGuest(index) {
  state.guests.splice(index, 1);
  saveGuests();
  renderGuests();
}

function saveGuests() {
  localStorage.setItem('wedding_guests', JSON.stringify(state.guests));
}

// ============================================
// Utilities
// ============================================

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatMarkdown(text) {
  let html = text;

  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');

  // Bold and italic
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');

  // Unordered lists
  html = html.replace(/^[\*\-] (.+)$/gm, '<li>$1</li>');

  // Ordered lists
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');

  // Wrap consecutive list items
  html = html.replace(/((?:<li>.*<\/li>\n?)+)/g, '<ul>$1</ul>');

  // Line breaks to paragraphs
  html = html.split('\n\n').map(block => {
    block = block.trim();
    if (!block) return '';
    if (block.startsWith('<h') || block.startsWith('<ul') || block.startsWith('<ol')) return block;
    return `<p>${block}</p>`;
  }).join('\n');

  // Single line breaks within paragraphs
  html = html.replace(/(?<!>)\n(?!<)/g, '<br>');

  return html;
}

// ============================================
// Initialize
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  renderChecklist();
  renderBudget();
  renderGuests();

  // Check for API key
  if (!state.apiKey) {
    setTimeout(() => {
      openSettings();
    }, 500);
  }
});
