import { MantineProvider } from '@mantine/core'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vite-plus/test'
import { PaperWorkspace } from './PaperWorkspace'
import type { PaperWorkspaceProps } from './PaperWorkspace'

type MediaListener = (event: MediaQueryListEvent) => void

function installMatchMedia(initialMobile: boolean) {
  const originalMatchMedia = window.matchMedia
  const queries: Array<{ query: string; listeners: Set<MediaListener> }> = []
  let mobile = initialMobile

  const matches = (query: string) =>
    mobile && (query.includes('max-width: 48em') || query.includes('max-width: 61.99em'))

  window.matchMedia = ((query: string) => {
    const entry = { query, listeners: new Set<MediaListener>() }
    queries.push(entry)
    return {
      get matches() {
        return matches(query)
      },
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
        if (typeof listener === 'function') {
          entry.listeners.add(listener as MediaListener)
        }
      },
      removeEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
        if (typeof listener === 'function') {
          entry.listeners.delete(listener as MediaListener)
        }
      },
      dispatchEvent: () => false,
    }
  }) as typeof window.matchMedia

  return {
    setMobile(value: boolean) {
      mobile = value
      for (const entry of queries) {
        for (const listener of entry.listeners) {
          listener({
            matches: matches(entry.query),
            media: entry.query,
          } as MediaQueryListEvent)
        }
      }
    },
    restore() {
      window.matchMedia = originalMatchMedia
    },
  }
}

function workspaceElement(props: Partial<PaperWorkspaceProps> = {}) {
  return (
    <MantineProvider env="test">
      <PaperWorkspace
        sidebar={<div>Sidebar content</div>}
        mainHeader={<span>Main title</span>}
        main={<div>Main content</div>}
        asideHeader={<span>Aside title</span>}
        aside={<div>Aside content</div>}
        {...props}
      />
    </MantineProvider>
  )
}

function renderWorkspace(props: Partial<PaperWorkspaceProps> = {}) {
  return render(workspaceElement(props))
}

