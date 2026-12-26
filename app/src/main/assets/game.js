const $=id=>document.getElementById(id);
const defaults={coins:240,gems:12,hunger:72,mood:94,energy:68,clean:88,health:100,bond:42,intellect:18,social:12,xp:20,level:2,stage:0,feed:0,plays:0,washed:0,day:1,items:[],last:Date.now(),sleeping:false,records:{coin:0,jump:0,puzzle:0,rhythm:0,fishing:0},gamesPlayed:0,collectibles:['Лунная звезда'],claimedQuests:[],questDay:new Date().toDateString()};
let S={...defaults,...JSON.parse(localStorage.getItem('lumitama-save')||'{}')};S.records={...defaults.records,...(S.records||{})};S.collectibles=S.collectibles||[];S.skins=S.skins||['default'];S.claimedQuests=S.claimedQuests||[];
const statInfo=[['hunger','🍗','Голод','#ffb54d'],['mood','😊','Настроение','#ef78d8'],['energy','⚡','Энергия','#50dfff'],['clean','💧','Чистота','#4acbff'],['health','💗','Здоровье','#62e69b'],['bond','💕','Привязанность','#f26ce5'],['intellect','🧠','Интеллект','#aa7aff'],['social','👥','Социализация','#9e83ff']];
const goods=[
 ['🥣','Сухой корм',50,'hunger',18,'food'],['🐟','Рыбка',120,'hunger',30,'food'],['🍣','Суши',180,'hunger',38,'food'],['🥛','Молоко',80,'mood',14,'food'],['🫐','Ягоды',100,'health',12,'food'],
 ['🧸','Мягкая игрушка',150,'bond',10,'toy'],['🪀','Неон-йо-йо',220,'mood',24,'toy'],
 ['🧴','Шампунь',90,'clean',28,'care'],
 ['🛏️','Лунная кровать',350,'energy',20,'decor'],
 ['🎀','Бантик',280,'bond',18,'special']
];
let shopFilter='all';
function save(){S.last=Date.now();localStorage.setItem('lumitama-save',JSON.stringify(S));}
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),1900)}
function clamp(v){return Math.max(0,Math.min(100,v))}
function render(){\n ['hunger','mood','energy','clean','health','bond','intellect','social'].forEach(k=>S[k]=clamp(S[k]));
 if($('roomMood'))$('roomMood').textContent=S.sleeping?'Люми отдыхает zZ':S.mood>70?'Люми счастлива ✦':S.mood>35?'Люми хочет внимания':'Люми грустит…';
 $('coins').textContent=Math.max(0,Math.floor(S.coins));$('gems').textContent=S.gems;$('bond').textContent=S.bond;$('stage').textContent=(['Яйцо','Малыш','Подросток','Взрослая'][Math.min(3,S.stage)])+' · ур. '+S.level;
 $('stats').innerHTML=statInfo.map(([k,ic,n,c])=>`<div class="stat"><div class="statline"><span>${ic} ${n}</span><b>${Math.round(clamp(S[k]))}%</b></div><div class="bar"><div class="fill" style="width:${clamp(S[k])}%;background:linear-gradient(90deg,${c},#c77aff)"></div></div></div>`).join('');
 $('xptext').textContent=`${S.xp} / 100 XP`;$('xpbar').style.width=S.xp+'%';
 $('shopitems').innerHTML=goods.map((g,i)=>({g,i})).filter(x=>shopFilter==='all'||x.g[5]===shopFilter).map(({g,i})=>`<button class="item" onclick="buy(${i})"><div class="emoji">${g[0]}</div><strong>${g[1]}</strong><small>🪙 ${g[2]}</small></button>`).join('');
 const qdata=[['Покорми Люми',S.feed>0,40],['Поиграй с Люми',S.plays>0,50],['Наведи порядок',S.washed>0,30],['Сыграй в аркаду',S.gamesPlayed>0,60]];
 $('questlist').innerHTML=qdata.map((q,i)=>{let done=q[1],claimed=S.claimedQuests.includes(i);return `<div class="row" style="padding:9px 0;border-bottom:1px solid #573b78"><span>${done?'✅':'⬜'} ${q[0]}</span><button class="secondary" ${!done||claimed?'disabled':''} onclick="claim(${i})">${claimed?'Получено':done?'Забрать '+q[2]+' 🪙':'Награда: '+q[2]+' 🪙'}</button></div>`}).join('');
 if($('collectibles'))$('collectibles').innerHTML=(S.collectibles.length?S.collectibles:['Пока пусто']).map((v,i)=>`<div class="item"><div class="emoji">${v==='Лунная звезда'?'🌙':'✨'}</div><strong>${v}</strong><small>Найдено</small></div>`).join('');
 if($('recordList'))$('recordList').innerHTML=Object.entries({coin:'Монетный дождь',jump:'Fox Jump',puzzle:'Pixel Puzzle',rhythm:'Neon Rhythm',fishing:'Рыбалка'}).map(([k,n])=>`<div class="row" style="padding:5px 0"><span>${n}</span><b>${S.records[k]||0}</b></div>`).join('');
 $('diary').textContent=`День ${S.day}. Люми провела с тобой время. Уровень дружбы: ${S.bond}. Предметов в сумке: ${S.items.length}.`;
 $('evolutionText').textContent=S.level>=11?'Люми готова раскрыть следующую форму!':'До следующей большой стадии: '+Math.max(0,11-S.level)+' уровней.';
}
function act(a){
  playSfx(a==='feed'?'eat':a==='play'?'happy':a==='wash'?'sparkle':a==='sleep'?'sleep':'pet');
  setPetPose(a==='play'?2:a==='sleep'?4:a==='pet'?1:0);
 if(a==='feed'){if(S.coins<50)return toast('Нужно 50 монет на корм');S.coins-=50;S.hunger=clamp(S.hunger+25);S.mood=clamp(S.mood+4);S.feed++;S.xp+=5;toast('Ням-ням! Люми довольна 🥣')}
 if(a==='play'){if(S.energy<12)return toast('Люми устала. Пусть отдохнёт');S.energy-=12;S.mood=clamp(S.mood+14);S.bond=clamp(S.bond+4);S.plays++;S.xp+=8;toast('Люми весело играет! 🎾')}
 if(a==='wash'){S.clean=clamp(S.clean+35);S.mood=clamp(S.mood+3);S.washed++;S.xp+=4;toast('Люми сияет чистотой ✨')}
 if(a==='sleep'){S.energy=clamp(S.energy+28);S.health=clamp(S.health+4);S.sleeping=!S.sleeping;toast(S.sleeping?'Спокойной ночи, Люми 🌙':'Люми проснулась! ☀️')}
 if(a==='pet'){S.bond=clamp(S.bond+5);S.mood=clamp(S.mood+6);toast('Мурр... Люми любит внимание 💗')}
 S.xp=clamp(S.xp);if(S.xp>=100){S.xp-=100;S.level++;S.coins+=50;toast('Новый уровень! +50 монет ⭐')}save();render();drawPet();
}
function setShopFilter(filter){shopFilter=filter;document.querySelectorAll('#shopfilters button').forEach(b=>{b.style.borderColor=b.dataset.filter===filter?'#ed83ff':'#7851a8';b.style.boxShadow=b.dataset.filter===filter?'0 0 10px #d45aff55':'none'});render()}
function buy(i){let g=goods[i];if(S.coins<g[2])return toast('Не хватает монет 🪙');S.coins-=g[2];S[g[3]]=clamp(S[g[3]]+g[4]);S.items.push(g[1]);if(g[5]==='toy'){S.plays++;S.mood=clamp(S.mood+5)}if(g[5]==='decor'){S.energy=clamp(S.energy+3);S.bond=clamp(S.bond+2)}S.xp+=3;save();render();toast('Куплено: '+g[1]+'!')}
function claim(i){let keys=['feed','plays','washed'];if(S[keys[i]]<=0)return toast('Сначала выполни задание');let flag='q'+i;if(S[flag])return toast('Награда уже получена');S[flag]=true;S.coins+=[40,50,30][i];save();render();toast('Награда получена! 🪙')}

