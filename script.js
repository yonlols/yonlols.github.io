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
        mute: 0,              // <-- try unmuted first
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
          // key trick: we're inside a user gesture chain (click me -> startMusic -> onReady)
          // so unmuting + playing usually succeeds in modern browsers
          e.target.unMute();
          e.target.setVolume(90);
          e.target.playVideo();
          // safety: if browser blocked it, keep state consistent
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
          // if the browser paused it because it refused unmuted autoplay,
          // try to resume once (this often works because the click gesture is still "fresh")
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
