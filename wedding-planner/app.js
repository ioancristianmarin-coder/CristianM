/**
 * Wedding Planner - Planificator Nuntă
 * Integrare Google AI Studio (Gemini API) pentru sugestii AI
 */

// Storage keys
const STORAGE_KEYS = {
    API_KEY: 'wedding_planner_api_key',
    BUDGET: 'wedding_planner_budget',
    EXPENSES: 'wedding_planner_expenses',
    GUESTS: 'wedding_planner_guests',
    EVENTS: 'wedding_planner_events',
    CHECKLIST: 'wedding_planner_checklist'
};

// State
let state = {
    budget: 0,
    expenses: [],
    guests: [],
    events: [],
    checklist: []
};

// Load from localStorage
function loadState() {
    state.budget = parseInt(localStorage.getItem(STORAGE_KEYS.BUDGET)) || 0;
    state.expenses = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXPENSES)) || [];
    state.guests = JSON.parse(localStorage.getItem(STORAGE_KEYS.GUESTS)) || [];
    state.events = JSON.parse(localStorage.getItem(STORAGE_KEYS.EVENTS)) || [];
    state.checklist = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHECKLIST)) || [];
}

function saveState() {
    localStorage.setItem(STORAGE_KEYS.BUDGET, state.budget);
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(state.expenses));
    localStorage.setItem(STORAGE_KEYS.GUESTS, JSON.stringify(state.guests));
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(state.events));
    localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(state.checklist));
}

// Tab navigation
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(tab.dataset.tab).classList.add('active');
    });
});

// API Key
const apiKeyInput = document.getElementById('apiKey');
const saveApiKeyBtn = document.getElementById('saveApiKey');

apiKeyInput.value = localStorage.getItem(STORAGE_KEYS.API_KEY) || '';

saveApiKeyBtn.addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    if (key) {
        localStorage.setItem(STORAGE_KEYS.API_KEY, key);
        alert('Cheia API a fost salvată!');
    } else {
        alert('Introdu o cheie API validă.');
    }
});

// Budget
function getTotalSpent() {
    return state.expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
}

function renderBudget() {
    const spent = getTotalSpent();
    const remaining = Math.max(0, state.budget - spent);
    
    document.getElementById('totalBudget').textContent = state.budget.toLocaleString('ro-RO');
    document.getElementById('spentBudget').textContent = spent.toLocaleString('ro-RO');
    document.getElementById('remainingBudget').textContent = remaining.toLocaleString('ro-RO');
}

function renderExpenses() {
    const list = document.getElementById('expensesList');
    list.innerHTML = state.expenses.map((exp, i) => `
        <li>
            <span>${exp.name}: ${exp.amount.toLocaleString('ro-RO')} lei</span>
            <button class="delete" data-index="${i}">×</button>
        </li>
    `).join('');
    
    list.querySelectorAll('.delete').forEach(btn => {
        btn.addEventListener('click', () => {
            state.expenses.splice(parseInt(btn.dataset.index), 1);
            saveState();
            renderExpenses();
            renderBudget();
        });
    });
}

document.getElementById('setBudget').addEventListener('click', () => {
    const amount = parseInt(document.getElementById('budgetAmount').value);
    if (!isNaN(amount) && amount > 0) {
        state.budget = amount;
        saveState();
        renderBudget();
        document.getElementById('budgetAmount').value = '';
    }
});

document.getElementById('addExpense').addEventListener('click', () => {
    const name = document.getElementById('expenseName').value.trim();
    const amount = parseInt(document.getElementById('expenseAmount').value);
    if (name && !isNaN(amount) && amount > 0) {
        state.expenses.push({ name, amount });
        saveState();
        renderExpenses();
        renderBudget();
        document.getElementById('expenseName').value = '';
        document.getElementById('expenseAmount').value = '';
    }
});

// Guests
function renderGuests() {
    const list = document.getElementById('guestsList');
    const confirmed = state.guests.filter(g => g.status === 'confirmat').length;
    
    document.getElementById('totalGuests').textContent = state.guests.length;
    document.getElementById('confirmedGuests').textContent = confirmed;
    
    list.innerHTML = state.guests.map((guest, i) => `
        <li>
            <span>${guest.name} ${guest.email ? `(${guest.email})` : ''}</span>
            <span class="status ${guest.status}">${guest.status}</span>
            <button class="delete" data-index="${i}">×</button>
        </li>
    `).join('');
    
    list.querySelectorAll('.delete').forEach(btn => {
        btn.addEventListener('click', () => {
            state.guests.splice(parseInt(btn.dataset.index), 1);
            saveState();
            renderGuests();
        });
    });
}

document.getElementById('addGuest').addEventListener('click', () => {
    const name = document.getElementById('guestName').value.trim();
    const email = document.getElementById('guestEmail').value.trim();
    const status = document.getElementById('guestStatus').value;
    if (name) {
        state.guests.push({ name, email, status });
        saveState();
        renderGuests();
        document.getElementById('guestName').value = '';
        document.getElementById('guestEmail').value = '';
    }
});

