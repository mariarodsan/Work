const $ = (selector) => document.querySelector(selector);
const ACTIVE_STAGES = ['Por revisar', 'Preparando solicitud', 'Solicitud enviada', 'Entrevista', 'Prueba', 'Oferta'];
const ALIASES = {
  status: ['etapa de candidatura', 'etapa', 'estado', 'status'], priority: ['prioridad', 'priority'], company: ['empresa', 'company'],
  role: ['puesto', 'vacante', 'position', 'role', 'job'], next: ['próxima acción', 'proxima accion', 'next action'],
  follow: ['seguimiento', 'fecha seguimiento', 'follow-up', 'follow up'], interview: ['entrevista', 'prueba', 'entrevista o prueba', 'fecha entrevista/prueba'],
  country: ['país', 'pais', 'country'], location: ['ubicación', 'ubicacion', 'location'], modality: ['modalidad', 'work mode'],
  offer: ['url', 'enlace', 'enlace oferta', 'oferta', 'job link', 'url oferta'], applied: ['fecha solicitud', 'solicitud enviada', 'applied'],
  salary: ['salario', 'salary'], source: ['fuente', 'source'], contact: ['contacto', 'contact'], language: ['idioma oferta'],
};
// Form order is intentionally independent from the property order returned by Notion.
const FORM_FIELD_ORDER = [
  'empresa', 'puesto', 'url', 'país', 'pais', 'modalidad', 'salario',
  'cv usado', 'cover letter usado', 'prioridad', 'estado',
];
const EN = {
  'Tu búsqueda':'Your job search','de empleo':'planner','Conectando':'Connecting','Panel principal':'Dashboard','Candidaturas':'Applications','Agenda':'Agenda','Estilo':'Style','Idioma':'Language','Salir':'Log out',
  'TU ESPACIO DE TRABAJO':'YOUR WORKSPACE','Un paso cada vez.':'One step at a time.','Entra para ver y actualizar tus candidaturas guardadas en Notion.':'Sign in to view and update your applications saved in Notion.','Contraseña de la app':'App password','Entrar':'Sign in',
  'TU BÚSQUEDA, A TU RITMO':'YOUR SEARCH, AT YOUR PACE','Hola, María':'Hello, María','Un paso cada vez. Aquí tienes lo que merece tu atención.':'One step at a time. Here is what needs your attention.','Nueva candidatura':'New application','Lo próximo':'Coming up','Tareas y conversaciones en orden de fecha':'Tasks and conversations by date','Ver agenda →':'View agenda →','Recientes':'Recent','Tus últimas candidaturas':'Your latest applications','Ver todas':'View all','Un ritmo sostenible también cuenta.':'A sustainable pace matters too.','Tu búsqueda puede avanzar paso a paso, sin tener que hacerlo todo hoy.':'Your search can move forward one step at a time.',
  'OPORTUNIDADES':'OPPORTUNITIES','Tus candidaturas':'Your applications','Sigue cada proceso y mantén a mano el próximo paso.':'Track each process and keep the next step close.','Tablero':'Board','Lista':'List','Buscar empresa o puesto':'Search company or role','Todas las prioridades':'All priorities','Ver cerradas':'View closed','FECHAS Y RECORDATORIOS':'DATES AND REMINDERS','Entrevistas, pruebas y seguimientos próximos.':'Upcoming interviews, assessments and follow-ups.','Los cambios se guardan en Notion.':'Changes are saved to Notion.','Actualizar':'Refresh','CANDIDATURA':'APPLICATION','Editar candidatura':'Edit application','Nueva oportunidad':'New opportunity','Eliminar candidatura':'Delete application','Cancelar':'Cancel','Guardar cambios':'Save changes','Guardar en Notion':'Save to Notion','Adjuntar CV (PDF)':'Attach CV (PDF)','Adjuntar carta de presentación (PDF)':'Attach cover letter (PDF)','Archivos adjuntos':'Attachments',
  'Por revisar':'To review','Preparando solicitud':'Preparing application','Solicitud enviada':'Applied','Entrevista':'Interview','Prueba':'Assessment','Oferta':'Offer','Rechazada':'Rejected','Retirada':'Withdrawn','Sin respuesta':'No response','Empresa':'Company','Puesto':'Role','Enlace a la oferta':'Job link','Archivos':'Files','Estado':'Stage','Prioridad':'Priority','Próxima acción':'Next action','Fecha':'Date','Conectado a Notion':'Connected to Notion','Guardando etapa':'Saving stage','No se pudo mover':'Could not move',
  'No hay candidaturas para mostrar.':'No applications to show.','Aún no hay candidaturas. Pulsa «Nueva candidatura» para añadir la primera.':'No applications yet. Select “New application” to add one.','No hay tareas ni fechas próximas. Añade una próxima acción o una fecha de seguimiento a tus candidaturas.':'No upcoming tasks or dates. Add a next action or follow-up date to an application.','Añade fechas de entrevista o seguimiento en Notion para verlas aquí.':'Add interview or follow-up dates in Notion to see them here.','Abrir oferta ↗':'Open job ↗','Candidaturas activas':'Active applications','Entrevistas':'Interviews','Ofertas':'Offers','Sin fecha':'No date','Vencido':'Overdue','Hoy':'Today','Mañana':'Tomorrow','hoy':'today','ayer':'yesterday','Hacer seguimiento':'Follow up','Seguimiento':'Follow-up','Tarea':'Task','Entrevista o prueba':'Interview or assessment','Cuando añadas candidaturas, las verás aquí.':'Your applications will appear here once you add them.','Editar candidatura':'Edit application','Completa el puesto para guardar la candidatura.':'Enter the role before saving this application.','Guardando…':'Saving…','Moviendo a la papelera…':'Moving to trash…','Candidatura movida a la papelera de Notion.':'Application moved to the Notion trash.','Candidatura guardada en Notion.':'Application saved to Notion.','No se pudo completar la acción.':'Could not complete the action.','Adjuntar CV (PDF)':'Attach CV (PDF)','Adjuntar carta de presentación (PDF)':'Attach cover letter (PDF)','Archivos adjuntos':'Attachments','Vainilla · borgoña':'Vanilla · burgundy','Verde · ciruela':'Green · plum','Azul claro':'Light blue',
  'País':'Country','Pais':'Country','Modalidad':'Work mode','Salario':'Salary','Adjuntar CV':'Attach CV','Adjuntar carta':'Attach cover letter','Sí':'Yes','No':'No','Alta':'High','Media':'Medium','Baja':'Low',
  'Checklist de tareas':'Task checklist','Añadir tarea':'Add a task','Añadir':'Add','Aún no has añadido tareas.':'You have not added any tasks yet.','Tarea pendiente':'Pending task',
  'Para mover tarjetas, crea en Notion la propiedad «Etapa de candidatura» de tipo Selección y añade las fases del tablero.':'To move cards, create a Select property in Notion called “Etapa de candidatura” and add the board stages.','Etapa actualizada en Notion.':'Stage updated in Notion.','Crea primero la propiedad «Etapa de candidatura» (tipo Selección) en Notion; la propiedad Estado actual no admite estas fases.':'First create the “Etapa de candidatura” Select property in Notion; the current Status property does not support these stages.'
};
let language = localStorage.getItem('planner-language') || 'es';
function tr(text) { return language === 'en' ? (EN[text] || text) : (Object.entries(EN).find(([, english]) => english === text)?.[0] || text); }
function applyLanguage() {
  document.documentElement.lang = language;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node; while ((node = walker.nextNode())) { const raw = node.nodeValue.trim(); if (raw && (EN[raw] || Object.values(EN).includes(raw))) node.nodeValue = node.nodeValue.replace(raw, tr(raw)); }
  const select = $('#languageSelect'); if (select) select.value = language;
  $('#searchInput').placeholder = tr('Buscar empresa o puesto');
  $('#searchInput').setAttribute('aria-label', tr('Buscar empresa o puesto'));
  const nav = $('#mainNavigation'); if (nav) nav.setAttribute('aria-label', language === 'en' ? 'Main sections' : 'Secciones principales');
  const filter = $('#priorityFilter'); if (filter?.options?.length) filter.options[0].textContent = tr('Todas las prioridades');
  if ($('#content')) render();
}
let state = { schema: [], pages: [], tasks: [], taskError: '', view: 'board', screen: 'dashboard', editing: null };
const PREVIEW_MODE = location.protocol === 'file:';
const PREVIEW_SCHEMA = [
  { id: 'title', name: 'Candidatura', type: 'title', options: [] },
  { id: 'company', name: 'Empresa', type: 'rich_text', options: [] },
  { id: 'role', name: 'Puesto', type: 'rich_text', options: [] },
  { id: 'status', name: 'Estado', type: 'status', options: ACTIVE_STAGES.concat(['Rechazada', 'Retirada', 'Sin respuesta']) },
  { id: 'priority', name: 'Prioridad', type: 'select', options: ['Alta', 'Media', 'Baja'] },
  { id: 'next', name: 'Próxima acción', type: 'rich_text', options: [] },
  { id: 'follow', name: 'Seguimiento', type: 'date', options: [] },
  { id: 'interview', name: 'Entrevista o prueba', type: 'date', options: [] },
];
const PREVIEW_PAGES = [
  { id: 'demo-1', url: '', values: { Candidatura: 'Empresa ejemplo A — Product Designer', Empresa: 'Empresa ejemplo A', Puesto: 'Product Designer', Estado: 'Entrevista', Prioridad: 'Alta', 'Próxima acción': 'Preparar ejemplos de proyectos', Seguimiento: '2026-12-17', 'Entrevista o prueba': '2026-12-18' } },
  { id: 'demo-2', url: '', values: { Candidatura: 'Cooperativa ejemplo B — UX Researcher', Empresa: 'Cooperativa ejemplo B', Puesto: 'UX Researcher', Estado: 'Solicitud enviada', Prioridad: 'Media', 'Próxima acción': 'Enviar seguimiento breve', Seguimiento: '2026-12-20', 'Entrevista o prueba': '' } },
  { id: 'demo-3', url: '', values: { Candidatura: 'Estudio ejemplo C — Content Strategist', Empresa: 'Estudio ejemplo C', Puesto: 'Content Strategist', Estado: 'Preparando solicitud', Prioridad: 'Baja', 'Próxima acción': 'Adaptar CV en español', Seguimiento: '', 'Entrevista o prueba': '' } },
];

