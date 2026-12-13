
const P=n=>String(n).padStart(2,'0'),Y=d=>d.getFullYear()+'-'+P(d.getMonth()+1)+'-'+P(d.getDate());
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const $=id=>document.getElementById(id);
const f12=t=>{const[h,m]=t.split(':').map(Number);return(h%12||12)+':'+P(m)+' '+(h<12?'AM':'PM')};
const endT=t=>{const[h,m]=t.time.split(':').map(Number),e=h*60+m+t.dur;return P(Math.floor(e/60)%24)+':'+P(e%60)};
const PER=[['Morning','☀️','#fff0dc'],['Afternoon','🌤️','#e6efff'],['Evening','🌙','#e9e3ff'],['Night','⭐','#ddf6ea']];
const per=t=>{const h=+t.time.slice(0,2);return h<12?0:h<17?1:h<21?2:3};
const nice=d=>d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
const MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const cur=localStorage.getItem('timebloomCurrent');
if(!cur)location.replace('login.html');
let users=[];try{users=JSON.parse(localStorage.getItem('timebloomUsers'))||[]}catch(e){}
const me=users.find(u=>u.user===cur)||{user:cur,email:'',pass:''};
const KEY='timebloomTasks_'+cur;
let tasks0=[];try{tasks0=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){}
const S={user:{name:me.user,email:me.email,pass:me.pass},tasks:tasks0};
let view=document.body.dataset.page,edit=sessionStorage.getItem('tbEdit'),prio='Medium',cal,sel;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S.tasks));const i=users.findIndex(u=>u.user===cur);
 if(i>=0){users[i]={user:S.user.name,email:S.user.email,pass:S.user.pass};localStorage.setItem('timebloomUsers',JSON.stringify(users))}}catch(e){}}
const toast=(h)=>{const e=document.createElement('div');e.className='tst';e.innerHTML=h;$('toast').appendChild(e);setTimeout(()=>e.remove(),7000)};
function beep(){try{const a=new(window.AudioContext||window.webkitAudioContext)();[0,.35,.7].forEach(d=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.25,a.currentTime+d);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+d+.28);o.start(a.currentTime+d);o.stop(a.currentTime+d+.3)})}catch(e){}}
function notify(title,body){toast('<b>'+title+'</b><br>'+body);beep();try{if(Notification.permission==='granted')new Notification(title,{body})}catch(e){}}
/* nav */
const NAV=[['home','🏠','Home'],['add','➕','Add Task'],['calendar','📅','Calendar'],['progress','📊','Progress'],['profile','👤','Profile']];
const PAGES={home:'home.html',add:'addtask.html',today:'today.html',tomorrow:'tomorrow.html',calendar:'calendar.html',progress:'progress.html',profile:'profile.html'};
function go(v){location.href=PAGES[v]}
function setEdit(id){sessionStorage.setItem('tbEdit',id);go('add')}
function logout(){localStorage.removeItem('timebloomCurrent');location.href='login.html'}
function buildNav(){const act=({today:'home',tomorrow:'home'})[view]||view;
 $('nav').innerHTML=NAV.map(n=>`<a class="nv ${n[0]===act?'on':''}" href="${PAGES[n[0]]}">${n[1]} ${n[2]}</a>`).join('')+'<button class="nv lo" onclick="logout()">↪ Logout</button>'}
