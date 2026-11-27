// TemanNgobrol - Chat + Ikon + Mode Gelap + Suara Bolak-Balik + 3 Bahasa
let persona = localStorage.getItem('tn_persona') || 'curhat';
let lang = localStorage.getItem('tn_lang') || 'id';
let voiceGender = localStorage.getItem('tn_voice') || 'cewek';
let rate = parseFloat(localStorage.getItem('tn_rate') || '1');
let userName = localStorage.getItem('tn_name') || '';
let isDark = localStorage.getItem('tn_dark') === '1';
let voiceMode = false, listening = false, recognition = null, isSpeaking = false;

const chatBox = document.getElementById('chatBox');
const inputText = document.getElementById('inputText');
const statusText = document.getElementById('statusText');
const chipsBox = document.getElementById('chips');

const TEXT = {
  id: { hello: "Halo! Aku TemanNgobrol. Siapa namamu?", chips: ["👋 Halo, kenalan yuk","💔 Aku lagi sedih","😂 Ceritakan lelucon","🔥 Bantu aku semangat","❓ Kamu siapa?"], test: "Halo, ini contoh suara yang kamu pilih. Gimana, enak didengar?", listening: "Mendengarkan... silakan bicara", speaking: "Bot sedang bicara...", notSupport: "Maaf, browser ini belum mendukung mode suara." },
  en: { hello: "Hi! I'm TemanNgobrol. What's your name?", chips: ["👋 Hi, let's get to know each other","💔 I'm feeling sad","😂 Tell me a joke","🔥 Cheer me up","❓ Who are you?"], test: "Hi, this is the voice you chose. How does it sound?", listening: "Listening... please speak", speaking: "Bot is speaking...", notSupport: "Sorry, this browser doesn't support voice mode." },
  zh: { hello: "Ni hao! Wo shi TemanNgobrol. Ni jiao shenme mingzi?", chips: ["👋 Ni hao, renshi yixia","💔 Wo hen nanguo","😂 Jiang ge xiaohua","🔥 Guli wo yixia","❓ Ni shi shei?"], test: "Ni hao, zhe shi ni xuanze de shengyin. Ting qilai zenmeyang?", listening: "Zhengzai ting... qing shuohua", speaking: "Jiqiren zhengzai shuohua...", notSupport: "Baoqian, zhege liulanqi bu zhichi yuyin moshi." }
};

function save(){ localStorage.setItem('tn_persona',persona); localStorage.setItem('tn_lang',lang); localStorage.setItem('tn_voice',voiceGender); localStorage.setItem('tn_rate',String(rate)); localStorage.setItem('tn_dark', isDark ? '1' : '0'); if(userName) localStorage.setItem('tn_name',userName); }

// MODE GELAP
function applyDark(){
  document.body.classList.toggle('dark', isDark);
  document.getElementById('darkModeBtn').textContent = isDark ? '☀️' : '🌙';
  document.getElementById('darkModeBtn').title = isDark ? 'Mode Terang' : 'Mode Gelap';
}
document.getElementById('darkModeBtn').onclick = ()=>{ isDark = !isDark; save(); applyDark(); };

