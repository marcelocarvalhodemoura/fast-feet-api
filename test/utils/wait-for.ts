type Assertions = () => void | Promise<void>

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Repete as asserções até que passem ou até esgotar o tempo limite.
 * Útil para efeitos assíncronos disparados por eventos de domínio.
 */
export async function waitFor(assertions: Assertions, maxDuration = 2000) {
  const startTime = Date.now()
  let lastError: unknown

  do {
    try {
      await assertions()
      return
    } catch (error) {
      lastError = error
      await sleep(20)
    }
  } while (Date.now() - startTime <= maxDuration)

  throw lastError
}