const lumiSkins=[{id:'default',name:'Лунная Люми',emoji:'🌙',price:0},{id:'rose',name:'Розовый неон',emoji:'🌸',price:180},{id:'ice',name:'Ледяная звезда',emoji:'❄️',price:220},{id:'violet',name:'Аметист',emoji:'💜',price:260},{id:'gold',name:'Звёздная',emoji:'⭐',price:400}];
function renderSkins(){const el=$('skinList');if(!el)return;el.innerHTML=lumiSkins.map(s=>{const own=s.price===0||(S.skins||['default']).includes(s.id);const active=(S.skin||'default')===s.id;return '<button class="item" onclick="selectSkin(\''+s.id+'\')"><div class="emoji">'+s.emoji+'</div><strong>'+s.name+'</strong><small>'+(active?'Надето':own?'Выбрать':'🪙 '+s.price)+'</small></button>'}).join('')}
function selectSkin(id){const s=lumiSkins.find(x=>x.id===id);if(!s)return;S.skins=S.skins||['default'];if(!S.skins.includes(id)){if(S.coins<s.price)return toast('Не хватает монет');S.coins-=s.price;S.skins.push(id)}S.skin=id;save();render();renderSkins();drawPet();playSfx('sparkle');toast('Люми надела образ ✨')}

