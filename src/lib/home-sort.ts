import { browser } from "wxt/browser"

const handledHomeLists = new WeakSet<HTMLElement>()
let repositoryOrderPromise: Promise<string[] | undefined> | undefined

export async function startHomeSort() {
  const settings = await browser.storage.local.get("homeSortEnabled")
  let enabled = settings.homeSortEnabled ?? true

  const refresh = () => {
    if (!enabled || !isHomePage()) {
      return
    }

    const homeList = document.querySelector<HTMLElement>('[data-testid="dashboard-repositories"]')
    if (homeList && !handledHomeLists.has(homeList)) {
      handledHomeLists.add(homeList)
      void sortHomeRepositories(homeList)
    }
  }

  refresh()

  const observer = new MutationObserver(refresh)
  observer.observe(document.documentElement, { childList: true, subtree: true })

  browser.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local" || !changes.homeSortEnabled) {
      return
    }

    enabled = changes.homeSortEnabled.newValue ?? true
    if (isHomePage()) {
      window.location.reload()
    }
  })
}

function isHomePage() {
  return window.location.pathname === "/"
}

async function sortHomeRepositories(homeList: HTMLElement) {
  const repositoryOrder = await getRepositoryOrder()
  if (!repositoryOrder) {
    return
  }

  const showMoreButton = homeList.querySelector<HTMLButtonElement>('[data-testid="dynamic-side-panel-items-show-more"]')
  const showMoreItem = showMoreButton?.closest<HTMLElement>("li")
  const collapsedShowMoreItem = showMoreItem?.cloneNode(true) as HTMLElement | undefined

  if (showMoreButton) {
    await expandHomeRepositories(homeList, showMoreButton)
  }

  const repositories = Array.from(
    homeList.querySelectorAll<HTMLAnchorElement>('a[data-testid="dynamic-side-panel-items-item"]'),
  ).flatMap((link) => {
    const node = link.closest<HTMLElement>('li[data-component="ActionList.Item"]')
    return node ? [{ name: link.pathname.slice(1).toLowerCase(), node }] : []
  })

  const list = repositories[0]?.node.parentElement
  if (!list) {
    return
  }

  const order = new Map(repositoryOrder.map((name, index) => [name.toLowerCase(), index]))
  repositories.sort((a, b) => {
    const aIndex = order.get(a.name) ?? Number.MAX_SAFE_INTEGER
    const bIndex = order.get(b.name) ?? Number.MAX_SAFE_INTEGER
    return aIndex - bIndex
  })

  repositories.forEach(({ node }, index) => {
    node.hidden = Boolean(collapsedShowMoreItem && index >= 10)
    list.append(node)
  })

  if (collapsedShowMoreItem) {
    list.append(collapsedShowMoreItem)
    collapsedShowMoreItem.addEventListener("click", () => {
      repositories.forEach(({ node }) => {
        node.hidden = false
      })
      collapsedShowMoreItem.remove()
    })
  }
}

function expandHomeRepositories(homeList: HTMLElement, button: HTMLButtonElement) {
  const initialCount = homeList.querySelectorAll('[data-testid="dynamic-side-panel-items-item"]').length

  return new Promise<void>((resolve) => {
    const observer = new MutationObserver(() => {
      const currentCount = homeList.querySelectorAll('[data-testid="dynamic-side-panel-items-item"]').length
      if (currentCount > initialCount) {
        observer.disconnect()
        resolve()
      }
    })

    observer.observe(homeList, { childList: true, subtree: true })
    button.click()
  })
}

function getRepositoryOrder() {
  repositoryOrderPromise ??= fetch("/repos?q=contributed-by%3A%40me+sort%3Aupdated")
    .then(async (response) => {
      if (!response.ok) {
        return undefined
      }

      const page = new DOMParser().parseFromString(await response.text(), "text/html")
      const payload = page.querySelector(
        'react-app[app-name="repos-finder"] script[data-target="react-app.embeddedData"]',
      )?.textContent

      if (!payload) {
        return undefined
      }

      const data = JSON.parse(payload) as {
        payload?: {
          reposFinderPageRoute?: {
            repositories?: Array<{ name: string; owner: string }>
          }
        }
      }

      return data.payload?.reposFinderPageRoute?.repositories?.map(({ owner, name }) => `${owner}/${name}`)
    })
    .catch(() => undefined)

  return repositoryOrderPromise
}