function normalized(s) { return String(s || '').trim().toLocaleLowerCase('es'); }
function fieldFor(key) {
  const candidates = ALIASES[key] || [];
  if (key === 'status') return state.schema.find((f) => ['etapa de candidatura','etapa'].includes(normalized(f.name)) && f.type === 'select') || state.schema.find((f) => candidates.includes(normalized(f.name)) && f.type === 'select') || state.schema.find((f) => candidates.includes(normalized(f.name)));
  return state.schema.find((f) => candidates.includes(normalized(f.name)));
}
function titleField() { return state.schema.find((f) => f.type === 'title'); }
function value(page, key) { const field = fieldFor(key); return field ? page.values[field.name] ?? '' : ''; }
function titleOf(page) { return String(value(page, 'role') || page.values[titleField()?.name] || 'Sin título'); }
function statusOf(page) {
  const stageField = fieldFor('status');
  const legacyField = state.schema.find((field) => ['estado','status'].includes(normalized(field.name)));
  const raw = String((stageField && page.values[stageField.name]) || (legacyField && page.values[legacyField.name]) || 'Por revisar');
  // Legacy task states map to the recruiting pipeline so their cards remain visible.
  if (normalized(raw) === 'listo') return 'Solicitud enviada';
  if (normalized(raw) === 'en progreso') return 'Preparando solicitud';
  if (normalized(raw) === 'sin empezar') return 'Por revisar';
  return raw;
}
function optionsFor(field) { return field?.options || []; }
function safeDate(date) {
  if (!date) return '';
  const parsed = new Date(`${String(date).slice(0, 10)}T12:00:00`);
  return Number.isNaN(parsed.getTime()) ? String(date) : new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'es-ES', { day: 'numeric', month: 'short' }).format(parsed);
}
function dateForAgenda(page) { return value(page, 'interview') || value(page, 'follow') || ''; }
function matches(page) {
  const query = normalized($('#searchInput').value);
  const priority = $('#priorityFilter').value;
  const searchable = normalized([titleOf(page), ...Object.values(page.values)].join(' '));
  return (!query || searchable.includes(query)) && (!priority || value(page, 'priority') === priority);
}
function elem(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = tr(text);
  return node;
}
function setSync(text, tone = '') {
  const label = $('#syncState');
  label.className = `sync-state ${tone}`;
  label.lastChild.textContent = ` ${tr(text)}`;
}
function notice(message = '') {
  const node = $('#notice');
  node.textContent = tr(message);
  node.classList.toggle('hidden', !message);
}
async function request(path, options = {}) {
  const response = await fetch(path, { credentials: 'same-origin', ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || 'No se pudo completar la acción.');
    error.status = response.status;
    throw error;
  }
  return body;
}
function showLogin() {
  document.body.classList.remove('app-active');
  $('#loginScreen').classList.remove('hidden');
  $('#appScreen').classList.add('hidden');
  $('#logoutButton').classList.add('hidden');
  $('#mainNavigation').classList.add('hidden');
  setSync('Sesión cerrada');
}
function showApp() {
  document.body.classList.add('app-active');
  $('#loginScreen').classList.add('hidden');
  $('#appScreen').classList.remove('hidden');
  $('#logoutButton').classList.remove('hidden');
  $('#mainNavigation').classList.remove('hidden');
}
function priorityPill(page) {
  const p = value(page, 'priority');
  if (!p) return null;
  const node = elem('span', `pill ${p === 'Alta' ? 'high' : p === 'Media' ? 'medium' : 'low'}`, p);
  return node;
}
function renderStats(pages) {
  const active = pages.filter((page) => ACTIVE_STAGES.includes(statusOf(page)));
  const interviews = pages.filter((page) => statusOf(page) === 'Entrevista');
  const offers = pages.filter((page) => statusOf(page) === 'Oferta');
  const metrics = [['Candidaturas activas', active.length, '↗'], ['Entrevistas', interviews.length, '◷'], ['Ofertas', offers.length, '✦']];
  const root = $('#stats'); root.replaceChildren();
  for (const [label, count, icon] of metrics) {
    const card = elem('div', 'stat');
    const top = elem('div', 'stat-top'); top.append(elem('div', 'stat-label', label), elem('span', 'stat-icon', icon));
    card.append(top, elem('div', `stat-value ${String(count).length > 5 ? 'small' : ''}`, String(count)));
    root.append(card);
  }
}
function dateKey(date) { return date ? String(date).slice(0, 10) : ''; }
function dayDistance(date) {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const target = new Date(`${dateKey(date)}T00:00:00`);
  return Math.round((target - start) / 86400000);
}
function dateLabel(date) {
  if (!date) return 'Sin fecha';
  const delta = dayDistance(date);
  if (delta < 0) return `${tr('Vencido')} · ${safeDate(date)}`;
  if (delta === 0) return `${tr('Hoy')} · ${safeDate(date)}`;
  if (delta === 1) return `${tr('Mañana')} · ${safeDate(date)}`;
  return safeDate(date);
}
function pageName(page) { return String(value(page, 'company') || titleOf(page)); }
function pageRole(page) {
  const role = value(page, 'role');
  return role && role !== titleOf(page) ? role : '';
}
function renderUpcoming() {
  const root = $('#upcomingList'); root.replaceChildren();
  const items = [];
  for (const task of state.tasks.filter((item) => !item.done && item.date)) {
    const page = state.pages.find((item) => item.id === task.applicationId);
    if (page) items.push({ page, date: task.date, kind: 'Tarea pendiente', label: task.title, task });
  }
  for (const page of state.pages) {
    if (['Rechazada', 'Retirada'].includes(statusOf(page))) continue;
    const interview = value(page, 'interview');
    const follow = value(page, 'follow');
    const next = value(page, 'next');
    if (interview) items.push({ page, date: interview, kind: 'Entrevista o prueba', label: next || 'Entrevista o prueba' });
    if (follow) items.push({ page, date: follow, kind: 'Seguimiento', label: next || 'Hacer seguimiento' });
    if (!follow && !interview && next) items.push({ page, date: '', kind: 'Tarea', label: next });
  }
  items.sort((a, b) => {
    if (!a.date) return b.date ? 1 : 0;
    if (!b.date) return -1;
    return dateKey(a.date).localeCompare(dateKey(b.date));
  });
  if (!items.length) {
    root.append(elem('div', 'dashboard-empty', 'No hay tareas ni fechas próximas. Añade una próxima acción o una fecha de seguimiento a tus candidaturas.'));
    return;
  }
  for (const item of items.slice(0, 3)) {
    const row = elem('button', 'upcoming-item'); row.type = 'button';
    const details = elem('span', 'upcoming-details');
    details.append(elem('strong', '', item.label), elem('small', '', [pageName(item.page), pageRole(item.page)].filter(Boolean).join(' · ')));
    row.append(elem('span', 'upcoming-date', dateLabel(item.date)), details, elem('span', `upcoming-kind ${item.kind === 'Entrevista o prueba' ? 'interview-kind' : ''}`, item.kind));
    if (!PREVIEW_MODE) row.addEventListener('click', () => openEditor(item.page));
    root.append(row);
  }
}
function recentDate(createdTime) {
  if (!createdTime) return '';
  const delta = dayDistance(createdTime);
  if (delta === 0) return tr('hoy');
  if (delta === -1) return tr('ayer');
  return safeDate(createdTime);
}
function renderRecent() {
  const root = $('#recentList'); root.replaceChildren();
  const recent = [...state.pages].sort((a, b) => String(b.createdTime || '').localeCompare(String(a.createdTime || ''))).slice(0, 3);
  if (!recent.length) {
    root.append(elem('div', 'dashboard-empty', 'Cuando añadas candidaturas, las verás aquí.'));
    return;
  }
  for (const page of recent) {
    const row = elem('button', 'recent-item'); row.type = 'button';
    const company = elem('span', 'recent-company', pageName(page).trim().slice(0, 1).toLocaleUpperCase('es'));
    const details = elem('span', 'recent-details');
    details.append(elem('strong', '', pageName(page)), elem('small', '', pageRole(page) || statusOf(page)));
    row.append(company, details, elem('time', 'recent-time', recentDate(page.createdTime)));
    if (!PREVIEW_MODE) row.addEventListener('click', () => openEditor(page));
    root.append(row);
  }
}
function renderDashboard() {
  const now = new Date();
  $('#dashboardDate').textContent = new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).format(now).toLocaleUpperCase(language === 'en' ? 'en' : 'es');
  renderStats(state.pages);
  renderUpcoming();
  renderRecent();
}
function makeCard(page) {
  const button = elem('button', 'card'); button.type = 'button';
  button.draggable = !PREVIEW_MODE;
  if (!PREVIEW_MODE) {
    button.addEventListener('dragstart', (event) => { event.dataTransfer.setData('text/plain', page.id); event.dataTransfer.effectAllowed = 'move'; button.classList.add('dragging'); });
    button.addEventListener('dragend', () => button.classList.remove('dragging'));
  }
  if (!PREVIEW_MODE) button.addEventListener('click', () => openEditor(page));
  button.append(elem('div', 'card-title', titleOf(page)));
  const secondary = value(page, 'company');
  if (secondary && secondary !== titleOf(page)) button.append(elem('div', 'card-company', secondary));
  button.append(elem('span', 'card-status', statusOf(page)));
  return button;
}
function statuses() {
  const statusField = fieldFor('status');
  const values = optionsFor(statusField);
  return [...new Set([...ACTIVE_STAGES, ...values, ...state.pages.map(statusOf)])];
}
function filteredPages() { return state.pages.filter(matches); }
function renderBoard(pages) {
  const root = elem('div', 'board-section');
  const board = elem('div', 'board');
  const closedStatuses = ['Rechazada', 'Retirada', 'Sin respuesta'];
  const visibleStatuses = ACTIVE_STAGES;
  for (const status of visibleStatuses) {
    const items = pages.filter((page) => statusOf(page) === status);
    if (!items.length && ['sin empezar', 'en progreso', 'listo'].includes(normalized(status))) continue;
    const column = elem('section', 'column');
    column.addEventListener('dragover', (event) => { event.preventDefault(); column.classList.add('drop-target'); });
    column.addEventListener('dragleave', (event) => { if (!column.contains(event.relatedTarget)) column.classList.remove('drop-target'); });
    column.addEventListener('drop', async (event) => { event.preventDefault(); column.classList.remove('drop-target'); const id = event.dataTransfer.getData('text/plain'); const page = state.pages.find((item) => item.id === id); if (page && statusOf(page) !== status) await moveApplication(page, status); });
    const head = elem('div', 'column-head'); head.append(elem('span', 'column-title', status), elem('span', 'count', String(items.length)));
    column.append(head);
    for (const page of items) column.append(makeCard(page));
    board.append(column);
  }
  root.append(board);
  const closed = pages.filter((page) => closedStatuses.includes(statusOf(page)));
  const group = elem('details', 'closed-board');
  const summary = elem('summary', 'closed-summary', `Ver cerradas · ${closed.length}`);
  group.append(summary);
  const closedGrid = elem('div', 'closed-stages-grid');
  for (const status of closedStatuses) {
    const items = closed.filter((page) => statusOf(page) === status);
    const column = elem('section', 'column closed-column');
    const head = elem('div', 'column-head'); head.append(elem('span', 'column-title', status), elem('span', 'count', String(items.length)));
    column.append(head);
    for (const page of items) column.append(makeCard(page));
    closedGrid.append(column);
  }
  group.append(closedGrid); root.append(group);
  if (!state.pages.length) root.replaceWith(elem('div', 'empty', 'Aún no hay candidaturas. Pulsa «Nueva candidatura» para añadir la primera.'));
  return root;
}
async function moveApplication(page, status) {
  const field = fieldFor('status');
  if (!field) { notice('No encuentro la propiedad Estado en Notion.'); return; }
  const stageField = state.schema.find((candidate) => normalized(candidate.name) === 'etapa de candidatura' && candidate.type === 'select');
  if (!stageField) { notice('Crea primero la propiedad «Etapa de candidatura» (tipo Selección) en Notion; la propiedad Estado actual no admite estas fases.'); return; }
  try {
    setSync('Guardando etapa');
    await request('/api/applications', { method: 'PATCH', body: JSON.stringify({ id: page.id, values: { [field.name]: status } }) });
    await loadData();
    notice('Etapa actualizada en Notion.');
  } catch (error) { setSync('No se pudo mover', 'bad'); notice(`No se guardó el cambio a «${status}»: ${error.message}`); }
}
function renderTable(pages) {
  if (!pages.length) return elem('div', 'empty', 'No hay candidaturas para mostrar.');
  const wrap = elem('div', 'table-wrap'); const table = elem('table', 'table'); const head = elem('thead'); const row = elem('tr');
  ['Puesto', 'Empresa', 'Enlace a la oferta', 'Archivos', 'Estado', 'Prioridad', 'Próxima acción', 'Fecha'].forEach((label) => row.append(elem('th', '', label)));
  head.append(row); table.append(head); const body = elem('tbody');
  for (const page of pages) {
    const tr = elem('tr');
    const title = elem('td', 'title-cell', titleOf(page)); if (!PREVIEW_MODE) title.addEventListener('click', () => openEditor(page)); tr.append(title);
    tr.append(elem('td', '', value(page, 'company')));
    const urlCell = elem('td');
    const offerUrl = safeHttpUrl(value(page, 'offer'));
    if (offerUrl) {
      const link = elem('a', 'table-link', 'Abrir oferta ↗');
      link.href = offerUrl; link.target = '_blank'; link.rel = 'noopener noreferrer';
      urlCell.append(link);
    } else urlCell.textContent = '—';
    tr.append(urlCell);
    const filesCell = elem('td');
    for (const file of page.attachments || []) { const link = elem('a', 'table-link', file.name); link.href = file.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; filesCell.append(link, document.createElement('br')); }
    if (!page.attachments?.length) filesCell.textContent = '—';
    tr.append(filesCell);
    tr.append(elem('td', '', statusOf(page)));
    const ptd = elem('td'); const pill = priorityPill(page); if (pill) ptd.append(pill); tr.append(ptd);
    tr.append(elem('td', '', value(page, 'next')));
    tr.append(elem('td', '', safeDate(value(page, 'follow') || value(page, 'interview'))));
    body.append(tr);
  }
  table.append(body); wrap.append(table); return wrap;
}
function safeHttpUrl(raw) {
  try { const url = new URL(String(raw || '')); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; }
  catch { return ''; }
}
function renderAgenda(pages) {
  const items = pages.map((page) => ({ page, date: dateForAgenda(page), kind: value(page, 'interview') ? 'Entrevista o prueba' : 'Seguimiento' }))
    .filter((item) => item.date).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  if (!items.length) return elem('div', 'empty', 'Añade fechas de entrevista o seguimiento en Notion para verlas aquí.');
  const root = elem('div', 'agenda');
  for (const item of items) {
    const row = elem('div', 'agenda-item');
    row.append(elem('div', 'agenda-date', safeDate(item.date)));
    const detail = elem('div'); detail.append(elem('div', 'agenda-name', titleOf(item.page)), elem('div', 'agenda-sub', item.kind));
    row.append(detail); row.append(elem('span', 'pill', statusOf(item.page)));
    if (!PREVIEW_MODE) { row.addEventListener('click', () => openEditor(item.page)); row.style.cursor = 'pointer'; } root.append(row);
  }
  return root;
}
function render() {
  renderDashboard();
  $('#applicationsScreen').classList.toggle('hidden', state.screen !== 'applications');
  $('#dashboardScreen').classList.toggle('hidden', state.screen !== 'dashboard');
  $('#agendaScreen').classList.toggle('hidden', state.screen !== 'agenda');
  if (state.screen === 'agenda') {
    const agenda = $('#agendaContent'); agenda.replaceChildren(renderAgenda(state.pages));
  }
  const pages = filteredPages();
  const content = $('#content'); content.replaceChildren();
  if (state.view === 'board') content.append(renderBoard(pages));
  if (state.view === 'table') content.append(renderTable(pages));
  if (state.view === 'agenda') content.append(renderAgenda(pages));
  const priorities = [...new Set(state.pages.map((page) => value(page, 'priority')).filter(Boolean))];
  const filter = $('#priorityFilter'); const current = filter.value;
  filter.replaceChildren(new Option(tr('Todas las prioridades'), ''));
  priorities.forEach((p) => filter.add(new Option(tr(p), p)));
  filter.value = priorities.includes(current) ? current : '';
}
async function loadData() {
  if (PREVIEW_MODE) {
    state.schema = PREVIEW_SCHEMA; state.pages = PREVIEW_PAGES;
    showApp(); $('#addButton').classList.add('hidden'); $('#dashboardAddButton').classList.add('hidden'); $('#recentAddButton').classList.add('hidden'); $('#logoutButton').classList.add('hidden');
    setSync('Vista previa'); notice('Muestra visual con datos ficticios. La conexión con Notion se activa al publicar la app.'); render(); return true;
  }
  setSync('Sincronizando');
  try {
    const data = await request('/api/applications');
    state.schema = data.schema || []; state.pages = data.pages || [];
    try { state.tasks = (await request('/api/tasks')).tasks || []; state.taskError = ''; } catch (taskError) { state.tasks = []; state.taskError = taskError.message; }
    showApp(); notice(state.taskError); setSync('Conectado a Notion', 'ok'); render(); return true;
  } catch (error) {
    if (error.status === 401) { showLogin(); return false; }
    showApp(); setSync('No conectado', 'bad'); notice(error.message); render(); return false;
  }
}
function navigate(screen) {
  state.screen = screen;
  document.querySelectorAll('.main-nav-button').forEach((button) => {
    const active = button.dataset.screen === screen;
    button.classList.toggle('active', active);
    button.setAttribute('aria-current', active ? 'page' : 'false');
  });
  render();
}
function fieldControl(field, currentValue = '') {
  const wrap = elem('div', `field ${field.type === 'rich_text' || field.type === 'url' ? 'wide' : ''}`);
  const id = `f-${field.id}`; const label = elem('label', 'field-label', field.name); label.htmlFor = id; wrap.append(label);
  let control;
  if (['select', 'status'].includes(field.type) && field.options.length) {
    control = document.createElement('select'); control.append(new Option('—', ''));
    field.options.forEach((option) => control.add(new Option(tr(option), option)));
    control.value = currentValue || '';
  } else if (field.type === 'checkbox') {
    control = document.createElement('select'); control.add(new Option('—', '')); control.add(new Option(tr('Sí'), 'true')); control.add(new Option(tr('No'), 'false'));
    control.value = currentValue === true ? 'true' : currentValue === false || currentValue === 'false' ? 'false' : '';
  } else {
    control = document.createElement(field.type === 'rich_text' && (field.name.toLowerCase().includes('nota') || field.name.toLowerCase().includes('requis')) ? 'textarea' : 'input');
    const typeMap = { date: 'date', number: 'number', url: 'url', email: 'email', phone_number: 'tel' };
    control.type = typeMap[field.type] || 'text';
    control.value = currentValue ?? '';
  }
  control.id = id; control.name = field.name;
  if (field.type === 'title') control.required = true;
  wrap.append(control); return wrap;
}
function openEditor(page = null) {
  if (PREVIEW_MODE) return;
  state.editing = page;
  $('#dialogTitle').textContent = page ? 'Editar candidatura' : 'Nueva oportunidad';
  $('#saveButton').textContent = page ? 'Guardar cambios' : 'Guardar en Notion';
  $('#deleteButton').classList.toggle('hidden', !page);
  $('#formMessage').textContent = '';
  const fields = $('#formFields'); fields.replaceChildren();
  const taskArea = $('#taskChecklist'); taskArea.replaceChildren(); taskArea.classList.toggle('hidden', !page);
  if (page) renderTaskChecklist(page);
  const supported = state.schema
    .filter((field) => ['title','rich_text','url','select','status','date','number','checkbox','email','phone_number','multi_select'].includes(field.type))
    .filter((field) => !['cv usado','cover letter usado','adjuntar cv','adjuntar cover letter','adjuntar carta'].includes(normalized(field.name)))
    .filter((field) => !(state.schema.some((candidate) => normalized(candidate.name) === 'etapa de candidatura' && candidate.type === 'select') && ['estado','status'].includes(normalized(field.name))))
    .filter((field) => !(field.type === 'title' && normalized(field.name) === 'candidatura' && fieldFor('role')))
    .map((field, index) => ({ field, index, rank: FORM_FIELD_ORDER.indexOf(normalized(field.name)) }))
    .sort((a, b) => {
      const rankA = a.rank < 0 ? FORM_FIELD_ORDER.length : a.rank;
      const rankB = b.rank < 0 ? FORM_FIELD_ORDER.length : b.rank;
      return rankA - rankB || a.index - b.index;
    })
    .map(({ field }) => field);
  for (const field of supported) fields.append(fieldControl(field, page?.values?.[field.name] ?? ''));
  const attachments = $('#attachmentFields'); attachments.replaceChildren();
  for (const [key, label] of [['cv','Adjuntar CV (PDF)'],['letter','Adjuntar carta de presentación (PDF)']]) {
    const wrap = elem('div', 'field wide'); const input = document.createElement('input'); input.type = 'file'; input.accept = 'application/pdf,.pdf'; input.id = `attach-${key}`;
    wrap.append(elem('label','field-label',label), input); attachments.append(wrap);
  }
  if (page?.attachments?.length) {
    const wrap = elem('div', 'field wide'); wrap.append(elem('div', 'field-label', 'Archivos adjuntos'));
    for (const file of page.attachments) { const link = elem('a', 'table-link', file.name); link.href = file.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; wrap.append(link); }
    attachments.append(wrap);
  }
  $('#applicationDialog').showModal();
}
function renderTaskChecklist(page) {
  const area = $('#taskChecklist');
  area.replaceChildren(elem('h3', '', 'Checklist de tareas'));
  const form = elem('div', 'task-add-form');
  const title = document.createElement('input'); title.name = 'taskTitle'; title.placeholder = 'Añadir tarea'; title.required = true;
  const date = document.createElement('input'); date.name = 'taskDate'; date.type = 'date'; date.required = true;
  const add = elem('button', 'button button-primary', 'Añadir'); add.type = 'button';
  add.addEventListener('click', async () => {
    const taskTitle = title.value.trim(); const taskDate = date.value;
    if (!taskTitle || !taskDate) { (taskTitle ? date : title).focus(); return; }
    add.disabled = true;
    try { await request('/api/tasks', { method: 'POST', body: JSON.stringify({ applicationId: page.id, title: taskTitle, date: taskDate }) }); await loadData(); renderTaskChecklist(state.pages.find((item) => item.id === page.id) || page); }
    catch (error) { notice(error.message); }
    finally { add.disabled = false; }
  });
  form.append(title, date, add); area.append(form);
  const tasks = state.tasks.filter((item) => item.applicationId === page.id).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const list = elem('div', 'task-list');
  if (!tasks.length) list.append(elem('p', 'task-empty', 'Aún no has añadido tareas.'));
  for (const task of tasks) {
    const row = elem('label', `task-row${task.done ? ' is-done' : ''}`); const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.checked = task.done;
    checkbox.addEventListener('change', async () => { checkbox.disabled = true; try { await request('/api/tasks', { method: 'PATCH', body: JSON.stringify({ id: task.id, done: checkbox.checked }) }); await loadData(); renderTaskChecklist(state.pages.find((item) => item.id === page.id) || page); } catch (error) { checkbox.checked = !checkbox.checked; notice(error.message); checkbox.disabled = false; } });
    row.append(checkbox, elem('span', 'task-label', task.title), elem('time', 'task-date', safeDate(task.date))); list.append(row);
  }
  area.append(list);
}
async function saveForm(event) {
  event.preventDefault();
  const values = {};
  const formData = new FormData($('#applicationForm'));
  for (const field of state.schema) {
    if (formData.has(field.name)) values[field.name] = formData.get(field.name);
  }
  const pageTitleField = titleField();
  const roleField = fieldFor('role');
  if (pageTitleField && normalized(pageTitleField.name) === 'candidatura' && roleField) {
    const role = String(values[roleField.name] || '').trim();
    if (!role) { $('#formMessage').textContent = 'Completa el puesto para guardar la candidatura.'; return; }
    values[pageTitleField.name] = role;
  }
  $('#saveButton').disabled = true; $('#formMessage').textContent = 'Guardando…';
  try {
    const saved = await request('/api/applications', { method: state.editing ? 'PATCH' : 'POST', body: JSON.stringify({ ...(state.editing ? { id: state.editing.id } : {}), values }) });
    const attachments = [];
    for (const [key, label] of [['cv','CV'],['letter','Carta']]) {
      const file = $(`#attach-${key}`).files[0];
      if (file) {
        if (file.size > 2000000) throw new Error(`${label}: el PDF supera el límite de 2 MB.`);
        const base64 = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(',')[1]); reader.onerror = reject; reader.readAsDataURL(file); });
        attachments.push({ filename: file.name, contentType: file.type || 'application/pdf', base64 });
      }
    }
    if (attachments.length) await request('/api/attachments', { method: 'POST', body: JSON.stringify({ id: saved.id, attachments }) });
    $('#applicationDialog').close();
    const refreshed = await loadData();
    if (!refreshed) { setSync('Guardado; sin confirmar', 'bad'); return; }
    const savedPage = state.pages.find((page) => page.id === saved.id);
    if (!savedPage) {
      setSync('No aparece en Notion', 'bad');
      notice('Notion aceptó el guardado, pero no encuentro la candidatura al actualizar. Pulsa «Actualizar» y vuelve a comprobar.');
      return;
    }
    const missing = Object.entries(values).filter(([name, entered]) => {
      if (entered === '' || entered === null || entered === undefined) return false;
      return String(savedPage.values[name] ?? '').trim() !== String(entered).trim();
    }).map(([name]) => name);
    if (missing.length) {
      setSync('Revisa el guardado', 'bad');
      notice(`La candidatura aparece en Notion, pero no vuelven estos campos: ${missing.join(', ')}.`);
      return;
    }
    setSync('Guardado en Notion', 'ok'); notice('');
  } catch (error) {
    $('#formMessage').textContent = error.message;
  } finally { $('#saveButton').disabled = false; }
}
async function deleteApplication() {
  if (!state.editing) return;
  const title = titleOf(state.editing);
  if (!window.confirm(`¿Eliminar «${title}»? Se moverá a la papelera de Notion.`)) return;
  $('#deleteButton').disabled = true;
  $('#formMessage').textContent = 'Moviendo a la papelera…';
  try {
    await request('/api/applications', { method: 'DELETE', body: JSON.stringify({ id: state.editing.id }) });
    $('#applicationDialog').close();
    await loadData();
    notice('Candidatura movida a la papelera de Notion.');
  } catch (error) {
    $('#formMessage').textContent = error.message;
  } finally { $('#deleteButton').disabled = false; }
}

