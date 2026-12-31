import { ActionIcon, AppShell, Group, Paper, Splitter, Text, Tooltip } from '@mantine/core'
import { useDisclosure, useMediaQuery, useUncontrolled } from '@mantine/hooks'
import type { SplitterPaneSize, UseSplitterReturnValue } from '@mantine/hooks'
import {
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconLayoutSidebarRightCollapse,
  IconLayoutSidebarRightExpand,
  IconMenu2,
  IconX,
} from '@tabler/icons-react'
import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import classes from './PaperWorkspace.module.css'

const COLLAPSED_SIDEBAR_WIDTH = 56

export interface PaperWorkspaceSidebarControls {
  /** Closes the mobile navigation drawer. It is a no-op on desktop. */
  closeMobileNav: () => void
  /** True when the desktop sidebar is in its collapsed icon-rail state. */
  collapsed: boolean
  /** Expands the desktop sidebar. */
  openSidebar: () => void
}

export interface PaperWorkspaceProps {
  /** Sidebar content. Pass a render function when a click inside it should close the mobile drawer or render a collapsed rail. */
  sidebar: ReactNode | ((controls: PaperWorkspaceSidebarControls) => ReactNode)
  /** Desktop sidebar width in pixels. */
  sidebarWidth?: number
  /** Accessible name for the sidebar navigation landmark. */
  sidebarLabel?: string
  /** Main paper content, below the main header. */
  main: ReactNode
  /** Content shown on the left side of the main paper header. */
  mainHeader?: ReactNode
  /** Extra controls shown before the built-in right-paper toggle. */
  mainActions?: ReactNode
  /** Accessible name for the main paper. */
  mainLabel?: string
  /** Right paper content. It is unmounted while the right paper is closed or unavailable. */
  aside: ReactNode
  /** Whether the right paper and its toggle are available for the current view. Defaults to true. */
  asideAvailable?: boolean
  /** Content shown on the left side of the right paper header, before the close button. */
  asideHeader?: ReactNode
  /** Accessible name for the right paper, also used for its close and reopen labels. */
  asideTitle?: string
  /** Controlled open state for the right paper on desktop. */
  asideOpened?: boolean
  /** Initial open state for the right paper on desktop when uncontrolled. */
  defaultAsideOpened?: boolean
  /** Called when the desktop right paper is opened or closed, including by dragging or Enter on the divider. */
  onAsideOpenedChange?: (opened: boolean) => void
  /** Initial right paper width as a percentage of the split workspace. */
  defaultAsideSize?: number
  /** Smallest right paper width while open, as a percentage. */
  minAsideSize?: number
  /** Largest right paper width, as a percentage. */
  maxAsideSize?: number
  /** Smallest main paper width, as a percentage. */
  minMainSize?: number
}

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(' ')
}

