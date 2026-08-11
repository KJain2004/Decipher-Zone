let state = {
  personal:{ name:'', title:'', email:'', phone:'', location:'', link:'', summary:'' },
  experience:[],
  education:[],
  skills:[]
};
let uidCounter = 1;
const uid = () => uidCounter++;
let dragSource = null;
let zoomLevel = 1;
const ACCENTS = ['#c08a3e', '#4f7a8c', '#7a5c9e', '#a14b4b', '#4c8a5f'];

/* ---------- Personal ---------- */
function updatePersonal(key, value){
  state.personal[key] = value;
  if(key === 'summary'){
    const count = document.getElementById('summary-count');
    count.textContent = `${value.length} / 500`;
    count.className = 'char-count' + (value.length > 500 ? ' over' : value.length > 400 ? ' warn' : '');
  }
  renderPreview();
  updateCompleteness();
}

/* ---------- Experience ---------- */
function addExperience(){
  state.experience.push({ id:uid(), role:'', company:'', location:'', start:'', end:'', bullets:'' });
  renderExperienceForm(true);
  renderPreview();
  updateCompleteness();
}
function removeExperience(id, ev){
  const card = ev.target.closest('.entry-card');
  card.classList.add('card-leave');
  card.addEventListener('transitionend', () => {
    state.experience = state.experience.filter(e => e.id !== id);
    renderExperienceForm();
    renderPreview();
    updateCompleteness();
  }, { once:true });
}
function updateExperience(id, key, value){
  const entry = state.experience.find(e => e.id === id);
  if(!entry) return;
  entry[key] = value;
  renderPreview();
  updateCompleteness();
}
function renderExperienceForm(justAdded){
  const container = document.getElementById('experience-list');
  container.innerHTML = state.experience.map((e, i) => `
    <div class="entry-card" draggable="true" data-id="${e.id}"
      ondragstart="dragStart(event, ${e.id}, 'experience')"
      ondragend="dragEndCard(event)"
      ondragover="dragOverCard(event)"
      ondragleave="dragLeaveCard(event)"
      ondrop="dropCard(event, ${e.id}, 'experience')">
      <div class="entry-head">
        <div class="entry-head-left">
          <span class="drag-handle">⋮⋮</span>
          <span class="entry-label">Role ${i+1}</span>
        </div>
        <button class="remove-btn" onclick="removeExperience(${e.id}, event)">Remove</button>
      </div>
      <div class="field-row">
        <div><label>Role / title</label><input type="text" value="${esc(e.role)}" placeholder="Software Developer" oninput="updateExperience(${e.id},'role',this.value)"></div>
        <div><label>Company</label><input type="text" value="${esc(e.company)}" placeholder="Company name" oninput="updateExperience(${e.id},'company',this.value)"></div>
      </div>
      <div class="field-row">
        <div><label>Location</label><input type="text" value="${esc(e.location)}" placeholder="Jaipur, India" oninput="updateExperience(${e.id},'location',this.value)"></div>
        <div><label>Start — End</label>
          <div style="display:flex;gap:6px;">
            <input type="text" style="width:50%" value="${esc(e.start)}" placeholder="Jan 2024" oninput="updateExperience(${e.id},'start',this.value)">
            <input type="text" style="width:50%" value="${esc(e.end)}" placeholder="Present" oninput="updateExperience(${e.id},'end',this.value)">
          </div>
        </div>
      </div>
      <label>Highlights (one per line)</label>
      <textarea placeholder="Built X reducing Y by Z%&#10;Led migration from A to B" oninput="updateExperience(${e.id},'bullets',this.value)">${esc(e.bullets)}</textarea>
    </div>
  `).join('');
  if(justAdded){
    const cards = container.querySelectorAll('.entry-card');
    const last = cards[cards.length - 1];
    if(last){
      last.classList.add('card-enter-init');
      requestAnimationFrame(() => requestAnimationFrame(() => last.classList.remove('card-enter-init')));
    }
  }
}

