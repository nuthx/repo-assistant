import React, { useEffect, useState } from "react"
import ReactDOM from "react-dom/client"
import { browser } from "wxt/browser"
import { Switch } from "@/src/components/switch"
import "@/src/popup/style.css"

function App() {
  const [repoStyleEnabled, setRepoStyleEnabled] = useState(true)
  const [homeSortEnabled, setHomeSortEnabled] = useState(true)

  useEffect(() => {
    browser.storage.local.get(["repoStyleEnabled", "homeSortEnabled"]).then((settings) => {
      const { repoStyleEnabled, homeSortEnabled } = settings as {
        repoStyleEnabled?: boolean
        homeSortEnabled?: boolean
      }
      setRepoStyleEnabled(repoStyleEnabled ?? true)
      setHomeSortEnabled(homeSortEnabled ?? true)
    })
  }, [])

  return (
    <main className="grid min-w-65 gap-3.5 bg-white p-4.5 font-sans text-[#24292f] antialiased">
      <label className="flex items-center justify-between text-sm">
        <span>仓库样式</span>
        <Switch
          checked={repoStyleEnabled}
          onChange={(repoStyleEnabled) => {
            setRepoStyleEnabled(repoStyleEnabled)
            browser.storage.local.set({ repoStyleEnabled })
          }}
        />
      </label>
      <label className="flex items-center justify-between text-sm">
        <span>首页仓库排序</span>
        <Switch
          checked={homeSortEnabled}
          onChange={(homeSortEnabled) => {
            setHomeSortEnabled(homeSortEnabled)
            browser.storage.local.set({ homeSortEnabled })
          }}
        />
      </label>
    </main>
  )
}

ReactDOM.createRoot(document.body).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