const tasksOn=d=>S.tasks.filter(t=>t.date===d).sort((a,b)=>a.time.localeCompare(b.time));
const hd=(t,sub)=>`<div class="top"><h2>${t}</h2><div class="dt">📅 ${sub||nice(new Date())}</div></div>`;
function chk(t){return`<input type="checkbox" ${t.done?'checked':''} onchange="tog('${t.id}')">`}
function tog(id){const t=S.tasks.find(x=>x.id===id);t.done=!t.done;save();render()}
function del(id){S.tasks=S.tasks.filter(x=>x.id!==id);save();render()}
function render(){if(window.PAGE_RENDER)return window.PAGE_RENDER();const m=$('main'),T=Y(new Date()),N=Y(addD(new Date(),1));
 if(view==='home'){const all=S.tasks,dn=all.filter(t=>t.done).length,run=S.tasks.find(t=>t.endAt&&!t.over&&t.endAt>Date.now());
  m.innerHTML=hd(`Welcome, ${S.user.name}! 👋`)+`<p style="margin:-10px 0 16px;color:var(--mu)">Keep going! You're doing great!</p>`+
  (run?`<div class="run"><div><small>⏳ In progress</small><h3>${run.name}</h3></div><div class="cd" id="cd">--:--</div></div>`:'')+
  `<div class="g3"><div class="card st"><span class="ic">✅</span><div>Total Tasks<b>${all.length}</b></div></div><div class="card st" style="background:#e6f8ee"><span class="ic">🟢</span><div>Completed<b>${dn}</b></div></div><div class="card st" style="background:#fff2de"><span class="ic">🟠</span><div>Pending<b>${all.length-dn}</b></div></div></div>
  <div class="g2"><div class="card"><div class="top" style="margin:0"><h3>Tomorrow's Timetable</h3><span><button class="link" onclick="go('today')">Today</button> · <button class="link" onclick="go('tomorrow')">View All →</button></span></div>
  ${tasksOn(N).slice(0,3).map(t=>`<div class="row">🕒<div class="gr">${t.name}</div><small>${f12(t.time)}</small></div>`).join('')||'<p style="color:var(--mu)">No tasks yet – <a href="addtask.html" style="color:var(--p)">add one</a></p>'}</div>
  <div class="card quote">Dream Big…<br>Plan Better… 🪴</div></div>`}
 else if(view==='add'){const t=edit?S.tasks.find(x=>x.id===edit):{name:'',desc:'',date:T,time:'09:00',dur:60,cat:'Study'};prio=t.prio||prio;
  const dh=t.dur/60,std=[1,2,3].includes(dh);
  m.innerHTML=hd(edit?'✏️ Edit Task':'➕ Add New Task')+`<div class="card"><input class="in" id="tn" placeholder="Enter task name" value="${t.name}"><textarea class="in" id="td" rows="3" placeholder="Enter description (optional)" style="margin-top:10px">${t.desc||''}</textarea>
  <div class="g2" style="grid-template-columns:1fr 1fr;margin-top:10px"><input class="in" type="date" id="tdt" value="${t.date}"><input class="in" type="time" id="ttm" value="${t.time}"></div>
  <label class="l">⏱ How much time do you need?</label><div class="chips"><select class="in" id="tdu" style="width:auto" onchange="$('cu').hidden=this.value!=='c'">${[1,2,3].map(h=>`<option value="${h}" ${dh===h?'selected':''}>${h} Hour${h>1?'s':''}</option>`).join('')}<option value="c" ${std?'':'selected'}>Custom (N Hours)</option></select><input class="in" id="cu" type="number" min="0.25" step="0.25" value="${dh}" style="width:110px" ${std?'hidden':''}></div>
  <label class="l">Priority:</label><div class="chips">${['High','Medium','Low'].map(p=>`<button type="button" class="ch ${p} ${p===prio?'on':''}" onclick="prio='${p}';document.querySelectorAll('.ch').forEach(c=>c.classList.toggle('on',c.textContent==='${p}'))">${p}</button>`).join('')}</div>
  <label class="l">Category:</label><select class="in" id="tc" style="width:200px">${['Study','Work','Health','Fun','Other'].map(c=>`<option ${c===t.cat?'selected':''}>${c}</option>`).join('')}</select>
  <button class="btn" style="width:100%;margin-top:18px" onclick="saveTask()">💾 Save Task</button></div>`}
 else if(view==='today'){m.innerHTML=hd('📋 Today\'s Timetable')+[0,1,2,3].map(p=>{const L=tasksOn(T).filter(t=>per(t)===p);return L.map(t=>`<div class="tt" style="background:${PER[p][2]}"><h4>${PER[p][1]} ${PER[p][0]}</h4><div class="tm">${f12(t.time)} – ${f12(endT(t))}</div><div class="nm">${t.name}</div>${chk(t)}</div>`).join('')}).join('')||'<div class="card">No tasks today. Add one!</div>'}
 else if(view==='tomorrow'){m.innerHTML=hd('📋 Tomorrow\'s Timetable',nice(addD(new Date(),1)))+`<div class="card">${tasksOn(N).map(t=>`<div class="row"><div style="width:190px">${f12(t.time)} – ${f12(endT(t))}</div><div class="gr"><b>${t.name}</b></div><button class="ib" onclick="setEdit('${t.id}')">✏️</button><button class="ib" onclick="del('${t.id}')">🗑️</button></div>`).join('')||'No tasks'}</div><button class="btn" style="margin-top:14px" onclick="go('add')">➕ Add Task</button>`}
 else if(view==='calendar'){const f=new Date(cal.y,cal.m,1).getDay(),dm=new Date(cal.y,cal.m+1,0).getDate(),pm=new Date(cal.y,cal.m,0).getDate();let c='';
  for(let i=f-1;i>=0;i--)c+=`<button class="o">${pm-i}</button>`;
  for(let d=1;d<=dm;d++){const k=cal.y+'-'+P(cal.m+1)+'-'+P(d);c+=`<button class="${k===T?'td':''} ${k===sel?'sl':''} ${tasksOn(k).length?'hv':''}" onclick="sel='${k}';render()">${d}</button>`}
  m.innerHTML=`<div class="g2" style="grid-template-columns:2fr 1fr"><div class="card"><div class="top"><button class="ib" onclick="cm(-1)">‹</button><h2>${MN[cal.m]} ${cal.y}</h2><button class="ib" onclick="cm(1)">›</button></div><div class="cal">${'Sun Mon Tue Wed Thu Fri Sat'.split(' ').map(x=>'<b>'+x+'</b>').join('')}${c}</div></div>
  <div class="card"><h3>Tasks on ${new Date(sel+'T00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'})}</h3>${tasksOn(sel).map(t=>`<div class="row">${chk(t)}<div class="gr">${t.name}<br><small>${f12(t.time)}</small></div></div>`).join('')||'<p style="color:var(--mu);margin-top:10px">No tasks</p>'}<button class="btn" style="margin-top:12px;width:100%" onclick="go('add')">➕ Add</button></div></div>`}
 else if(view==='progress'){const a=S.tasks,dn=a.filter(t=>t.done).length,pc=a.length?Math.round(dn/a.length*100):0,mo=addD(new Date(),-((new Date().getDay()+6)%7)),cnt=[...Array(7)].map((_,i)=>tasksOn(Y(addD(mo,i))).length),mx=Math.max(1,...cnt);
  m.innerHTML=hd('📊 Your Progress','This Week')+`<div class="g3"><div class="card st" style="background:#e6f8ee"><span class="ic">✅</span><div>Completed<b>${dn}</b></div></div><div class="card st" style="background:#e4efff"><span class="ic">📝</span><div>Total Tasks<b>${a.length}</b></div></div><div class="card st" style="background:#eee8ff"><span class="ic">⏳</span><div>Pending<b>${a.length-dn}</b></div></div></div>
  <div class="g2" style="grid-template-columns:1fr 2fr"><div class="card" style="display:grid;place-items:center;gap:10px"><div class="ring" style="background:conic-gradient(var(--ok) ${pc*3.6}deg,#e5e0f7 0)"><div>${pc}%</div></div><b>Overall Progress</b><small>${pc>=70?'Great Job! 🎉':'Keep going! 💪'}</small></div>
  <div class="card"><div class="bars">${cnt.map(n=>`<div style="height:${n/mx*100}%"><span>${n}</span></div>`).join('')}</div><div class="bl">${'Mon Tue Wed Thu Fri Sat Sun'.split(' ').map(d=>'<span>'+d+'</span>').join('')}</div></div></div>`}
 else if(view==='profile'){m.innerHTML=hd('👤 My Profile')+`<div class="card" style="display:flex;gap:30px;align-items:center;flex-wrap:wrap"><div class="av">👩</div><div style="font-size:18px;line-height:2.2"><b>Name :</b> ${S.user.name}<br><b>Email :</b> ${S.user.email}</div></div>
  <div class="chips" style="margin-top:16px"><button class="btn o" onclick="editP()">✏️ Edit Profile</button><button class="btn o" onclick="chPw()">🔒 Change Password</button><button class="btn" style="background:#ffe0e8;color:#c3344a" onclick="logout()">↪ Logout</button></div>`}
}
function cm(n){cal.m+=n;if(cal.m<0){cal.m=11;cal.y--}if(cal.m>11){cal.m=0;cal.y++}render()}
function saveTask(){const n=$('tn').value.trim();if(!n){toast('Please enter a task name');return}
 const du=$('tdu').value==='c'?parseFloat($('cu').value)||1:+$('tdu').value,o={name:n,desc:$('td').value,date:$('tdt').value,time:$('ttm').value,dur:Math.round(du*60),prio,cat:$('tc').value};
 if(!o.date||!o.time){toast('Select date and time');return}
 if(edit)Object.assign(S.tasks.find(x=>x.id===edit),o,{fired:0,over:0,endAt:0});else S.tasks.push({id:'t'+Date.now(),done:false,...o});
 save();toast('✅ Task saved for '+o.date+' at '+f12(o.time));edit=null;sessionStorage.removeItem('tbEdit');setTimeout(()=>go(o.date===Y(new Date())?'today':o.date===Y(addD(new Date(),1))?'tomorrow':'calendar'),700)}