/* ---------- Education ---------- */
function addEducation(){
  state.education.push({ id:uid(), school:'', degree:'', start:'', end:'' });
  renderEducationForm(true);
  renderPreview();
  updateCompleteness();
}
function removeEducation(id, ev){
  const card = ev.target.closest('.entry-card');
  card.classList.add('card-leave');
  card.addEventListener('transitionend', () => {
    state.education = state.education.filter(e => e.id !== id);
    renderEducationForm();
    renderPreview();
    updateCompleteness();
  }, { once:true });
}
function updateEducation(id, key, value){
  const entry = state.education.find(e => e.id === id);
  if(!entry) return;
  entry[key] = value;
  renderPreview();
  updateCompleteness();
}
function renderEducationForm(justAdded){
  const container = document.getElementById('education-list');
  container.innerHTML = state.education.map((e, i) => `
    <div class="entry-card" draggable="true" data-id="${e.id}"
      ondragstart="dragStart(event, ${e.id}, 'education')"
      ondragend="dragEndCard(event)"
      ondragover="dragOverCard(event)"
      ondragleave="dragLeaveCard(event)"
      ondrop="dropCard(event, ${e.id}, 'education')">
      <div class="entry-head">
        <div class="entry-head-left">
          <span class="drag-handle">⋮⋮</span>
          <span class="entry-label">Education ${i+1}</span>
        </div>
        <button class="remove-btn" onclick="removeEducation(${e.id}, event)">Remove</button>
      </div>
      <div class="field-row">
        <div><label>Institution</label><input type="text" value="${esc(e.school)}" placeholder="JECRC University" oninput="updateEducation(${e.id},'school',this.value)"></div>
        <div><label>Degree</label><input type="text" value="${esc(e.degree)}" placeholder="MCA" oninput="updateEducation(${e.id},'degree',this.value)"></div>
      </div>
      <div class="field-row">
        <div><label>Start</label><input type="text" value="${esc(e.start)}" placeholder="2022" oninput="updateEducation(${e.id},'start',this.value)"></div>
        <div><label>End</label><input type="text" value="${esc(e.end)}" placeholder="2024" oninput="updateEducation(${e.id},'end',this.value)"></div>
      </div>
    </div>
  `).join('');
  if(justAdded){
    const cards = container.querySelectorAll('.entry-card');
    const last = cards[cards.length - 1];
    if(last){
      last.classList.add('card-enter-init');
      requestAnimationFrame(() => requestAnimationFrame(() => last.classList.remove('card-enter-init')));
    }
  }
}

/* ---------- Drag & drop reordering ---------- */
function dragStart(ev, id, type){
  dragSource = { id, type };
  ev.dataTransfer.effectAllowed = 'move';
  ev.currentTarget.classList.add('dragging');
}
function dragEndCard(ev){
  ev.currentTarget.classList.remove('dragging');
}
function dragOverCard(ev){
  ev.preventDefault();
  ev.currentTarget.classList.add('drag-over');
}
function dragLeaveCard(ev){
  ev.currentTarget.classList.remove('drag-over');
}
function dropCard(ev, targetId, type){
  ev.preventDefault();
  ev.currentTarget.classList.remove('drag-over');
  if(!dragSource || dragSource.type !== type || dragSource.id === targetId) return;
  const list = type === 'experience' ? state.experience : state.education;
  const fromIdx = list.findIndex(x => x.id === dragSource.id);
  const toIdx = list.findIndex(x => x.id === targetId);
  if(fromIdx === -1 || toIdx === -1) return;
  const [moved] = list.splice(fromIdx, 1);
  list.splice(toIdx, 0, moved);
  dragSource = null;
  if(type === 'experience') renderExperienceForm(); else renderEducationForm();
  renderPreview();
}

/* ---------- Skills ---------- */
function addSkill(){
  const input = document.getElementById('skill-input');
  const value = input.value.trim();
  if(!value) return;
  state.skills.push(value);
  input.value = '';
  renderSkillsForm(true);
  renderPreview();
  updateCompleteness();
  input.focus();
}
function removeSkill(index){
  state.skills.splice(index, 1);
  renderSkillsForm();
  renderPreview();
  updateCompleteness();
}
function renderSkillsForm(justAdded){
  const container = document.getElementById('skills-form');
  container.innerHTML = state.skills.map((s, i) => `
    <div class="chip">${esc(s)}<button onclick="removeSkill(${i})">×</button></div>
  `).join('');
  if(justAdded){
    const chips = container.querySelectorAll('.chip');
    const last = chips[chips.length - 1];
    if(last){
      last.classList.add('chip-enter-init');
      requestAnimationFrame(() => requestAnimationFrame(() => last.classList.remove('chip-enter-init')));
    }
  }
}

/* ---------- Customize: accent + density ---------- */
function renderSwatches(){
  const container = document.getElementById('swatches');
  container.innerHTML = ACCENTS.map(color => `
    <div class="swatch${color === state.style.accent ? ' active' : ''}" style="background:${color}" onclick="setAccent('${color}')"></div>
  `).join('');
}
function setAccent(color){
  state.style.accent = color;
  document.documentElement.style.setProperty('--accent', color);
  renderSwatches();
}
function setDensity(mode){
  state.style.density = mode;
  document.querySelectorAll('#density-toggle button').forEach(b => {
    b.classList.toggle('active', b.dataset.density === mode);
  });
  document.getElementById('paper').classList.toggle('compact', mode === 'compact');
}

/* ---------- Zoom ---------- */
function adjustZoom(delta){
  zoomLevel = Math.min(1.2, Math.max(0.6, +(zoomLevel + delta).toFixed(2)));
  document.getElementById('paper-scale').style.transform = `scale(${zoomLevel})`;
  document.getElementById('zoom-label').textContent = `${Math.round(zoomLevel * 100)}%`;
}

