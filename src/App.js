export default function App(){
  const el = document.createElement('div');
  el.style.fontFamily = 'sans-serif';
  el.style.padding = '16px';
  el.innerHTML = `
    <h2>BotBox</h2>
    <div id="bots"></div>
    <h4>Create bot</h4>
    <input id="bname" placeholder="Name" style="width:100%"/><br/><br/>
    <textarea id="bprompt" placeholder="System prompt" style="width:100%;height:80px"></textarea><br/>
    <button id="create">Create</button>
    <hr/>
    <h4>Chat</h4>
    <select id="selectBot"></select><br/><br/>
    <textarea id="msg" style="width:100%;height:80px"></textarea><br/>
    <button id="send">Send</button>
    <div id="responses"></div>
  `;

  // Replace the string below with your Replit backend URL (example: 'https://botbox-backend.username.repl.co')
  const API_BASE = 'https://YOUR-REPLIT-URL';

  async function fetchBots(){
    try{
      const res = await fetch(`${API_BASE}/bots`);
      const bots = await res.json();
      const sel = el.querySelector('#selectBot');
      sel.innerHTML = '';
      bots.forEach(b=>{
        const opt = document.createElement('option'); opt.value=b.id; opt.textContent=b.name;
        sel.appendChild(opt);
      });
      const list = el.querySelector('#bots');
      list.innerHTML = bots.map(b=>`<div style="margin-bottom:8px"><strong>${b.name}</strong><div style="font-size:12px;color:#666">${(b.system_prompt||'').slice(0,80)}</div></div>`).join('');
    }catch(err){
      console.warn('Failed to fetch bots', err);
    }
  }

  el.querySelector('#create').onclick = async ()=>{
    const name = el.querySelector('#bname').value;
    const prompt = el.querySelector('#bprompt').value;
    if(!name||!prompt) return alert('Enter name and prompt');
    await fetch(`${API_BASE}/bots`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,system_prompt:prompt})});
    el.querySelector('#bname').value=''; el.querySelector('#bprompt').value='';
    fetchBots();
  };

  el.querySelector('#send').onclick = async ()=>{
    const sel = el.querySelector('#selectBot'); const botId = sel.value;
    const text = el.querySelector('#msg').value;
    if(!botId||!text) return alert('Select bot and enter message');
    const r = await fetch(`${API_BASE}/bots/${botId}/conversations`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({user_text:text})});
    const data = await r.json();
    const respDiv = el.querySelector('#responses');
    respDiv.innerHTML = (data.responses||[]).map((t,i)=>`<div style="border:1px solid #ddd;padding:8px;margin:8px"><b>Candidate ${i+1}</b><pre style="white-space:pre-wrap">${t}</pre></div>`).join('');
  };

  fetchBots().catch(()=>{});
  return el;
}
