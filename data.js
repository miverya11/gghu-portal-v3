// data.js
const SUPABASE_URL = "https://lcnnwkcnbxncemnqfbdu.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxjbm53a2NuYnhuY2VtbnFmYmR1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTc5NzIsImV4cCI6MjExMTg5Mzk3Mn0.Fhyaog3zlC_nEv_6vTqW8bgoYqAGiqdn_tL_594d6jw";

const DATA = {
  news: [
    { id: 1, date: "2026-09-01", tags: ["учеба"], title: "Начало 1 семестра", text: "Поздравляем с началом учебного года!" },
    { id: 2, date: "2026-09-15", tags: ["олимпиада"], title: "Олимпиада по программированию", text: "Регистрация до 20.09." }
  ],
  hotlines: [
    { label: "Приемная комиссия", phone: "50-38-91" },
    { label: "Для сотрудников", phone: "51-00-80" },
    { label: "Для студентов", phone: "33-30-71" }
  ],
  administration: [
    { name: "Марченко Лариса Николаевна", post: "Декан", phone: "+375 (232) 51-03-13", email: "lmarchenko@gsu.by" }
  ],
  groupsInfo: {
    "ПМ-41": { starosta: "Минин", kurator: "Якубович О.В.", students: ["Аниськов Артём", "Минин"] },
    "ИТП-21": { starosta: "Студентов Студент", kurator: "Преподавателев Пётр", students: ["Студентов Студент", "Алексеев Алексей"] }
  },
  students: {
    "ПМ-41": ["Аниськов Артём", "Минин"],
    "ИТП-21": ["Студентов Студент", "Алексеев Алексей"]
  },
  schedule: { "ПМ-41": {}, "ИТП-21": {} },
  teacherSubjects: {
    "Преподавателев Пётр Петрович": { "ПМ-41": ["Методы принятия решений"], "ИТП-21": ["Операционные системы"] },
    "Якубович О.В.": { "ПМ-41": ["Моделирование"] }
  },
  teacherSchedule: {},
  subjects: { "ПМ-41": [], "ИТП-21": [] },
  pastAvg: { "ПМ-41": {}, "ИТП-21": {} }
};

// ==== ПРОФИЛИ ====
DATA.profiles = {};
DATA.administration.forEach(a => {
  DATA.profiles[a.name] = { fio: a.name, role: 'admin', post: a.post, email: a.email || '', phone: a.phone || '', about: '', group: null, isStarosta: false };
});
Object.keys(DATA.groupsInfo).forEach(group => {
  const info = DATA.groupsInfo[group];
  info.students.forEach(s => {
    DATA.profiles[s] = { fio: s, role: 'student', post: 'Студент', group: group, kurator: info.kurator, isStarosta: (s === info.starosta), email: '', phone: '', about: '' };
  });
});
Object.keys(DATA.teacherSubjects).forEach(t => {
  DATA.profiles[t] = { fio: t, role: 'teacher', post: 'Преподаватель', group: null, isStarosta: false, email: '', phone: '', about: '' };
});
DATA.profiles["Администраторов Админ Адм."] = { fio: "Администраторов Админ Адм.", role: "admin", post: "Администратор", email: "admin@ggu.by", phone: "", about: "", group: null, isStarosta: false };

// ==== ХРАНИЛИЩЕ ====
function saveToStorage(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function loadFromStorage(key) { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; }

const ACCESS_CODES = { student: "GGU-STUD-2026", teacher: "GGU-TEACH-2026", admin: "GGU-ADMIN-2026" };

// ==== SUPABASE ====
async function sbGet(table, query = '') {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*${query}`, {
      headers: { "apikey": SUPABASE_ANON_KEY, "Authorization": `Bearer ${SUPABASE_ANON_KEY}`, "Content-Type": "application/json" }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) { console.error(`sbGet ${table}:`, e); return []; }
}

async function sbInsert(table, data) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: 'POST',
      headers: { "apikey": SUPABASE_ANON_KEY, "Authorization": `Bearer ${SUPABASE_ANON_KEY}`, "Content-Type": "application/json", "Prefer": "return=representation" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) { console.error(`sbInsert ${table}:`, e); return null; }
}

async function sbDelete(table, filter) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${filter}`, {
      method: 'DELETE',
      headers: { "apikey": SUPABASE_ANON_KEY, "Authorization": `Bearer ${SUPABASE_ANON_KEY}` }
    });
    return res.ok;
  } catch (e) { console.error(`sbDelete ${table}:`, e); return false; }
}

async function sbUpdate(table, filter, data) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${filter}`, {
      method: 'PATCH',
      headers: { "apikey": SUPABASE_ANON_KEY, "Authorization": `Bearer ${SUPABASE_ANON_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    return res.ok;
  } catch (e) { console.error(`sbUpdate ${table}:`, e); return false; }
}

