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
      music: { videoId: "ZsQskdZHc4s", title: "music · on" }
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

/* ---------- youtube music ---------- */
let player = null;
let playerReady = false;
let isMuted = false;      // start unmuted (we'll try)
let videoId = 'ZsQskdZHc4s';

function startMusic() {
  if (player) return;

  const tag = document.createElement('script');
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);

  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player('playerContainer', {
      height: '1',
      width: '1',
      videoId: videoId,
      playerVars: {
        autoplay: 1,
        mute: 0,              // try unmuted first
        loop: 1,
        playlist: videoId,
        controls: 0,
        showinfo: 0,
        rel: 0,
        modestbranding: 1,
        playsinline: 1
      },
      events: {
        onReady: (e) => {
          playerReady = true;
          // we're inside the user gesture chain (click me -> startMusic -> onReady),
          // so unmuting + playing usually succeeds
          e.target.unMute();
          e.target.setVolume(90);
          e.target.playVideo();
          isMuted = false;
          const btn = document.getElementById('musicToggle');
          btn.querySelector('.icon').textContent = '🔊';
          btn.querySelector('.label').textContent = 'music on';
        },
        onStateChange: (e) => {
          if (e.data === YT.PlayerState.ENDED) {
            player.seekTo(0);
            player.playVideo();
          }
          // if browser paused it due to autoplay block, retry once
          if (e.data === YT.PlayerState.PAUSED && !isMuted) {
            setTimeout(() => {
              try { player.playVideo(); } catch (_) {}
            }, 300);
          }
        }
      }
    });
  };
}

function setupMusicToggle() {
  const btn = document.getElementById('musicToggle');
  const icon = btn.querySelector('.icon');
  const label = btn.querySelector('.label');

  btn.addEventListener('click', () => {
    if (!playerReady || !player) {
      setTimeout(() => btn.click(), 300);
      return;
    }
    if (isMuted) {
      player.unMute();
      player.setVolume(90);
      isMuted = false;
      icon.textContent = '🔊';
      label.textContent = 'music on';
    } else {
      player.mute();
      isMuted = true;
      icon.textContent = '🔇';
      label.textContent = 'music off';
    }
  });
}

/* ---------- boot ---------- */
(async function init() {
  const data = await loadData();
  renderCats(data.cats);
  renderInfo(data);
  videoId = data.music.videoId;

  const startScreen = document.getElementById('startScreen');
  const infoScreen = document.getElementById('infoScreen');
  const clickBtn = document.getElementById('clickMeBtn');
  const musicToggle = document.getElementById('musicToggle');

  clickBtn.addEventListener('click', () => {
    startScreen.classList.add('hidden');
    startScreen.hidden = true;
    infoScreen.hidden = false;
    musicToggle.hidden = false;
    startMusic();
  });

  setupMusicToggle();
})();