/* ---------- Completeness meter ---------- */
function updateCompleteness(){
  const p = state.personal;
  const checks = [
    !!p.name,
    !!p.title,
    !!p.email,
    !!p.phone,
    !!p.location,
    p.summary.length > 20,
    state.experience.some(e => e.role && e.company),
    state.education.some(e => e.school && e.degree),
    state.skills.length >= 3
  ];
  const filled = checks.filter(Boolean).length;
  const pct = Math.round((filled / checks.length) * 100);
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('pct-label').textContent = pct + '% complete';
}

/* ---------- Export ---------- */
async function capturePaperForExport(){
  const scaleWrapper = document.getElementById('paper-scale');
  const previousTransform = scaleWrapper.style.transform;
  scaleWrapper.style.transform = 'none';

  const canvas = await html2canvas(document.getElementById('paper'), {
    backgroundColor: '#ffffff',
    scale: 2,
    useCORS: true,
    logging: false
  });

  scaleWrapper.style.transform = previousTransform;
  return canvas;
}

async function downloadAsPng(){
  if(typeof html2canvas === 'undefined'){
    alert('PNG export could not be loaded right now.');
    return;
  }

  const canvas = await capturePaperForExport();
  const link = document.createElement('a');
  link.download = 'resume.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

async function downloadAsPdf(){
  if(typeof html2canvas === 'undefined' || typeof window.jspdf === 'undefined'){
    alert('PDF export could not be loaded right now.');
    return;
  }

  const canvas = await capturePaperForExport();
  const imgData = canvas.toDataURL('image/png');
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' });

  const pageWidth = pdf.internal.pageSize.getWidth() - 40;
  const pageHeight = pdf.internal.pageSize.getHeight() - 40;
  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = 20;

  pdf.addImage(imgData, 'PNG', 20, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  while(heightLeft > 0){
    position = heightLeft - imgHeight + 20;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 20, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  pdf.save('resume.pdf');
}

function handlePrint(){
  const savedZoom = zoomLevel;
  document.getElementById('paper-scale').style.transform = 'none';
  window.print();
  document.getElementById('paper-scale').style.transform = `scale(${savedZoom})`;
}

/* ---------- Helpers ---------- */
function esc(str){
  return (str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function bulletsToLi(bullets){
  return bullets.split('\n').map(b => b.trim()).filter(Boolean).map(b => `<li>${esc(b)}</li>`).join('');
}

/* ---------- Preview render ---------- */
function renderPreview(){
  const p = state.personal;
  const paper = document.getElementById('paper');

  const contactParts = [p.email, p.phone, p.location, p.link].filter(Boolean);

  const expHtml = state.experience.length ? state.experience.map(e => `
    <div class="r-entry">
      <div class="r-entry-top">
        <span class="r-role">${esc(e.role) || 'Role title'}</span>
        <span class="r-dates">${[esc(e.start), esc(e.end)].filter(Boolean).join(' — ')}</span>
      </div>
      <div class="r-org-line">
        <span>${esc(e.company) || 'Company'}</span>
        <span class="loc">${esc(e.location)}</span>
      </div>
      ${e.bullets ? `<ul class="r-bullets">${bulletsToLi(e.bullets)}</ul>` : ''}
    </div>
  `).join('') : `<div class="r-empty">Add a role to see it appear here.</div>`;

  const eduHtml = state.education.length ? state.education.map(e => `
    <div class="r-entry">
      <div class="r-entry-top">
        <span class="r-role">${esc(e.school) || 'Institution'}</span>
        <span class="r-dates">${[esc(e.start), esc(e.end)].filter(Boolean).join(' — ')}</span>
      </div>
      <div class="r-org-line"><span>${esc(e.degree)}</span></div>
    </div>
  `).join('') : `<div class="r-empty">Add your education to see it appear here.</div>`;

  const skillsHtml = state.skills.length
    ? `<div class="r-skills">${state.skills.map(s => `<span class="r-skill">${esc(s)}</span>`).join('')}</div>`
    : `<div class="r-empty">Add skills to see them appear here.</div>`;

  paper.innerHTML = `
    <div class="r-name">${esc(p.name) || 'Your Name'}</div>
    ${p.title ? `<div class="r-title">${esc(p.title)}</div>` : ''}
    <div class="r-contact">${contactParts.length ? contactParts.map(c => `<span>${esc(c)}</span>`).join('') : '<span>Your contact details will show here</span>'}</div>

    ${p.summary ? `
    <div class="r-section">
      <div class="r-heading">Summary</div>
      <div class="r-summary">${esc(p.summary)}</div>
    </div>` : ''}

    <div class="r-section">
      <div class="r-heading">Experience</div>
      ${expHtml}
    </div>

    <div class="r-section">
      <div class="r-heading">Education</div>
      ${eduHtml}
    </div>

    <div class="r-section">
      <div class="r-heading">Skills</div>
      ${skillsHtml}
    </div>
  `;
}

/* ---------- Init ---------- */
state.style = { accent: ACCENTS[0], density: 'comfortable' };
renderSwatches();
addExperience();
addEducation();
renderSkillsForm();
renderPreview();
updateCompleteness();