function addMsg(text, who){
  const d=document.createElement('div'); d.className='msg '+who;
  const av=document.createElement('span'); av.className='avatar'; av.textContent = who==='bot' ? '🤖' : '🧑';
  const wrap=document.createElement('div'); const s=document.createElement('span'); s.textContent=text;
  const sm=document.createElement('small'); sm.textContent=(who==='bot'?'TemanNgobrol - ':'Kamu - ')+new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
  wrap.appendChild(s); wrap.appendChild(sm); d.appendChild(av); d.appendChild(wrap);
  chatBox.appendChild(d); chatBox.scrollTop=chatBox.scrollHeight;
}
function renderChips(){ chipsBox.innerHTML=''; TEXT[lang].chips.forEach(c=>{ const b=document.createElement('button'); b.className='chip'; b.textContent=c; b.onclick=()=>{ inputText.value=c.replace(/^[^\s]+\s/,''); sendMessage(); }; chipsBox.appendChild(b); }); document.querySelectorAll('#personaPills .pill').forEach(p=>p.classList.toggle('active',p.dataset.persona===persona)); document.querySelectorAll('#langPills .pill').forEach(p=>p.classList.toggle('active',p.dataset.lang===lang)); document.querySelectorAll('[data-voice]').forEach(p=>p.classList.toggle('active',p.dataset.voice===voiceGender)); document.querySelectorAll('[data-rate]').forEach(p=>p.classList.toggle('active',parseFloat(p.dataset.rate)===rate)); }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function getReply(raw){
  const t=raw.toLowerCase(); const n=userName?' '+userName:'';
  if(t.includes('namaku')||t.includes('my name is')||t.includes('wo jiao')){ let nm=raw.replace(/namaku|my name is|wo jiao/gi,'').trim().split(' ')[0]; if(nm){ userName=nm.charAt(0).toUpperCase()+nm.slice(1); save(); if(lang==='id') return `Salam kenal, ${userName}! Lagi apa hari ini?`; if(lang==='en') return `Nice to meet you, ${userName}! How are you today?`; return `Hen gaoxing renshi ni, ${userName}!`; } }
  if(lang==='id'){ if(t.includes('halo')||t.includes('hai')) return pick([`Halo${n}! Mau cerita apa hari ini?`,`Hai${n}! Gimana kabarmu?`]); if(t.includes('sedih')||t.includes('capek')) return `Aku dengerin ya${n}. Boleh cerita, yang bikin sedih apa?`; if(t.includes('lelucon')||t.includes('lucu')) return `Kenapa komputer suka kedinginan? Karena banyak Windows yang kebuka!`; if(t.includes('semangat')) return `Kamu sudah sejauh ini, jangan berhenti sekarang${n}. Kamu pasti bisa!`; if(t.includes('siapa')) return `Aku TemanNgobrol, siap dengerin kamu kapan aja.`; return pick([`Menarik tuh${n}. Coba ceritain lebih detail.`,`Oh gitu, terus gimana perasaanmu sekarang?`]); }
  if(lang==='en'){ if(t.includes('hello')||t.includes('hi')) return `Hi${n}! How are you today?`; if(t.includes('sad')) return `I'm here for you${n}. Want to tell me what's wrong?`; if(t.includes('joke')) return `Why did the computer get cold? Because it left its Windows open!`; return `Interesting${n}. Tell me more.`; }
  if(t.includes('ni hao')) return `Ni hao${n}! Jintian guo de zenmeyang?`; if(t.includes('nanguo')) return `Wo zai zheli pei ni. Manman shuo.`; if(t.includes('xiaohua')) return `Weishenme diannao hui leng? Yinwei ta kai le tai duo Windows!`; return `Hen you yisi, zai duo shuo yidian ba.`;
}
function sendMessage(){ const text=inputText.value.trim(); if(!text) return; addMsg(text,'user'); inputText.value=''; const ty=document.createElement('div'); ty.className='msg bot'; ty.id='typing'; ty.textContent='🤖 ...'; chatBox.appendChild(ty); setTimeout(()=>{ ty.remove(); const r=getReply(text); addMsg(r,'bot'); if(voiceMode) speak(r); }, 800); }
function getLangCode(){ return lang==='id'?'id-ID':lang==='en'?'en-US':'zh-CN'; }
function speak(text){ if(!('speechSynthesis' in window)) return; window.speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text); u.lang=getLangCode(); u.rate=rate; u.pitch=voiceGender==='cewek'?1.1:0.8; const voices=window.speechSynthesis.getVoices(); const lv=voices.filter(v=>v.lang.toLowerCase().startsWith(getLangCode().slice(0,2))); if(lv.length) u.voice=lv[0]; u.onstart=()=>{ isSpeaking=true; statusText.textContent=TEXT[lang].speaking; }; u.onend=()=>{ isSpeaking=false; if(voiceMode) startListening(); }; u.onerror=()=>{ isSpeaking=false; if(voiceMode) startListening(); }; window.speechSynthesis.speak(u); }
function startListening(){ const SR=window.SpeechRecognition||window.webkitSpeechRecognition; if(!SR){ alert(TEXT[lang].notSupport); return; } if(listening) return; if(!recognition){ recognition=new SR(); recognition.interimResults=true; recognition.onresult=(e)=>{ let f=''; let im=''; for(let i=e.resultIndex;i<e.results.length;i++){ if(e.results[i].isFinal) f+=e.results[i][0].transcript; else im+=e.results[i][0].transcript; } if(im) inputText.value=im; if(f){ inputText.value=f; stopListening(); sendMessage(); } }; recognition.onend=()=>{ listening=false; document.getElementById('micBtn').classList.remove('listening'); }; recognition.onerror=()=>{ listening=false; }; } recognition.lang=getLangCode(); try{ recognition.start(); listening=true; statusText.textContent=TEXT[lang].listening; document.getElementById('micBtn').classList.add('listening'); }catch(e){} }
function stopListening(){ if(recognition&&listening){ try{recognition.stop();}catch(e){} } listening=false; document.getElementById('micBtn').classList.remove('listening'); }

document.getElementById('sendBtn').onclick=sendMessage;
inputText.addEventListener('keydown',e=>{ if(e.key==='Enter') sendMessage(); });
document.getElementById('clearBtn').onclick=()=>{ chatBox.innerHTML=''; addMsg(TEXT[lang].hello,'bot'); };
document.getElementById('voiceModeBtn').onclick=()=>{ voiceMode=!voiceMode; document.getElementById('voiceModeBtn').textContent=voiceMode?'🎙️ Mode Suara: ON':'🎙️ Mode Suara: OFF'; document.getElementById('voicePanel').classList.toggle('hidden',!voiceMode); document.getElementById('micBtn').classList.toggle('hidden',!voiceMode); if(voiceMode) startListening(); else { stopListening(); if(window.speechSynthesis) window.speechSynthesis.cancel(); statusText.textContent='Online - siap ngobrol'; } };
document.getElementById('micBtn').onclick=()=>{ if(listening) stopListening(); else startListening(); };
document.getElementById('testVoiceBtn').onclick=()=>{ speak(TEXT[lang].test); };
document.getElementById('toggleVoicePanel').onclick=(e)=>{ const b=document.getElementById('voiceBody'); const h=b.classList.toggle('hidden'); e.target.textContent=h?'Tampilkan':'Sembunyikan'; };
document.querySelectorAll('#personaPills .pill').forEach(b=>b.onclick=()=>{ persona=b.dataset.persona; save(); renderChips(); });
document.querySelectorAll('#langPills .pill').forEach(b=>b.onclick=()=>{ lang=b.dataset.lang; save(); renderChips(); });
document.querySelectorAll('[data-voice]').forEach(b=>b.onclick=()=>{ voiceGender=b.dataset.voice; save(); renderChips(); });
document.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>{ rate=parseFloat(b.dataset.rate); save(); renderChips(); });
applyDark(); renderChips(); addMsg(TEXT[lang].hello,'bot');