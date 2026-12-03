const cooldowns = new Map<string, number>()

const keyOf = (keyIdx: number, model: string) => `${keyIdx}:${model}`

export function setCooldown(keyIdx: number, model: string, ms: number): void {
  cooldowns.set(keyOf(keyIdx, model), Date.now() + ms)
}

export function cooldownLeftMs(keyIdx: number, model: string): number {
  const until = cooldowns.get(keyOf(keyIdx, model)) ?? 0
  return Math.max(0, until - Date.now())
}

export function isCoolingDown(keyIdx: number, model: string): boolean {
  return cooldownLeftMs(keyIdx, model) > 0
}

export function msUntilPacificMidnight(now = new Date()): number {
  const pacificNow = new Date(
    now.toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }),
  )
  const nextMidnight = new Date(pacificNow)
  nextMidnight.setHours(24, 0, 0, 0)
  return nextMidnight.getTime() - pacificNow.getTime()
}