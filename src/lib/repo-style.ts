import "@/src/lib/repo-style.css"
import { browser } from "wxt/browser"

export async function startRepoStyle() {
  const setEnabled = (enabled: unknown = true) =>
    document.documentElement.classList.toggle("repo-style-disabled", !enabled)

  const { repoStyleEnabled } = await browser.storage.local.get("repoStyleEnabled")
  setEnabled(repoStyleEnabled)

  browser.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local" && changes.repoStyleEnabled) {
      setEnabled(changes.repoStyleEnabled.newValue)
    }
  })
}
