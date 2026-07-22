import { startHomeSort } from "@/src/lib/home-sort"
import { startRepoStyle } from "@/src/lib/repo-style"

export default defineContentScript({
  matches: ["https://github.com/*"],
  runAt: "document_start",
  async main() {
    await Promise.all([startRepoStyle(), startHomeSort()])
  },
})
