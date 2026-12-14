/* ---------- load data.json ---------- */
async function loadData() {
  try {
    const res = await fetch('data.json');
    if (!res.ok) throw new Error('data.json not found');
    return await res.json();
  } catch (err) {
    console.warn('using fallback data', err);
    return {
      name: "forex / yon",
      role: "✨ luau developer ✨",
      bio: "i'm a luau developer that's pretty cool and love showcasing my project such as yon hub and solobound",
      projects: ["🐱 yon hub", "😺 solobound"],
      footerCats: ["🐈", "meow", "🐈", "😹", "cat memes 4ever", "😹"],
      cats: ["🐱","😺","😸","😻","🐈","🐈‍⬛","😽","🐱‍👤","😺","🐱","😸","😻"],
      music: { file: "4ever.mp3", title: "4ever · clairo" }
    };
  }
}

/* ---------- populate floating cats ---------- */
function renderCats(cats) {
  const bg = document.getElementById('catBg');
  const positions = [
    { top: '5%', left: '2%', size: '3.5rem', dur: '18s', delay: '0s' },
    { top: '70%', left: '85%', size: '4rem', dur: '26s', delay: '2s' },
    { top: '20%', left: '75%', size: '3rem', dur: '22s', delay: '1s' },
    { top: '80%', left: '10%', size: '4.5rem', dur: '30s', delay: '4s' },
    { top: '45%', left: '45%', size: '3.8rem', dur: '24s', delay: '0s' },
    { top: '10%', left: '55%', size: '3.2rem', dur: '21s', delay: '5s' },
    { top: '55%', left: '20%', size: '4rem', dur: '28s', delay: '3s' },
    { top: '85%', left: '60%', size: '3.7rem', dur: '20s', delay: '6s' },
    { top: '35%', left: '90%', size: '3rem', dur: '25s', delay: '2.5s' },
    { top: '65%', left: '40%', size: '4.2rem', dur: '23s', delay: '1.5s' },
    { top: '15%', left: '15%', size: '3.3rem', dur: '19s', delay: '7s' },
    { top: '50%', left: '70%', size: '3.9rem', dur: '27s', delay: '0.5s' }
  ];

  cats.forEach((emoji, i) => {
    const span = document.createElement('span');
    span.textContent = emoji;
    const pos = positions[i % positions.length];
    span.style.top = pos.top;
    span.style.left = pos.left;
    span.style.fontSize = pos.size;
    span.style.animationDuration = pos.dur;
    span.style.animationDelay = pos.delay;
    bg.appendChild(span);
  });
}

/* ---------- populate info screen ---------- */
function renderInfo(data) {
  document.getElementById('startTitle').textContent = data.name;
  document.getElementById('infoName').textContent = data.name;
  document.getElementById('infoRole').textContent = data.role;
  document.getElementById('infoBio').textContent = data.bio;

  const badges = document.getElementById('projectBadges');
  badges.innerHTML = '';
  data.projects.forEach(p => {
    const s = document.createElement('span');
    s.textContent = p;
    badges.appendChild(s);
  });

  const footer = document.getElementById('catFooter');
  footer.innerHTML = '';
  data.footerCats.forEach(t => {
    const s = document.createElement('span');
    s.textContent = t;
    footer.appendChild(s);
  });
}

/* ---------- music (HTML5 audio) ---------- */
const audio = document.getElementById('bgMusic');
let isMuted = false;

function playMusic() {
  // This is called directly inside the click handler → real user gesture → sound plays!
  audio.volume = 0.9;
  const p = audio.play();
  if (p !== undefined) {
    p.then(() => {
      isMuted = false;
      updateToggle(true);
    }).catch(err => {
      console.warn('autoplay blocked:', err);
      isMuted = true;
      updateToggle(false);
    });
  }
}

function updateToggle(playing) {
  const btn = document.getElementById('musicToggle');
  const icon = btn.querySelector('.icon');
  const label = btn.querySelector('.label');
  if (playing) {
    icon.textContent = '🔊';
    label.textContent = 'music on';
  } else {
    icon.textContent = '🔇';
    label.textContent = 'music off';
  }
}

function setupMusicToggle() {
  const btn = document.getElementById('musicToggle');
  btn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().then(() => {
        isMuted = false;
        updateToggle(true);
      }).catch(err => {
        console.warn('play failed:', err);
      });
    } else {
      audio.pause();
      isMuted = true;
      updateToggle(false);
    }
  });
}

/* ---------- boot ---------- */
(async function init() {
  const data = await loadData();
  renderCats(data.cats);
  renderInfo(data);

  // set audio source from data.json (fallback to 4ever.mp3)
  const musicFile = (data.music && data.music.file) ? data.music.file : '4ever.mp3';
  audio.querySelector('source').src = musicFile;

  const startScreen = document.getElementById('startScreen');
  const infoScreen = document.getElementById('infoScreen');
  const clickBtn = document.getElementById('clickMeBtn');
  const musicToggle = document.getElementById('musicToggle');

  clickBtn.addEventListener('click', () => {
    startScreen.classList.add('hidden');
    startScreen.hidden = true;
    infoScreen.hidden = false;
    musicToggle.hidden = false;
    playMusic(); // called synchronously → sound allowed
  });

  setupMusicToggle();
})();
