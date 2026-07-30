type Assertions = () => void

export async function waitFor(assertions: Assertions, maxDuration = 1000) {
  return new Promise<void>((resolve, reject) => {
    const startTime = Date.now()

    const interval = setInterval(() => {
      try {
        assertions()
        clearInterval(interval)
        resolve()
      } catch (error) {
        if (Date.now() - startTime > maxDuration) {
          clearInterval(interval)
          reject(error)
        }
      }
    }, 10)
  })
}
