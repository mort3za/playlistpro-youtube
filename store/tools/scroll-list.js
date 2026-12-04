// Scroll the PlaylistPro list so that the row of the playing video is the second row.
;(() => {
  const r = document.querySelector('playlistpro-root').shadowRoot
  const box = [...r.querySelectorAll('*')].find(
    (e) => e.scrollHeight > e.clientHeight + 20 && getComputedStyle(e).overflowY !== 'visible',
  )
  const v = new URL(location.href).searchParams.get('v')
  const row = r.querySelector(`a[href*="v=${v}"]`)
  if (!box || !row) return 'none'
  const rowH = row.getBoundingClientRect().height
  box.scrollTop += row.getBoundingClientRect().top - box.getBoundingClientRect().top - rowH
  return 'ok'
})()
