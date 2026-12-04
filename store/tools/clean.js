// Store screenshots: show the video thumbnail in the player (a headless browser often gets the
// "confirm you're not a bot" message there), and hide the recommended videos below our list.
;(() => {
  const id = new URL(location.href).searchParams.get('v')
  let s = document.getElementById('pp-shot')
  if (!s) {
    s = document.createElement('style')
    s.id = 'pp-shot'
    document.head.append(s)
  }
  s.textContent = `
    #error-screen { display: none !important; }
    #player .pp-poster { position: absolute; inset: 0; background: #000 center / cover no-repeat; z-index: 1000; border-radius: 12px; visibility: visible !important; }
    #related { visibility: hidden !important; }
  `
  const p = document.querySelector('#player-container-outer') || document.querySelector('#player')
  let poster = p.querySelector('.pp-poster')
  if (!poster) {
    poster = document.createElement('div')
    poster.className = 'pp-poster'
    p.append(poster)
  }
  poster.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/maxresdefault.jpg)`
  return 'ok'
})()
