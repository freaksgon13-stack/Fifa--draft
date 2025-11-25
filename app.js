(function(){
  const FORMATIONS = {
    "4-4-2": ["GK","LB","CB","CB2","RB","LM","CM","CM2","RM","ST","ST2"],
    "4-3-3": ["GK","LB","CB","CB2","RB","LM","CM","RM","LW","ST","RW"],
    "3-5-2": ["GK","CB","CB2","CB3","LM","CM","CM2","CM3","RM","ST","ST2"]
  };

  const formationEl = document.getElementById('formation');
  const generateBtn = document.getElementById('generate');
  const resetBtn = document.getElementById('reset');
  const openPackBtn = document.getElementById('openPack');
  const packType = document.getElementById('packType');
  const draftArea = document.getElementById('draftArea');
  const selectedList = document.getElementById('selectedList');
  const chemistryEl = document.getElementById('chemistry');
  const packResults = document.getElementById('packResults');

  Object.keys(FORMATIONS).forEach(f=>{
    const opt = document.createElement('option'); opt.value=f; opt.textContent=f;
    formationEl.appendChild(opt);
  });

  let currentPositions = FORMATIONS[formationEl.value || Object.keys(FORMATIONS)[0]];
  let selectedTeam = {};

  function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; }

  function makeColumn(pos){
    const col = document.createElement('div'); col.className='column';
    const lbl = document.createElement('div'); lbl.className='posLabel'; lbl.textContent=pos; col.appendChild(lbl);
    let candidates = PLAYERS.filter(p=>{
      if(pos.startsWith('CB')) return p.pos==='CB';
      if(['LM','RM'].includes(pos)) return ['LW','RW','LM','RM','CM'].includes(p.pos);
      return p.pos===pos;
    });
    if(candidates.length < 5) candidates = PLAYERS.slice(); // fallback
    candidates = shuffle(candidates).slice(0,5);
    candidates.forEach(p=>{
      const card = document.createElement('div'); card.className='card';
      const img = document.createElement('img'); img.src = p.img; img.alt=p.name;
      const meta = document.createElement('div'); meta.className='meta';
      meta.innerHTML = `<div class="name">${p.name}</div><div class="ovr">OVR ${p.ovr}</div>`;
      card.appendChild(img); card.appendChild(meta);
      card.addEventListener('click', ()=>{ selectedTeam[pos]=p; renderSelected(); });
      col.appendChild(card);
    });
    return col;
  }

  function renderDraft(){
    draftArea.innerHTML='';
    currentPositions.forEach(pos=> draftArea.appendChild(makeColumn(pos)));
  }

  function renderSelected(){
    selectedList.innerHTML='';
    currentPositions.forEach(pos=>{
      const li=document.createElement('li');
      li.textContent = pos + ': ' + (selectedTeam[pos] ? selectedTeam[pos].name + ' (OVR ' + selectedTeam[pos].ovr + ')' : '----');
      selectedList.appendChild(li);
    });
    // chemistry stub: count icons in team
    const iconCount = Object.values(selectedTeam).filter(p=>p && p.type==='icon').length;
    chemistryEl.textContent = iconCount;
  }

  generateBtn.addEventListener('click', ()=>{ currentPositions = FORMATIONS[formationEl.value]; selectedTeam={}; renderSelected(); renderDraft(); });
  resetBtn.addEventListener('click', ()=>{ selectedTeam={}; renderSelected(); });

  openPackBtn.addEventListener('click', ()=>{
    const type = packType.value;
    // simple weighted pack generator: icons rare
    let pool = PLAYERS.filter(p=> type==='gold' ? p.type!=='icon' : p.type==='icon' );
    if(pool.length===0) pool = PLAYERS.slice();
    const picked = shuffle(pool).slice(0,3);
    const container = document.createElement('div'); container.className='pack-card';
    picked.forEach(p=>{
      const el = document.createElement('div'); el.className='card'; el.innerHTML = `<img src='${p.img}'><div class='meta'><div>${p.name}</div><div class='ovr'>OVR ${p.ovr}</div></div>`;
      container.appendChild(el);
    });
    packResults.prepend(container);
  });

  // initial render
  renderSelected();
  renderDraft();
})();