describe('PaperWorkspace', () => {
  it('closes the right paper completely and reopens it from the main header', async () => {
    const user = userEvent.setup()
    renderWorkspace()

    expect(screen.getByText('Main content')).toBeInTheDocument()
    expect(screen.getByText('Aside content')).toBeInTheDocument()
    expect(
      screen.getByRole('separator', {
        name: 'Resize Workspace and inspector',
      }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Close inspector' }))

    expect(screen.queryByText('Aside content')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Show inspector' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )

    await user.click(screen.getByRole('button', { name: 'Show inspector' }))

    expect(screen.getByText('Aside content')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hide inspector' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('renders the collapse control inside the sidebar and no separate top header', () => {
    const { container } = renderWorkspace()

    expect(container.querySelector('header')).not.toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Navigation' })).toContainElement(
      screen.getByRole('button', { name: 'Collapse sidebar' }),
    )
    const mainSection = screen.getByText('Main title').closest('section')
    expect(mainSection).not.toBeNull()
    expect(mainSection?.querySelector('button[aria-label="Open navigation menu"]')).not.toBeNull()
  })

  it('collapsed sidebar keeps primary destinations visible', async () => {
    const user = userEvent.setup()
    renderWorkspace({
      sidebar: ({ collapsed, openSidebar }) =>
        collapsed ? (
          <div>
            <button type="button" aria-label="First" onClick={openSidebar}>
              F
            </button>
            <button type="button" aria-label="Second">
              S
            </button>
            <button type="button" aria-label="Third">
              T
            </button>
            <button type="button" aria-label="Fourth">
              L
            </button>
          </div>
        ) : (
          <div>Sidebar content</div>
        ),
    })

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }))

    const nav = screen.getByRole('navigation', { name: 'Navigation' })
    for (const name of ['First', 'Second', 'Third', 'Fourth']) {
      expect(within(nav).getByRole('button', { name })).toBeInTheDocument()
    }
    expect(screen.queryByText('Sidebar content')).not.toBeInTheDocument()
  })

  it('toggle remains at the sidebar top when collapsed', async () => {
    const user = userEvent.setup()
    renderWorkspace()

    const nav = screen.getByRole('navigation', { name: 'Navigation' })
    const paper = screen.getByText('Main title').closest('section')
    expect(paper).not.toBeNull()

    await user.click(within(nav).getByRole('button', { name: 'Collapse sidebar' }))

    const expand = within(nav).getByRole('button', { name: 'Expand sidebar' })
    expect(expand).toHaveAttribute('aria-expanded', 'false')
    expect(
      within(paper as HTMLElement).queryByRole('button', {
        name: /expand sidebar/i,
      }),
    ).not.toBeInTheDocument()

    await user.click(expand)

    expect(within(nav).getByRole('button', { name: 'Collapse sidebar' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('view without inspector hides the panel and toggle', () => {
    renderWorkspace({ asideAvailable: false })

    expect(screen.getByText('Main content')).toBeInTheDocument()
    expect(screen.queryByText('Aside content')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /inspector/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('separator')).not.toBeInTheDocument()
  })

  it('view without inspector stays closed on compact viewports', () => {
    const media = installMatchMedia(true)

    try {
      renderWorkspace({ asideAvailable: false })

      expect(screen.getByText('Main content')).toBeInTheDocument()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(screen.queryByText('Aside content')).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /inspector/i })).not.toBeInTheDocument()
    } finally {
      media.restore()
    }
  })

  it('restores the inspector width after a view without an inspector', async () => {
    const user = userEvent.setup()
    const { rerender } = renderWorkspace()

    const handle = screen.getByRole('separator')
    handle.focus()
    await user.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}')
    expect(handle).toHaveAttribute('aria-valuenow', '62')

    rerender(workspaceElement({ asideAvailable: false }))
    expect(screen.queryByText('Aside content')).not.toBeInTheDocument()
    expect(screen.queryByRole('separator')).not.toBeInTheDocument()

    rerender(workspaceElement())
    expect(screen.getByText('Aside content')).toBeInTheDocument()
    expect(screen.getByRole('separator')).toHaveAttribute('aria-valuenow', '62')
  })

  it('keeps the resized width after the right paper is closed and reopened', async () => {
    const user = userEvent.setup()
    renderWorkspace()

    const handle = screen.getByRole('separator')
    expect(handle).toHaveAttribute('aria-valuenow', '65')

    handle.focus()
    await user.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}')
    expect(handle).toHaveAttribute('aria-valuenow', '62')

    await user.click(screen.getByRole('button', { name: 'Close inspector' }))
    await user.click(screen.getByRole('button', { name: 'Show inspector' }))

    expect(screen.getByRole('separator')).toHaveAttribute('aria-valuenow', '62')
    expect(screen.getByText('Aside content')).toBeInTheDocument()
  })

  it('starts with the right paper closed when asked', () => {
    renderWorkspace({ defaultAsideOpened: false })

    expect(screen.queryByText('Aside content')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Show inspector' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })

  it('shows the right paper as a dialog on compact viewports', async () => {
    const user = userEvent.setup()
    const media = installMatchMedia(true)

    try {
      renderWorkspace()

      expect(screen.queryByRole('separator')).not.toBeInTheDocument()
      expect(screen.queryByText('Aside content')).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Show inspector' }))

      expect(screen.getByRole('dialog', { name: 'Inspector' })).toBeInTheDocument()
      expect(screen.getByText('Aside content')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Close inspector' })).toHaveFocus()

      fireEvent.keyDown(window, { key: 'Escape' })

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Show inspector' })).toHaveFocus()
    } finally {
      media.restore()
    }
  })

  it('keeps the rail when an open mobile drawer returns to desktop', async () => {
    const user = userEvent.setup()
    const media = installMatchMedia(false)

    try {
      renderWorkspace({
        sidebar: ({ collapsed }) => (
          <div>{collapsed ? 'Rail content' : 'Full sidebar content'}</div>
        ),
      })

      await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
      expect(screen.getByText('Rail content')).toBeInTheDocument()

      act(() => media.setMobile(true))
      expect(screen.getByText('Full sidebar content')).toBeInTheDocument()

      const openMenu = document.querySelector<HTMLButtonElement>(
        'button[aria-label="Open navigation menu"]',
      )
      expect(openMenu).not.toBeNull()
      fireEvent.click(openMenu as HTMLButtonElement)

      act(() => media.setMobile(false))

      expect(screen.getByText('Rail content')).toBeInTheDocument()
      expect(screen.queryByText('Full sidebar content')).not.toBeInTheDocument()
    } finally {
      media.restore()
    }
  })
})