export function PaperWorkspace({
  sidebar,
  sidebarWidth = 252,
  sidebarLabel = 'Navigation',
  main,
  mainHeader,
  mainActions,
  mainLabel = 'Workspace',
  aside,
  asideAvailable = true,
  asideHeader,
  asideTitle = 'Inspector',
  asideOpened: controlledAsideOpened,
  defaultAsideOpened = true,
  onAsideOpenedChange,
  defaultAsideSize = 35,
  minAsideSize = 24,
  maxAsideSize = 55,
  minMainSize = 38,
}: PaperWorkspaceProps) {
  const asideId = useId()
  const asideAction = asideTitle.toLowerCase()
  const compact = useMediaQuery('(max-width: 48em)', undefined, {
    getInitialValueInEffect: false,
  })
  const mobileNav = useMediaQuery('(max-width: 61.99em)', undefined, {
    getInitialValueInEffect: false,
  })
  const [mobileOpened, { toggle: toggleMobile, close: closeMobile }] = useDisclosure(false)
  const [desktopOpened, { open: openDesktop, toggle: toggleDesktop }] = useDisclosure(true)
  const [mobileAsideOpened, { toggle: toggleMobileAside, close: closeMobileAside }] =
    useDisclosure(false)
  const [asideOpened, setAsideOpened] = useUncontrolled({
    value: controlledAsideOpened,
    defaultValue: defaultAsideOpened,
    finalValue: defaultAsideOpened,
    onChange: onAsideOpenedChange,
  })

  const splitterRef = useRef<UseSplitterReturnValue>(null)
  const asideToggleRef = useRef<HTMLButtonElement>(null)
  const mobileCloseRef = useRef<HTMLButtonElement>(null)
  const overlayWasOpen = useRef(false)
  const [sizes, setSizes] = useState<SplitterPaneSize[]>(() =>
    asideOpened ? [100 - defaultAsideSize, defaultAsideSize] : [100, 0],
  )

  const effectiveAsideOpened = asideAvailable && asideOpened

  useEffect(() => {
    if (!asideAvailable) return
    const splitter = splitterRef.current
    if (!splitter) return

    if (effectiveAsideOpened) {
      if (splitter.collapsed[1]) splitter.expand(1)
    } else if (!splitter.collapsed[1]) {
      splitter.collapse(1)
    }
  }, [asideAvailable, effectiveAsideOpened])

  useEffect(() => {
    if (!mobileNav && mobileOpened) closeMobile()
  }, [mobileNav, mobileOpened, closeMobile])

  useEffect(() => {
    if (!asideAvailable && mobileAsideOpened) closeMobileAside()
  }, [asideAvailable, mobileAsideOpened, closeMobileAside])

  useEffect(() => {
    const open = compact && asideAvailable && mobileAsideOpened
    if (open) {
      mobileCloseRef.current?.focus()
    } else if (overlayWasOpen.current) {
      asideToggleRef.current?.focus()
    }
    overlayWasOpen.current = open
  }, [compact, asideAvailable, mobileAsideOpened])

  useEffect(() => {
    if (!compact || !asideAvailable || !mobileAsideOpened) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMobileAside()
        return
      }

      if (event.key !== 'Tab') return
      const dialog = document.getElementById(asideId)
      if (!dialog) return

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      )
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [compact, asideAvailable, mobileAsideOpened, closeMobileAside, asideId])

  const asideVisible = asideAvailable && (compact ? mobileAsideOpened : asideOpened)

  const handleCollapseChange = (panelIndex: number, collapsed: boolean) => {
    if (panelIndex === 1 && asideAvailable) setAsideOpened(!collapsed)
  }

  const closeAside = () => {
    if (compact) {
      closeMobileAside()
    } else {
      setAsideOpened(false)
    }
  }

  const toggleAside = () => {
    if (compact) {
      toggleMobileAside()
    } else {
      setAsideOpened(!asideOpened)
    }
  }

  const asideToggleLabel = asideVisible ? `Hide ${asideAction}` : `Show ${asideAction}`
  const navToggleLabel = mobileOpened ? 'Close navigation menu' : 'Open navigation menu'
  const sidebarButtonLabel = desktopOpened ? 'Collapse sidebar' : 'Expand sidebar'

  const mainPaper = (
    <Paper component="section" aria-label={mainLabel} className={classes.paper}>
      <div className={classes.mainHeader}>
        <div className={classes.mainHeaderStart}>
          <Tooltip label={navToggleLabel} withArrow>
            <ActionIcon
              hiddenFrom="md"
              variant="subtle"
              color="gray"
              size="md"
              onClick={toggleMobile}
              aria-label={navToggleLabel}
              aria-expanded={mobileOpened}
            >
              <IconMenu2 size={18} />
            </ActionIcon>
          </Tooltip>

          {mainHeader ?? (
            <Text size="sm" fw={600}>
              {mainLabel}
            </Text>
          )}
        </div>

        <Group gap={4} wrap="nowrap">
          {mainActions}
          {asideAvailable ? (
            <Tooltip label={asideToggleLabel} withArrow>
              <ActionIcon
                ref={asideToggleRef}
                variant={asideVisible ? 'subtle' : 'light'}
                color={asideVisible ? 'gray' : 'blue'}
                size="md"
                onClick={toggleAside}
                aria-label={asideToggleLabel}
                aria-expanded={asideVisible}
                aria-controls={asideId}
              >
                {asideVisible ? (
                  <IconLayoutSidebarRightCollapse size={17} />
                ) : (
                  <IconLayoutSidebarRightExpand size={17} />
                )}
              </ActionIcon>
            </Tooltip>
          ) : null}
        </Group>
      </div>

      <div className={classes.mainBody}>{main}</div>
    </Paper>
  )

  const renderAside = (overlay: boolean) => (
    <Paper
      component="aside"
      id={asideId}
      aria-label={asideTitle}
      role={overlay ? 'dialog' : undefined}
      aria-modal={overlay ? true : undefined}
      className={cx(classes.paper, overlay && classes.mobileAsidePaper)}
    >
      <div className={classes.asideHeader}>
        <div className={classes.asideHeaderStart}>
          {asideHeader ?? (
            <Text size="sm" fw={600}>
              {asideTitle}
            </Text>
          )}
        </div>

        <Tooltip label={`Close ${asideAction}`} withArrow>
          <ActionIcon
            ref={overlay ? mobileCloseRef : undefined}
            variant="subtle"
            color="gray"
            size="md"
            onClick={closeAside}
            aria-label={`Close ${asideAction}`}
          >
            <IconX size={17} />
          </ActionIcon>
        </Tooltip>
      </div>

      <div className={classes.asideBody}>{overlay || effectiveAsideOpened ? aside : null}</div>
    </Paper>
  )

  return (
    <>
      {mobileOpened ? (
        <div className={classes.navBackdrop} aria-hidden="true" onClick={closeMobile} />
      ) : null}

      <AppShell
        navbar={{
          width: desktopOpened ? sidebarWidth : COLLAPSED_SIDEBAR_WIDTH,
          breakpoint: 'md',
          collapsed: { mobile: !mobileOpened },
        }}
        padding={0}
        withBorder={false}
        transitionDuration={0}
        className={classes.shell}
      >
        <AppShell.Navbar className={classes.navbar} aria-label={sidebarLabel}>
          <div className={classes.navbarControls}>
            <Tooltip label={sidebarButtonLabel} position="right" withArrow>
              <ActionIcon
                visibleFrom="md"
                variant="subtle"
                color="gray"
                size={36}
                onClick={toggleDesktop}
                aria-label={sidebarButtonLabel}
                aria-expanded={desktopOpened}
              >
                {desktopOpened ? (
                  <IconLayoutSidebarLeftCollapse size={18} />
                ) : (
                  <IconLayoutSidebarLeftExpand size={18} />
                )}
              </ActionIcon>
            </Tooltip>

            <Tooltip label="Close navigation menu" position="right" withArrow>
              <ActionIcon
                hiddenFrom="md"
                variant="subtle"
                color="gray"
                size={36}
                onClick={closeMobile}
                aria-label="Close navigation menu"
                aria-expanded={mobileOpened}
              >
                <IconX size={18} />
              </ActionIcon>
            </Tooltip>
          </div>

          <div className={classes.navbarScroll}>
            {typeof sidebar === 'function'
              ? sidebar({
                  closeMobileNav: closeMobile,
                  collapsed: !desktopOpened && !mobileNav,
                  openSidebar: openDesktop,
                })
              : sidebar}
          </div>
        </AppShell.Navbar>

        <AppShell.Main className={classes.main}>
          <div className={classes.workspace}>
            {compact ? (
              <>
                {mainPaper}
                {asideAvailable && mobileAsideOpened ? (
                  <div className={classes.mobileAsideLayer}>
                    <div
                      className={classes.mobileAsideBackdrop}
                      aria-hidden="true"
                      onClick={closeMobileAside}
                    />
                    {renderAside(true)}
                  </div>
                ) : null}
              </>
            ) : (
              <Splitter
                splitterRef={splitterRef}
                className={classes.splitter}
                classNames={{
                  pane: classes.pane,
                  handle: classes.handle,
                  thumb: classes.thumb,
                }}
                sizes={asideAvailable ? sizes : [100]}
                onSizeChange={asideAvailable ? setSizes : undefined}
                onCollapseChange={handleCollapseChange}
                mod={{ 'aside-collapsed': !effectiveAsideOpened }}
                lineSize={12}
                handleColor="transparent"
                withHandle
                getHandleProps={() => ({
                  'aria-label': `Resize ${mainLabel} and ${asideAction}`,
                })}
              >
                <Splitter.Pane
                  defaultSize={asideAvailable ? 100 - defaultAsideSize : 100}
                  min={asideAvailable ? minMainSize : 100}
                  className={classes.mainPane}
                >
                  {mainPaper}
                </Splitter.Pane>

                {asideAvailable ? (
                  <Splitter.Pane
                    defaultSize={defaultAsideSize}
                    min={minAsideSize}
                    max={maxAsideSize}
                    collapseThreshold={Math.max(1, minAsideSize - 4)}
                    collapsible
                    className={cx(classes.pane, classes.asidePane)}
                  >
                    {renderAside(false)}
                  </Splitter.Pane>
                ) : null}
              </Splitter>
            )}
          </div>
        </AppShell.Main>
      </AppShell>
    </>
  )
}
