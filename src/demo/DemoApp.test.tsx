import { MantineProvider } from '@mantine/core'
import { spotlight } from '@mantine/spotlight'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { cssVariablesResolver, theme } from '../theme'
import { DemoApp } from './DemoApp'

function renderApp() {
  return render(
    <MantineProvider
      env="test"
      theme={theme}
      cssVariablesResolver={cssVariablesResolver}
      defaultColorScheme="dark"
    >
      <DemoApp />
    </MantineProvider>,
  )
}

function getNav() {
  return screen.getByRole('navigation', { name: 'Workspace navigation' })
}

afterEach(() => {
  spotlight.close()
})

describe('DemoApp', () => {
  it('expanded sidebar shows the template menu', () => {
    renderApp()
    const nav = getNav()

    for (const name of ['Home', 'Edit', 'Review', 'Search']) {
      expect(within(nav).getByRole('button', { name })).toBeInTheDocument()
    }
    for (const removed of ['New session', 'Pinned', 'Recent', 'Automations', 'Search sessions']) {
      expect(within(nav).queryByText(removed)).not.toBeInTheDocument()
    }
  })

  it('collapsed sidebar keeps template destinations visible', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
    const nav = getNav()

    for (const name of ['Home', 'Edit', 'Review', 'Search']) {
      expect(within(nav).getByRole('button', { name })).toBeInTheDocument()
    }
    expect(within(nav).queryByText('Home')).not.toBeInTheDocument()
    expect(within(nav).getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()
  })

  it('expanded sidebar shows avatar-only profile in the footer', () => {
    renderApp()
    const nav = getNav()
    const avatar = within(nav).getByRole('img', { name: 'Your Name' })
    const theme = within(nav).getByRole('button', { name: 'Switch to light theme' })

    expect(avatar).toHaveTextContent('YN')
    expect(avatar).not.toHaveAttribute('aria-current')
    expect(avatar.tagName).not.toBe('BUTTON')
    expect(theme.compareDocumentPosition(avatar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(within(nav).queryByText('Your Name')).not.toBeInTheDocument()
    expect(within(nav).queryByText('Workspace owner')).not.toBeInTheDocument()
  })

  it('collapsed rail shows avatar-only profile in the footer', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
    const nav = getNav()
    const avatar = within(nav).getByRole('img', { name: 'Your Name' })
    const theme = within(nav).getByRole('button', { name: 'Switch to light theme' })
    const home = within(nav).getByRole('button', { name: 'Home' })

    expect(avatar).toHaveTextContent('YN')
    expect(avatar).not.toHaveAttribute('aria-current')
    expect(avatar.tagName).not.toBe('BUTTON')
    expect(theme.compareDocumentPosition(avatar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(home.compareDocumentPosition(avatar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(within(nav).queryByText('Your Name')).not.toBeInTheDocument()
    expect(within(nav).queryByText('Workspace owner')).not.toBeInTheDocument()
  })

  it('keeps menu icons the same size when the sidebar collapses', async () => {
    const user = userEvent.setup()
    renderApp()
    const nav = getNav()

    const expandedWidth = within(nav)
      .getByRole('button', { name: 'Home' })
      .querySelector('svg')
      ?.getAttribute('width')
    expect(expandedWidth).toBe('18')

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }))

    const railWidth = within(nav)
      .getByRole('button', { name: 'Home' })
      .querySelector('svg')
      ?.getAttribute('width')
    expect(railWidth).toBe(expandedWidth)
  })

  it('keeps the sidebar toggle icon the same size as the menu icons', async () => {
    const user = userEvent.setup()
    renderApp()
    const nav = getNav()

    const toggleIcon = within(nav)
      .getByRole('button', { name: 'Collapse sidebar' })
      .querySelector('svg')
    expect(toggleIcon?.getAttribute('width')).toBe('18')
    expect(toggleIcon?.getAttribute('height')).toBe('18')

    await user.click(within(nav).getByRole('button', { name: 'Collapse sidebar' }))

    const expandIcon = within(nav)
      .getByRole('button', { name: 'Expand sidebar' })
      .querySelector('svg')
    expect(expandIcon?.getAttribute('width')).toBe('18')
    expect(expandIcon?.getAttribute('height')).toBe('18')
  })

  it('home view opens without the inspector', () => {
    renderApp()

    expect(screen.getByRole('heading', { name: 'Home', level: 1 })).toBeInTheDocument()
    expect(screen.queryByText('Inspector paper')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /inspector/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('separator')).not.toBeInTheDocument()
  })

  it('inspector returns after visiting home', async () => {
    const user = userEvent.setup()
    renderApp()
    const nav = getNav()

    await user.click(within(nav).getByRole('button', { name: 'Edit' }))
    expect(screen.getByText('Inspector paper')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hide inspector' })).toBeInTheDocument()

    await user.click(within(nav).getByRole('button', { name: 'Home' }))
    expect(screen.queryByText('Inspector paper')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /inspector/i })).not.toBeInTheDocument()

    await user.click(within(nav).getByRole('button', { name: 'Edit' }))
    expect(screen.getByText('Inspector paper')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hide inspector' })).toBeInTheDocument()
  })

  it('sidebar destination opens its view', async () => {
    const user = userEvent.setup()
    renderApp()
    const nav = getNav()

    await user.click(within(nav).getByRole('button', { name: 'Edit' }))

    expect(screen.getByRole('heading', { name: 'Edit', level: 1 })).toBeInTheDocument()
    expect(within(nav).getByRole('button', { name: 'Edit' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('rail destination opens its view', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
    const nav = getNav()
    expect(within(nav).queryByText('Review')).not.toBeInTheDocument()

    await user.click(within(nav).getByRole('button', { name: 'Review' }))

    expect(screen.getByRole('heading', { name: 'Review', level: 1 })).toBeInTheDocument()
    expect(within(nav).getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()
    expect(within(nav).getByRole('button', { name: 'Review' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('active destination is announced', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
    const nav = getNav()
    const edit = within(nav).getByRole('button', { name: 'Edit' })

    await user.click(edit)

    expect(edit).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('button', { name: 'Search' })).not.toHaveAttribute('aria-current')
    expect(within(nav).getByRole('button', { name: 'Home' })).not.toHaveAttribute('aria-current')
  })

  it('search opens spotlight from the sidebar', async () => {
    const user = userEvent.setup()
    renderApp()
    const nav = getNav()

    await user.click(within(nav).getByRole('button', { name: 'Search' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('textbox', { name: 'Search views' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Home', level: 1 })).toBeInTheDocument()
  })

  it('search opens spotlight from the collapsed rail', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
    const nav = getNav()

    await user.click(within(nav).getByRole('button', { name: 'Search' }))

    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(within(nav).getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()
    expect(within(nav).queryByText('Home')).not.toBeInTheDocument()
  })

  it('spotlight filters actions and shows no matches', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(within(getNav()).getByRole('button', { name: 'Search' }))
    const dialog = await screen.findByRole('dialog')
    const search = within(dialog).getByRole('textbox', { name: 'Search views' })

    await user.type(search, 'unmatched-query')

    expect(await screen.findByText('No matching views')).toBeInTheDocument()
    expect(within(dialog).queryByRole('button', { name: /Home/ })).not.toBeInTheDocument()
  })

  it('spotlight action opens its view', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(within(getNav()).getByRole('button', { name: 'Search' }))
    const dialog = await screen.findByRole('dialog')

    await user.click(within(dialog).getByRole('button', { name: /Edit/ }))

    expect(screen.getByRole('heading', { name: 'Edit', level: 1 })).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('offers the install action when the browser fires beforeinstallprompt', async () => {
    const user = userEvent.setup()
    renderApp()

    const prompt = vi.fn().mockResolvedValue(undefined)
    const event = new Event('beforeinstallprompt', { cancelable: true })
    Object.assign(event, {
      prompt,
      userChoice: Promise.resolve({ outcome: 'accepted', platform: 'web' }),
    })

    act(() => {
      window.dispatchEvent(event)
    })

    const installButton = screen.getByRole('button', { name: /Install app/ })
    await user.click(installButton)

    expect(prompt).toHaveBeenCalledOnce()
    expect(screen.queryByRole('button', { name: /Install app/ })).not.toBeInTheDocument()
  })

  it('switches between dark and light themes and saves the choice', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: 'Switch to light theme' }))

    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('data-mantine-color-scheme', 'light')
    expect(localStorage.getItem('mantine-color-scheme-value')).toBe('light')

    await user.click(screen.getByRole('button', { name: 'Switch to dark theme' }))

    expect(document.documentElement).toHaveAttribute('data-mantine-color-scheme', 'dark')
    expect(localStorage.getItem('mantine-color-scheme-value')).toBe('dark')
  })

  it('theme control stays at the sidebar bottom when expanded', async () => {
    const user = userEvent.setup()
    renderApp()

    const nav = getNav()
    const paper = screen.getByRole('region', { name: 'Workspace' })
    const toggle = within(nav).getByRole('button', { name: 'Switch to light theme' })
    const navButtons = within(nav)
      .getAllByRole('button')
      .filter((button) => button.getAttribute('aria-label') !== 'Close navigation menu')

    expect(navButtons.at(-1)).toBe(toggle)
    expect(
      within(paper).queryByRole('button', { name: /Switch to (light|dark) theme/ }),
    ).not.toBeInTheDocument()

    await user.click(toggle)

    expect(document.documentElement).toHaveAttribute('data-mantine-color-scheme', 'light')
    expect(within(nav).getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument()

    await user.click(within(nav).getByRole('button', { name: 'Switch to dark theme' }))
  })

  it('theme control remains available in the collapsed rail', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
    const nav = getNav()
    const toggle = within(nav).getByRole('button', { name: 'Switch to light theme' })
    const railButtons = within(nav)
      .getAllByRole('button')
      .filter(
        (button) =>
          !['Expand sidebar', 'Close navigation menu'].includes(
            button.getAttribute('aria-label') ?? '',
          ),
      )

    expect(railButtons.at(-1)).toBe(toggle)

    await user.click(toggle)

    expect(document.documentElement).toHaveAttribute('data-mantine-color-scheme', 'light')
    expect(localStorage.getItem('mantine-color-scheme-value')).toBe('light')
    expect(within(nav).getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument()

    await user.click(within(nav).getByRole('button', { name: 'Switch to dark theme' }))
  })
})
