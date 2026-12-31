import { useCallback, useEffect, useState } from 'react'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

export interface InstallPromptState {
  /** True once the browser has offered an install prompt for this page. */
  canInstall: boolean
  /** Opens the browser's install prompt, then clears it. */
  install: () => Promise<void>
}

/**
 * Captures the browser's `beforeinstallprompt` event so the app can show its
 * own install action. Browsers that do not support the event (iOS Safari, for
 * example) simply keep `canInstall` false and rely on their own install flow.
 */
export function useInstallPrompt(): InstallPromptState {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null)

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault()
      setPromptEvent(event as InstallPromptEvent)
    }
    const handleInstalled = () => setPromptEvent(null)

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  const install = useCallback(async () => {
    if (!promptEvent) return

    try {
      await promptEvent.prompt()
      await promptEvent.userChoice
    } catch {
      // The browser can reject the prompt if it was already used or blocked.
    } finally {
      setPromptEvent(null)
    }
  }, [promptEvent])

  return { canInstall: promptEvent !== null, install }
}
