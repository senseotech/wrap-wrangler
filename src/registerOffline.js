import { toast } from 'sonner'

export async function registerOffline() {
  const workers = navigator.serviceWorker
  if (!workers || window.Capacitor?.isNativePlatform?.()) return

  try {
    const registration = await workers.register('/service-worker.js', { updateViaCache: 'none' })
    let reloadOnUpdate = false
    workers.addEventListener('controllerchange', () => {
      if (reloadOnUpdate) window.location.reload()
    })

    const offerUpdate = () => {
      if (!registration.waiting || !workers.controller) return

      toast('Wrap Wrangler update ready', {
        id: 'wrap-wrangler-update',
        duration: Infinity,
        description: 'Reload when you’re done with your measurements.',
        action: {
          label: 'Reload',
          onClick: () => {
            if (registration.waiting) {
              reloadOnUpdate = true
              registration.waiting.postMessage('activate-update')
            } else {
              // Another tab may have already activated the update.
              window.location.reload()
            }
          },
        },
      })
    }

    registration.addEventListener('updatefound', () => {
      registration.installing?.addEventListener('statechange', offerUpdate)
    })
    // An update can already be downloading or waiting when this page opens.
    registration.installing?.addEventListener('statechange', offerUpdate)
    offerUpdate()

    const checkForUpdate = () => {
      registration.update().catch(() => {})
    }
    window.addEventListener('online', checkForUpdate)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && navigator.onLine) checkForUpdate()
    })
  } catch (error) {
    console.warn('Wrap Wrangler could not enable offline use.', error)
  }
}