function evolve(){if(S.level<11)return toast('Нужно достичь 11 уровня');if(S.stage>=3)return toast('Люми уже достигла максимальной формы');S.stage++;S.level+=2;S.gems+=5;save();render();drawPet();toast('ЭВОЛЮЦИЯ! Люми изменилась ✨')}
function resetGame(){if(confirm('Сбросить весь прогресс?')){localStorage.removeItem('lumitama-save');S={...defaults};render();toast('Новая история началась')}}
document.querySelectorAll('.nav button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.nav button').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.querySelectorAll('.screen').forEach(x=>x.classList.remove('active'));($(b.dataset.tab)&&$(b.dataset.tab).classList.add('active'));if(b.dataset.tab==='more')renderSkins()}));

const GEMINI_MODEL='gemini-2.5-flash';
function saveGeminiKey(){const k=$('geminiKey').value.trim();if(!k)return toast('Введи Gemini API key');localStorage.setItem('lumitama-gemini-key',k);setAiMode('gemini');$('aiStatus').textContent='Ключ сохранён';toast('Ключ Gemini сохранён')}
function clearGeminiKey(){localStorage.removeItem('lumitama-gemini-key');$('geminiKey').value='';setAiMode('offline');$('aiStatus').textContent='Офлайн-режим';toast('Ключ удалён')}
function nativeHasModel(){try{return !!(window.LumiNative&&LumiNative.hasLocalModel()==='true')}catch(e){return false}}
function setAiMode(mode){S.aiMode=mode;save();$('aiModeLabel').textContent=({auto:'Авто',local:'Локальный ИИ',gemini:'Gemini',offline:'Офлайн'})[mode]||'Авто';$('aiStatus').textContent=mode==='local'?(nativeHasModel()?'GGUF найдена':'Нужна GGUF-модель'):mode==='gemini'?'Gemini':'Автоматический режим'}
function chooseLocalModel(){if(!window.LumiNative)return toast('Импорт GGUF доступен в APK');LumiNative.chooseModel()}
function loadLocalModel(){if(!window.LumiNative)return toast('Нативный движок доступен только в APK');LumiNative.loadLocalModel()}
function downloadRecommendedModel(){if(!window.LumiNative)return toast('Загрузка модели доступна в Android-приложении');LumiNative.downloadRecommendedModel()}
function onNativeModelReady(ok,message){$('modelHelp').textContent=message;$('aiStatus').textContent=ok?'Локальная модель готова':'Ошибка локальной модели';$('localModelName').textContent=nativeHasModel()?'GGUF выбрана':'Не установлена';toast(message)}
function appendLumiReply(message){const log=$('chatlog'),el=document.createElement('div');el.className='msg';el.textContent=message;log.appendChild(el);log.scrollTop=log.scrollHeight;S.bond=clamp(S.bond+1);S.mood=clamp(S.mood+1);save();render()}
async function sendChat(){
 const input=$('chattext'),v=input.value.trim();if(!v)return;input.value='';
 const log=$('chatlog');log.innerHTML+='<div class="msg me">'+escapeHtml(v)+'</div>';log.scrollTop=log.scrollHeight;
 const key=localStorage.getItem('lumitama-gemini-key'),mode=S.aiMode||'auto';
 $('aiStatus').textContent='Люми думает…';
 const recent=[...log.querySelectorAll('.msg')].slice(-8).map(x=>x.textContent).join('\n');
 const prompt='Ты Люми, добрая любопытная белая аниме-лиса с сиреневыми ушами, фиолетовыми глазами и неоновыми наушниками. Говори по-русски коротко и естественно, помни, что ты виртуальный питомец.\nИстория разговора:\n'+recent+'\nОтветь на последнее сообщение пользователя.';
 if(mode==='local'||(mode==='auto'&&nativeHasModel())){
   if(!nativeHasModel()){appendLumiReply('Я пока не подключена к локальному мозгу. Скачай или выбери GGUF-модель в панели ИИ 💜');$('aiStatus').textContent='Нужна модель';return}
   try{LumiNative.chatLocal(prompt);return}catch(e){appendLumiReply('Не удалось запустить локальную модель: '+e.message);return}
 }
 if((mode==='gemini'||(mode==='auto'&&key))&&key){
   try{
    const res=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key='+encodeURIComponent(key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({systemInstruction:{parts:[{text:'Ты Люми, добрая и любопытная белая аниме-лиса. Отвечай по-русски коротко и естественно как виртуальный питомец.'}]},contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{temperature:.85,maxOutputTokens:180}})});
    const data=await res.json();if(!res.ok)throw new Error(data.error?.message||('HTTP '+res.status));
    const answer=data.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('').trim();if(!answer)throw new Error('Пустой ответ');
    appendLumiReply(answer);$('aiStatus').textContent='Gemini подключён';return;
   }catch(e){if(mode==='gemini'){appendLumiReply('Gemini недоступен: '+e.message);return}}
 }
 if(mode==='gemini'&&!key){appendLumiReply('Введи Gemini API key ниже или переключись на локальный режим.');return}
 const offline=['Мяу! Расскажи мне ещё! 💜','Мне нравится проводить с тобой время!','А давай сегодня поиграем? 🎮','Спасибо, что заботишься обо мне!','Давай полюбуемся ночным городом 🌙'];
 appendLumiReply(offline[Math.floor(Math.random()*offline.length)]);$('aiStatus').textContent='Офлайн-питомец';
}