function editP(){const n=prompt('Name',S.user.name);if(n)S.user.name=n;const e=prompt('Email',S.user.email);if(e)S.user.email=e;save();if(S.user.name!==cur){localStorage.setItem('timebloomTasks_'+S.user.name,JSON.stringify(S.tasks));localStorage.removeItem(KEY);localStorage.setItem('timebloomCurrent',S.user.name);location.reload();return}render()}
function chPw(){const p=prompt('New password');if(p){S.user.pass=p;save();toast('Password changed')}}
/* alarm + countdown engine */
setInterval(()=>{const now=Date.now();let ch=0;
 S.tasks.forEach(t=>{const st=new Date(t.date+'T'+t.time).getTime(),en=st+t.dur*60000;
  if(!t.fired&&now>=st&&now<en){t.fired=1;t.endAt=en;ch=1;if(now-st<60000)notify('⏰ '+t.name,'It\'s time to start! Timer: '+(t.dur%60?t.dur+' min':t.dur/60+' hour'+(t.dur>60?'s':'')))}
  if(t.fired&&!t.over&&now>=t.endAt){t.over=1;ch=1;notify('✅ Time is over!','Allocated time for "'+t.name+'" has ended. Tick it as done!')}});
 if(ch){save();if(view==='home'||view==='today')render()}
 const c=$('cd'),r=S.tasks.find(t=>t.endAt&&!t.over&&t.endAt>now);if(c&&r){const s=Math.max(0,Math.round((r.endAt-now)/1000));c.textContent=(s>=3600?P(Math.floor(s/3600))+':':'')+P(Math.floor(s%3600/60))+':'+P(s%60)}},1000);
if(view!=='add'){sessionStorage.removeItem('tbEdit');edit=null}
{const d=new Date();cal={y:d.getFullYear(),m:d.getMonth()};sel=Y(d)}
buildNav();render();
try{if('Notification' in window&&Notification.permission==='default')Notification.requestPermission()}catch(e){}