$('#loginForm').addEventListener('submit', async (event) => {
  event.preventDefault(); $('#loginMessage').textContent = '';
  try { await request('/api/auth/login', { method: 'POST', body: JSON.stringify({ password: $('#passwordInput').value }) }); $('#passwordInput').value = ''; await loadData(); }
  catch (error) { $('#loginMessage').textContent = error.message; }
});
$('#logoutButton').addEventListener('click', async () => { await request('/api/auth/logout', { method: 'POST', body: '{}' }); showLogin(); });
$('#addButton').addEventListener('click', () => openEditor());
$('#dashboardAddButton').addEventListener('click', () => openEditor());
$('#recentAddButton').addEventListener('click', () => openEditor());
document.querySelectorAll('[data-screen]').forEach((button) => button.addEventListener('click', () => navigate(button.dataset.screen)));
$('#applicationForm').addEventListener('submit', saveForm);
$('#deleteButton').addEventListener('click', deleteApplication);
$('#closeDialog').addEventListener('click', () => $('#applicationDialog').close());
$('#cancelButton').addEventListener('click', () => $('#applicationDialog').close());
$('#searchInput').addEventListener('input', render);
$('#priorityFilter').addEventListener('change', render);
$('#refreshButton').addEventListener('click', loadData);
function setTheme(theme) {
  const allowed = ['vanilla', 'green', 'blue'];
  const selected = allowed.includes(theme) ? theme : 'vanilla';
  document.documentElement.dataset.theme = selected;
  localStorage.setItem('planner-theme', selected);
  const picker = $('#themeSelect'); if (picker) picker.value = selected;
}
setTheme(localStorage.getItem('planner-theme') || 'vanilla');
$('#themeSelect').addEventListener('change', (event) => setTheme(event.target.value));
language = localStorage.getItem('planner-language') || 'es';
$('#languageSelect').addEventListener('change', (event) => { language = event.target.value === 'en' ? 'en' : 'es'; localStorage.setItem('planner-language', language); applyLanguage(); });
applyLanguage();
document.querySelectorAll('.view-tab').forEach((button) => button.addEventListener('click', () => {
  state.view = button.dataset.view;
  document.querySelectorAll('.view-tab').forEach((tab) => { const active = tab === button; tab.classList.toggle('active', active); tab.setAttribute('aria-selected', String(active)); });
  render();
}));
loadData();
