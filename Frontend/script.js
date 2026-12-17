const WORKER_URL = "https://jarvis-brain.lohithachitti79.workers.dev/";

const micBtn = document.getElementById('micBtn');
const chatBox = document.getElementById('chatBox');
const textInput = document.getElementById('textInput');
const sendBtn = document.getElementById('sendBtn');
const statusText = document.getElementById('statusText');

let listening = false;
let recognition = null;

function addMsg(text, who){
  const div = document.createElement('div');
  div.className = 'msg ' + who;
  div.textContent = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function speak(text){
  try{
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-IN';
    u.rate = 1.05;
    window.speechSynthesis.speak(u);
  }catch(e){}
}

async function askJarvis(prompt){
  addMsg(prompt, 'user');
  statusText.textContent = 'J.A.R.V.I.S thinking...';
  try{
    const res = await fetch(WORKER_URL, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ prompt: prompt, message: prompt })
    });
    const data = await res.json().catch(()=>({}));
    let reply = data.reply || data.response || data.result || data.answer || data.output || data.text || "";
    if(!reply && data.choices && data.choices[0]){
      reply = data.choices[0].message?.content || data.choices[0].text || "";
    }
    if(!reply && typeof data === 'string') reply = data;
    if(!reply) reply = "Boss, reply raledu. Worker lo check chey.";
    addMsg(reply, 'jarvis');
    speak(reply);
    statusText.textContent = 'Listening... Tap mic to speak';
  }catch(e){
    addMsg("Boss, Cloudflare ki connect avvaledu. Net check chey.", 'jarvis');
    statusText.textContent = 'Connection error';
  }
}

sendBtn.onclick = () => {
  const t = textInput.value.trim();
  if(!t) return;
  textInput.value = '';
  askJarvis(t);
};

textInput.addEventListener('keydown', (e)=>{
  if(e.key === 'Enter'){
    sendBtn.onclick();
  }
});

micBtn.onclick = () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SR){
    alert("Ee browser lo voice support ledu. Chrome lo try chey.");
    return;
  }
  if(listening){
    recognition.stop();
    return;
  }
  recognition = new SR();
  recognition.lang = 'en-IN';
  recognition.interimResults = false;
  recognition.onstart = ()=>{
    listening = true;
    micBtn.classList.add('listening');
    statusText.textContent = 'Listening... Cheppu Boss';
  };
  recognition.onend = ()=>{
    listening = false;
    micBtn.classList.remove('listening');
    statusText.textContent = 'Listening... Tap mic to speak';
  };
  recognition.onresult = (e)=>{
    const text = e.results[0][0].transcript;
    askJarvis(text);
  };
  recognition.onerror = ()=>{
    listening = false;
    micBtn.classList.remove('listening');
  };
  recognition.start();
};

window.onload = ()=>{
  setTimeout(()=>{
    const welcome = "Hello Boss. I am J.A.R.V.I.S. How can I help you?";
    addMsg(welcome, 'jarvis');
    speak(welcome);
  }, 500);
};