// ==== ФУНКЦИИ ДЛЯ ТАБЛИЦ ====
async function getNewsFromDB() { return await sbGet('news', '&order=id.asc'); }
async function getHotlinesFromDB() { return await sbGet('hotlines', '&order=id.asc'); }
async function getAdministrationFromDB() { return await sbGet('administration', '&order=id.asc'); }
async function getGroupsFromDB() { return await sbGet('groups', '&order=name.asc'); }
async function getGroupStudentsFromDB(groupName) { return await sbGet('group_students', `&group_name=eq.${encodeURIComponent(groupName)}`); }
async function getTeacherSubjectsFromDB(teacherFio) { return await sbGet('teacher_subjects', `&teacher_fio=eq.${encodeURIComponent(teacherFio)}`); }
async function getMaterialsFromDB(groupName, subjectName) { return await sbGet('subject_materials', `&group_name=eq.${encodeURIComponent(groupName)}&subject_name=eq.${encodeURIComponent(subjectName)}&order=id.asc`); }
async function getImportantFromDB(fio) { return await sbGet('important', `&to_fio=eq.${encodeURIComponent(fio)}&order=id.desc`); }
async function getChatFromDB(a, b) {
  const [x, y] = [a, b].sort();
  return await sbGet('chats', `&or=(and(from_fio.eq.${encodeURIComponent(x)},to_fio.eq.${encodeURIComponent(y)}),and(from_fio.eq.${encodeURIComponent(y)},to_fio.eq.${encodeURIComponent(x)}))&order=id.asc`);
}
async function getNotificationsFromDB(groupName) { return await sbGet('notifications', groupName ? `&group_name=eq.${encodeURIComponent(groupName)}&order=id.desc` : '&order=id.desc'); }
async function getRatingsFromDB(fio) { return await sbGet('user_ratings', `&to_fio=eq.${encodeURIComponent(fio)}&order=id.desc`); }

// ==== ПОЛЬЗОВАТЕЛИ ====
async function getUsersFromDB() {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/users?select=*`, {
      headers: { "apikey": SUPABASE_ANON_KEY, "Authorization": `Bearer ${SUPABASE_ANON_KEY}`, "Content-Type": "application/json" }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) { console.error("Ошибка загрузки пользователей:", e); return []; }
}

async function findUserInDB(fio) {
  const users = await getUsersFromDB();
  return users.find(u => u.fio.trim().toLowerCase() === fio.trim().toLowerCase());
}

function getCurrentUser() {
  return loadFromStorage('currentUser') || JSON.parse(sessionStorage.getItem('currentUser') || 'null');
}

// ==== ЖУРНАЛ ====
function getJournal(group, subject) { return loadFromStorage('journal_' + group + '_' + subject) || { dates: [], rows: [] }; }
function saveJournal(group, subject, journal) { saveToStorage('journal_' + group + '_' + subject, journal); }

// ==== УВЕДОМЛЕНИЯ ====
function addNotification(group, text) {
  const all = loadFromStorage('notifications') || [];
  all.push({ group, text, date: new Date().toLocaleString('ru-RU'), read: false });
  saveToStorage('notifications', all);
}
function getNotifications(group) {
  const all = loadFromStorage('notifications') || [];
  return group ? all.filter(n => n.group === group) : all;
}

// ==== ВАЖНЫЕ ====
function addImportant(toFio, fromFio, text) {
  const all = loadFromStorage('important') || [];
  all.push({ to: toFio, from: fromFio, text, date: new Date().toLocaleString('ru-RU'), read: false });
  saveToStorage('important', all);
}
function getImportant(toFio) {
  const all = loadFromStorage('important') || [];
  return all.filter(m => m.to === toFio);
}

// ==== ЧАТЫ ====
function chatKey(a, b) { return [a, b].sort().join('|'); }
function getChats() { return loadFromStorage('chats') || {}; }
function saveChats(chats) { saveToStorage('chats', chats); }
function getChatMessages(a, b) { return (getChats()[chatKey(a, b)] || []); }
function addChatMessage(from, to, text, fileName) {
  const chats = getChats(); const key = chatKey(from, to);
  if (!chats[key]) chats[key] = [];
  chats[key].push({ from, to, text: text || '', file: fileName || '', date: new Date().toLocaleString('ru-RU') });
  saveChats(chats);
}
function clearChat(a, b) { const chats = getChats(); delete chats[chatKey(a, b)]; saveChats(chats); }
function getChatPartners(fio) {
  const chats = getChats(); const partners = new Set();
  Object.keys(chats).forEach(key => {
    const [a, b] = key.split('|');
    if (a === fio) partners.add(b);
    if (b === fio) partners.add(a);
  });
  return [...partners];
}

// ==== ОЦЕНКИ ====
function addUserRating(toFio, fromFio, rating, comment) {
  const all = loadFromStorage('userRatings') || [];
  all.push({ to: toFio, from: fromFio, rating, comment, date: new Date().toLocaleString('ru-RU') });
  saveToStorage('userRatings', all);
}
function getUserRatings(toFio) {
  const all = loadFromStorage('userRatings') || [];
  return all.filter(r => r.to === toFio);
}

// ==== АВАТАРКИ ====
function getAvatar(fio) { return localStorage.getItem('avatar_' + fio) || null; }
function saveAvatar(fio, dataUrl) { localStorage.setItem('avatar_' + fio, dataUrl); }
function removeAvatar(fio) { localStorage.removeItem('avatar_' + fio); }

function resizeImage(file, maxSize = 200) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        if (w > h && w > maxSize) { h = Math.round(h * maxSize / w); w = maxSize; }
        else if (h > maxSize) { w = Math.round(w * maxSize / h); h = maxSize; }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ==== ПРЕДМЕТЫ ====
function getSubjects(group) { return loadFromStorage('subjects_' + group) || DATA.subjects[group] || []; }
function saveSubjects(group, subjects) { saveToStorage('subjects_' + group, subjects); }
function addSubjectToGroup(group, subject) {
  const list = getSubjects(group).slice();
  if (list.find(s => s.name === subject.name)) return false;
  list.push(subject);
  saveSubjects(group, list);
  return true;
}
function removeSubjectFromGroup(group, subjectName) {
  const list = getSubjects(group).filter(s => s.name !== subjectName);
  saveSubjects(group, list);
}