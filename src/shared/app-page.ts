export const APP_URL = chrome.runtime.getURL('src/app/index.html')

/** Show an app page in an app tab that is open already (in this window first), else in a new tab. */
export async function openAppPage(path: string) {
  const url = `${APP_URL}#${path}`
  const [win, contexts] = await Promise.all([
    chrome.windows.getCurrent(),
    chrome.runtime.getContexts({ contextTypes: [chrome.runtime.ContextType.TAB] }),
  ])
  const tabs = contexts.filter((c) => c.documentUrl?.startsWith(APP_URL))
  const tab = tabs.find((c) => c.windowId === win.id) ?? tabs[0]
  if (tab) {
    await chrome.tabs.update(tab.tabId, { active: true, url })
    await chrome.windows.update(tab.windowId, { focused: true })
  } else {
    await chrome.tabs.create({ url })
  }
}