function sendChatOld(){let v=$('chattext').value.trim();if(!v)return;let log=$('chatlog');log.innerHTML+=`<div class="msg me">${escapeHtml(v)}</div>`;$('chattext').value='';let replies=['Мяу! Расскажи мне ещё! 💜','Мне нравится проводить с тобой время!','А давай сегодня поиграем? 🎮','Я заметила, что ты обо мне заботишься. Спасибо!','Хочу посмотреть на ночной город вместе с тобой 🌙'];setTimeout(()=>{log.innerHTML+=`<div class="msg">${replies[Math.floor(Math.random()*replies.length)]}</div>`;log.scrollTop=log.scrollHeight},450);log.scrollTop=log.scrollHeight;S.bond=clamp(S.bond+1);save();render()}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
let arcadeTimer=null,arcadeScore=0,arcadeTime=0,arcadeMode=null,arcadeDone=false,arcadeStep=0,sequence=[],seqInput=[],puzzleCards=[];
const arcadeNames={coin:'Монетный дождь',jump:'Fox Jump',puzzle:'Pixel Puzzle',rhythm:'Neon Rhythm',fishing:'Лунная рыбалка'};
const arcadeHelp={coin:'Нажимай на монеты, пока не закончится время.',jump:'Нажимай «ПРЫЖОК», чтобы перепрыгивать препятствия. Каждое успешное действие даёт очки.',puzzle:'Открывай карточки и находи одинаковые символы.',rhythm:'Запомни последовательность цветов и повтори её.',fishing:'Нажми «Забросить», затем поймай момент, когда поплавок всплывёт.'};
const arcadeMax={coin:300,jump:500,puzzle:400,rhythm:450,fishing:350};
function launchArcade(mode){
 closeArcade(false);arcadeMode=mode;arcadeDone=false;arcadeScore=0;arcadeTime=mode==='puzzle'?45:mode==='rhythm'?35:20;arcadeStep=0;
 $('arcadeCard').style.display='block';$('arcadeTitle').textContent=arcadeNames[mode];$('arcadeHelp').textContent=arcadeHelp[mode];$('arcadeScore').textContent='0';$('arcadeTimer').textContent='Время: '+arcadeTime+' сек.';$('arcadeReward').textContent='Награда: до '+arcadeMax[mode]+' 🪙';$('arcadeBest').textContent='Рекорд: '+(S.records[mode]||0);
 if(mode==='coin')renderCoin();if(mode==='jump')renderJump();if(mode==='puzzle')setupPuzzle();if(mode==='rhythm')setupRhythm();if(mode==='fishing')renderFishing();
 arcadeTimer=setInterval(()=>{arcadeTime--;$('arcadeTimer').textContent='Время: '+arcadeTime+' сек.';if(arcadeTime<=0)finishArcade()},1000);
 $('arcadeCard').scrollIntoView({behavior:'smooth',block:'start'});
}
function closeArcade(hide=true){if(arcadeTimer)clearInterval(arcadeTimer);arcadeTimer=null;if(hide)$('arcadeCard').style.display='none';}
function addArcadePoints(n){if(arcadeDone)return;arcadeScore+=n;$('arcadeScore').textContent=arcadeScore}
function renderCoin(){let b=$('arcadeBoard');b.innerHTML='<button class="primary" style="font-size:48px;padding:24px" onclick="coinTap()">🪙</button><p class="muted">Лови монеты!</p>'}
function coinTap(){addArcadePoints(10);if(Math.random()<.25)S.collectibles.includes('Неоновый жетон')||S.collectibles.push('Неоновый жетон');renderCoin()}
function renderJump(){ $('arcadeBoard').innerHTML='<div style="font-size:38px">🦊　🌵　✨</div><p class="muted">Перепрыгни препятствие</p><button class="primary" onclick="jumpTap()">ПРЫЖОК ⤴</button>'}
function jumpTap(){addArcadePoints(15);arcadeStep++;if(arcadeStep%4===0){$('arcadeBoard').innerHTML='<div style="font-size:40px">💥</div><p>Столкновение! Продолжай.</p><button class="primary" onclick="jumpTap()">ПРЫЖОК ⤴</button>'}else renderJump()}
function setupPuzzle(){let icons=['🌙','💎','🦋','🍓','⭐','🎀'];puzzleCards=[...icons,...icons].sort(()=>Math.random()-.5);arcadeStep=0;seqInput=[];renderPuzzle()}
function renderPuzzle(){let b=$('arcadeBoard');b.style.gridTemplateColumns='repeat(4,1fr)';b.innerHTML=puzzleCards.map((v,i)=>`<button class="secondary" style="font-size:25px;min-height:48px" onclick="puzzleTap(${i})">${seqInput.includes(i)||puzzleCards[i]===null?v:'❔'}</button>`).join('');}
function puzzleTap(i){if(seqInput.includes(i)||puzzleCards[i]===null)return;seqInput.push(i);if(seqInput.length===2){let [a,b]=seqInput;if(puzzleCards[a]===puzzleCards[b]){addArcadePoints(40);puzzleCards[a]=null;puzzleCards[b]=null;arcadeStep++;if(arcadeStep===6){finishArcade();return}}else{addArcadePoints(-5)}seqInput=[]}renderPuzzle()}
function setupRhythm(){sequence=Array.from({length:5},()=>['🟣','🔵','💗','🟢'][Math.floor(Math.random()*4)]);seqInput=[];$('arcadeBoard').innerHTML='<div style="font-size:25px">'+sequence.join(' ')+'</div><p class="muted">Запомни порядок, затем повтори.</p><button class="primary" onclick="showRhythmButtons()">Я запомнил</button>'}
function showRhythmButtons(){ $('arcadeBoard').innerHTML='<div class="grid">'+['🟣','🔵','💗','🟢'].map((v,i)=>`<button class="item" style="font-size:30px" onclick="rhythmTap(${i})">${v}</button>`).join('')+'</div><p class="muted">Повтори последовательность из пяти символов.</p>'}
function rhythmTap(i){let v=['🟣','🔵','💗','🟢'][i];if(v===sequence[seqInput.length]){seqInput.push(v);addArcadePoints(20);if(seqInput.length===sequence.length){finishArcade();return}}else{seqInput=[];arcadeScore=Math.max(0,arcadeScore-20);$('arcadeScore').textContent=arcadeScore;toast('Сбилась последовательность! Попробуй снова.')} }
function renderFishing(){ $('arcadeBoard').innerHTML='<div style="font-size:45px">🌊　🎣　🌙</div><p class="muted" id="fishHint">Закинь удочку и следи за поплавком.</p><button class="primary" onclick="castFishing()">ЗАБРОСИТЬ</button>'}
function castFishing(){let hint=$('fishHint');hint.textContent='Ждём поклёвку...';let delay=700+Math.random()*1800;setTimeout(()=>{if(arcadeDone||arcadeMode!=='fishing')return;hint.textContent='ПОКЛЁВКА! Жми быстро!';let active=true;let btn=$('arcadeBoard').querySelector('button');btn.textContent='ПОДСЕЧЬ!';btn.onclick=()=>{if(!active)return;active=false;addArcadePoints(35);if(Math.random()<.18&&!S.collectibles.includes('Лунная рыбка'))S.collectibles.push('Лунная рыбка');renderFishing()} ;setTimeout(()=>{if(active&&!arcadeDone){active=false;hint.textContent='Рыбка уплыла. Попробуй ещё!';}},950)},delay)}
function finishArcade(){
 if(arcadeDone)return;arcadeDone=true;closeArcade(false);
 let reward=Math.max(0,Math.min(arcadeMax[arcadeMode],Math.round(arcadeScore*1.5)));
 S.coins+=reward;S.xp=clamp(S.xp+Math.floor(reward/25));S.energy=clamp(S.energy-5);S.plays++;S.gamesPlayed++;
 S.records[arcadeMode]=Math.max(S.records[arcadeMode]||0,arcadeScore);
 if(S.xp>=100){S.xp-=100;S.level++;S.coins+=50}
 save();render();
 $('arcadeBoard').style.gridTemplateColumns='1fr';$('arcadeBoard').innerHTML=`<div style="text-align:center"><div style="font-size:42px">🏆</div><h2>Игра окончена!</h2><p>Очки: ${arcadeScore}</p><p>Награда: <b>🪙 ${reward}</b></p><button class="primary" onclick="launchArcade('${arcadeMode}')">ИГРАТЬ ЕЩЁ</button></div>`;
 $('arcadeBest').textContent='Рекорд: '+S.records[arcadeMode];toast('Получено '+reward+' монет!');
}
function claim(i){
 const keys=['feed','plays','washed','gamesPlayed'],qdata=[40,50,30,60];
 if(S[keys[i]]<=0)return toast('Сначала выполни задание');
 if(S.claimedQuests.includes(i))return toast('Награда уже получена');
 S.claimedQuests.push(i);S.coins+=qdata[i];save();render();toast('Награда получена! 🪙');
}
// Original procedural chiptune + synthesized UI/character sound effects (no external audio files).
const audioPrefs={music:localStorage.getItem('lt-music')!=='off',sfx:localStorage.getItem('lt-sfx')!=='off'};
let audioCtx=null,musicTimer=null,musicStep=0;
function ensureAudio(){if(!audioCtx){const AC=window.AudioContext||window.webkitAudioContext;if(AC)audioCtx=new AC()}if(audioCtx&&audioCtx.state==='suspended')audioCtx.resume();return audioCtx}
function tone(freq,duration=.12,wave='sine',volume=.035,delay=0){const ac=ensureAudio();if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=wave;o.frequency.setValueAtTime(freq,ac.currentTime+delay);g.gain.setValueAtTime(.0001,ac.currentTime+delay);g.gain.exponentialRampToValueAtTime(volume,ac.currentTime+delay+.015);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+delay+duration);o.connect(g);g.connect(ac.destination);o.start(ac.currentTime+delay);o.stop(ac.currentTime+delay+duration+.03)}
function playSfx(kind='tap'){if(!audioPrefs.sfx)return;const sets={tap:[[660,.055,'square',.018]],eat:[[440,.08,'sine',.04],[660,.1,'sine',.035,.09],[880,.12,'sine',.03,.19]],happy:[[523,.1,'triangle',.04],[659,.1,'triangle',.04,.1],[784,.16,'triangle',.04,.2]],sparkle:[[880,.1,'sine',.03],[1175,.12,'sine',.03,.08],[1568,.18,'sine',.025,.16]],sleep:[[440,.18,'sine',.025],[330,.22,'sine',.02,.16]],pet:[[660,.08,'sine',.025],[880,.13,'sine',.025,.08]],coin:[[988,.07,'square',.025],[1318,.12,'square',.02,.07]]};(sets[kind]||sets.tap).forEach(n=>tone(...n))}
const melody=[523,659,784,659,587,698,880,698,523,659,784,1046,880,784,659,587];
function musicTick(){if(!audioPrefs.music||!audioCtx)return;tone(melody[musicStep%melody.length],.24,'triangle',.012);if(musicStep%4===0)tone(melody[musicStep%melody.length]/2,.3,'sine',.009);musicStep++}
function startMusic(){if(!audioPrefs.music||musicTimer)return;ensureAudio();musicTick();musicTimer=setInterval(musicTick,340)}
function stopMusic(){if(musicTimer){clearInterval(musicTimer);musicTimer=null}}
function toggleMusic(){audioPrefs.music=!audioPrefs.music;localStorage.setItem('lt-music',audioPrefs.music?'on':'off');$('musicToggle').textContent=audioPrefs.music?'🎵 Музыка: ВКЛ':'🔇 Музыка: ВЫКЛ';if(audioPrefs.music)startMusic();else stopMusic();playSfx('tap')}
function toggleSfx(){audioPrefs.sfx=!audioPrefs.sfx;localStorage.setItem('lt-sfx',audioPrefs.sfx?'on':'off');$('sfxToggle').textContent=audioPrefs.sfx?'✨ Эффекты: ВКЛ':'🔕 Эффекты: ВЫКЛ';if(audioPrefs.sfx)playSfx('happy')}
document.addEventListener('pointerdown',()=>{if(audioPrefs.music)startMusic()},{once:true});
document.addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('#musicToggle,#sfxToggle'))playSfx('tap')});
const canvas=$('scene'),ctx=canvas.getContext('2d');let frame=0,petPose=0,poseUntil=0;
const lumiSheet=new Image();lumiSheet.src='assets/lumi-spritesheet.png';
function setPetPose(p){petPose=p;poseUntil=Date.now()+1800}
const skinFilters={default:'none',night:'hue-rotate(185deg) saturate(1.45) brightness(.88)',rose:'hue-rotate(285deg) saturate(1.65) brightness(1.05)',ice:'hue-rotate(145deg) saturate(1.25) brightness(1.12)',amethyst:'hue-rotate(35deg) saturate(1.4)',gold:'sepia(.7) saturate(1.7) hue-rotate(350deg)'};
function drawLumiSprite(x,y,w,h){
 if(lumiSheet.complete && lumiSheet.naturalWidth){
   const idle=[0,3,0,1,0,3],f=S.sleeping?4:(S.mood<25?5:(Date.now()<poseUntil?petPose:idle[Math.floor(frame/28)%idle.length]));
   const bob=S.sleeping?0:Math.sin(frame*.12)*3;
   ctx.save();ctx.imageSmoothingEnabled=true;ctx.shadowColor='#bd78ff';ctx.shadowBlur=18;
   ctx.filter=skinFilters[S.skin||'default']||'none';
   ctx.drawImage(lumiSheet,f*256,0,256,256,x,y+bob,w,h);
   ctx.restore();
 } else { ctx.fillStyle='#f4eaff';ctx.fillRect(x,y,w,h); }
}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function drawPet(){
 const c=ctx; c.clearRect(0,0,360,420);
 // Dynamic room lighting: dawn, day, sunset and night.
 const hour=new Date().getHours();
 const phase=hour>=6&&hour<10?'dawn':hour>=10&&hour<17?'day':hour>=17&&hour<20?'sunset':'night';
 const palettes={
   dawn:['#43265f','#5b347b','#21122f','#f3a5dc','#ffbf83'],
   day:['#315b91','#3d6c9d','#18284c','#b9efff','#ffe49a'],
   sunset:['#6a315f','#44204f','#1d102e','#ff9ac8','#ffb56b'],
   night:['#10194a','#20134a','#090719','#5adfff','#f77bdc']
 };
 const p=palettes[phase];
 let grad=c.createLinearGradient(0,0,0,420);grad.addColorStop(0,p[0]);grad.addColorStop(.55,p[1]);grad.addColorStop(1,p[2]);c.fillStyle=grad;c.fillRect(0,0,360,420);
 // Window, skyline and moving neon reflections.
 rect(201,29,140,214,'#0c102b');rect(207,35,128,200,p[1]);
 for(let i=0;i<20;i++){
   let x=211+(i*29%119),h=28+(i*37%112);
   rect(x,229-h,13,h,'#10102d');
   for(let j=0;j<5;j++)if((i+j)%2===0)rect(x+3,232-h+j*15,3,4,(i+j)%3?p[3]:p[4]);
 }
 // Sun or moon follows the time phase.
 c.fillStyle=phase==='day'?'#ffe9a6':phase==='sunset'?'#ffb1c7':'#d9e8ff';
 c.beginPath();c.arc(292,phase==='day'?75:phase==='sunset'?95:82,phase==='day'?19:22,0,Math.PI*2);c.fill();
 if(phase==='night'){c.fillStyle='#9bb4ed';c.beginPath();c.arc(301,74,19,0,Math.PI*2);c.fill();}
 // Indoor plant silhouette and glowing floor.
 rect(0,306,360,114,'#120d2b');for(let i=0;i<8;i++)rect(i*52,355,35,2,'#432a72');
 rect(20,226,5,80,'#3e275d');rect(6,214,24,7,'#2ba98e');rect(16,202,22,7,'#2ba98e');rect(2,238,24,7,'#258d82');
 // neon platform
 c.strokeStyle='#55eaff';c.lineWidth=3;c.shadowBlur=15;c.shadowColor='#57eaff';c.beginPath();c.ellipse(174,359,126,22,0,0,Math.PI*2);c.stroke();c.shadowBlur=0;
 // Люми: анимированный пиксельный спрайт из собственного sprite sheet
 c.fillStyle='#090716';c.beginPath();c.ellipse(174,350,73,13,0,0,Math.PI*2);c.fill();
 drawLumiSprite(104,176,144,176);
 // floating pixels / stars
 for(let i=0;i<12;i++){let x=(i*47+frame*.25)%350,y=35+(i*61%270);rect(x,y,3,3,i%2?'#f77cff':'#54eaff')}
 frame++;
}
function loop(){drawPet();requestAnimationFrame(loop)}
$('musicToggle').textContent=audioPrefs.music?'🎵 Музыка: ВКЛ':'🔇 Музыка: ВЫКЛ';$('sfxToggle').textContent=audioPrefs.sfx?'✨ Эффекты: ВКЛ':'🔕 Эффекты: ВЫКЛ';
setInterval(()=>{
 S.hunger=clamp(S.hunger-0.7);
 S.energy=clamp(S.energy-(S.sleeping?-0.2:0.35));
 S.clean=clamp(S.clean-.18);
 S.mood=clamp(S.mood-(S.hunger<20?0.6:.08));
 if(S.hunger<10)S.health=clamp(S.health-.5);
 else if(S.sleeping)S.energy=clamp(S.energy+1.5);
 let d=new Date(),h=d.getHours();
 const phase=h>=6&&h<10?'🌅 УТРО':h>=10&&h<17?'☀️ ДЕНЬ':h>=17&&h<20?'🌆 ВЕЧЕР':'🌙 НОЧЬ';
 $('clock').textContent=phase+' · '+d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
 $('roomMood').textContent=S.sleeping?'Люми отдыхает zZ':S.mood>70?'Люми счастлива ✦':S.mood>35?'Люми хочет внимания':'Люми грустит…';
 save();render();
},30000);
if(S.questDay!==new Date().toDateString()){S.questDay=new Date().toDateString();S.claimedQuests=[];S.feed=0;S.plays=0;S.washed=0;S.gamesPlayed=0;save()}
render();renderSkins();if($('aiMode'))setAiMode(S.aiMode||'auto');if($('localModelName'))$('localModelName').textContent=nativeHasModel()?'GGUF выбрана':'Не установлена';loop();
