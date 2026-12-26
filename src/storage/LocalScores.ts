type Store = Pick<Storage, "getItem" | "setItem">;
export class LocalScores {
  private memory = new Map<string, number>();
  constructor(private getStore: () => Store = () => localStorage) {}
  submit(level: string, exit: string, total: number) {
    const key = "barista:v1:" + level + ":" + exit;
    let best = this.memory.get(key) ?? -1;
    try {
      const saved = this.getStore().getItem(key);
      if (saved !== null && Number.isSafeInteger(Number(saved)))
        best = Math.max(best, Number(saved));
    } catch {
      /* Private browsing may deny reads. */
    }
    if (total <= best) return false;
    this.memory.set(key, total);
    try {
      this.getStore().setItem(key, String(total));
    } catch {
      /* Keep the session record. */
    }
    return true;
  }
}