// Timeline
function renderEvents() {
    const list = document.getElementById('timelineList');
    const sorted = [...state.events].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    list.innerHTML = sorted.map((ev, i) => {
        const idx = state.events.indexOf(ev);
        const dateStr = ev.date ? new Date(ev.date).toLocaleString('ro-RO') : '-';
        return `
            <div class="timeline-item">
                <span class="date">${dateStr}</span>
                <div>
                    <strong>${ev.name}</strong>
                    ${ev.location ? `<br><small>${ev.location}</small>` : ''}
                </div>
                <button class="delete" data-index="${idx}">×</button>
            </div>
        `;
    }).join('');
    
    list.querySelectorAll('.delete').forEach(btn => {
        btn.addEventListener('click', () => {
            state.events.splice(parseInt(btn.dataset.index), 1);
            saveState();
            renderEvents();
        });
    });
}

document.getElementById('addEvent').addEventListener('click', () => {
    const name = document.getElementById('eventName').value.trim();
    const date = document.getElementById('eventDate').value;
    const location = document.getElementById('eventLocation').value.trim();
    if (name) {
        state.events.push({ name, date, location });
        saveState();
        renderEvents();
        document.getElementById('eventName').value = '';
        document.getElementById('eventDate').value = '';
        document.getElementById('eventLocation').value = '';
    }
});

// Checklist
function renderChecklist() {
    const list = document.getElementById('checklistItems');
    list.innerHTML = state.checklist.map((item, i) => `
        <li class="${item.done ? 'done' : ''}">
            <input type="checkbox" ${item.done ? 'checked' : ''} data-index="${i}">
            <span>${item.name}</span>
            <span class="category">(${item.category})</span>
            <button class="delete" data-index="${i}">×</button>
        </li>
    `).join('');
    
    list.querySelectorAll('input[type="checkbox"]').forEach(cb => {
        cb.addEventListener('change', () => {
            state.checklist[parseInt(cb.dataset.index)].done = cb.checked;
            saveState();
            renderChecklist();
        });
    });
    
    list.querySelectorAll('.delete').forEach(btn => {
        btn.addEventListener('click', () => {
            state.checklist.splice(parseInt(btn.dataset.index), 1);
            saveState();
            renderChecklist();
        });
    });
}

document.getElementById('addTask').addEventListener('click', () => {
    const name = document.getElementById('taskName').value.trim();
    const category = document.getElementById('taskCategory').value;
    if (name) {
        state.checklist.push({ name, category, done: false });
        saveState();
        renderChecklist();
        document.getElementById('taskName').value = '';
    }
});

// Google AI (Gemini) Integration
async function callGeminiAPI(userMessage) {
    const apiKey = localStorage.getItem(STORAGE_KEYS.API_KEY);
    if (!apiKey) {
        throw new Error('Introdu cheia API Google AI Studio în secțiunea de sus și salvează-o.');
    }

    const systemPrompt = `Ești un asistent expert în planificarea nuntelor. Răspunde în română, concis și util. 
Context: Utilizatorul planifică o nuntă. Oferă sugestii practice, idei creative și sfaturi utile.`;

    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [
                        { text: systemPrompt + '\n\nÎntrebare utilizator: ' + userMessage }
                    ]
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 1024,
                }
            })
        }
    );

    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || 'Eroare la apelul API Gemini');
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Nu s-a primit răspuns de la AI');
    return text;
}

const aiMessages = document.getElementById('aiMessages');
const aiInput = document.getElementById('aiInput');
const sendAiBtn = document.getElementById('sendAiMessage');

function addAiMessage(role, content) {
    const div = document.createElement('div');
    div.className = `ai-message ${role}`;
    div.innerHTML = `<div class="role">${role === 'user' ? 'Tu' : 'Asistent AI'}</div><div>${content.replace(/\n/g, '<br>')}</div>`;
    aiMessages.appendChild(div);
    aiMessages.scrollTop = aiMessages.scrollHeight;
}

sendAiBtn.addEventListener('click', async () => {
    const message = aiInput.value.trim();
    if (!message) return;

    addAiMessage('user', message);
    aiInput.value = '';
    sendAiBtn.disabled = true;
    sendAiBtn.innerHTML = '<span class="loading"></span>';

    try {
        const response = await callGeminiAPI(message);
        addAiMessage('assistant', response);
    } catch (err) {
        addAiMessage('assistant', `<span class="error-msg">${err.message}</span>`);
    } finally {
        sendAiBtn.disabled = false;
        sendAiBtn.textContent = 'Trimite';
    }
});

aiInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendAiBtn.click();
    }
});

// Init
loadState();
renderBudget();
renderExpenses();
renderGuests();
renderEvents();
renderChecklist();
