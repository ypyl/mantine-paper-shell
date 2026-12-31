import {
  Avatar,
  Group,
  Text,
  ThemeIcon,
  Tooltip,
  UnstyledButton,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core'
import { Spotlight, spotlight } from '@mantine/spotlight'
import type { SpotlightActionData } from '@mantine/spotlight'
import {
  IconDownload,
  IconFileSearch,
  IconHome,
  IconMoon,
  IconPencil,
  IconSearch,
  IconStack2,
  IconSun,
} from '@tabler/icons-react'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { PaperWorkspace } from '../components/PaperWorkspace'
import { useInstallPrompt } from '../pwa/useInstallPrompt'
import classes from './DemoApp.module.css'

type ViewId = 'home' | 'edit' | 'review'

interface TemplateView {
  id: ViewId
  label: string
  description: string
  icon: typeof IconHome
  hasInspector: boolean
}

const NAV_ICON_SIZE = 18
const PROFILE_NAME = 'Your Name'

function ProfileAvatar() {
  return (
    <Tooltip label={PROFILE_NAME} position="right" withArrow>
      <Avatar
        name={PROFILE_NAME}
        color="blue"
        radius="md"
        size={38}
        alt={PROFILE_NAME}
        role="img"
        aria-label={PROFILE_NAME}
      />
    </Tooltip>
  )
}

const VIEWS: TemplateView[] = [
  {
    id: 'home',
    label: 'Home',
    description:
      'Start with the main paper. Replace this placeholder with the first screen of your workspace.',
    icon: IconHome,
    hasInspector: false,
  },
  {
    id: 'edit',
    label: 'Edit',
    description: 'Use the Edit view for the working canvas: forms, editors, or detail panels.',
    icon: IconPencil,
    hasInspector: true,
  },
  {
    id: 'review',
    label: 'Review',
    description:
      'Use the Review view for checking work: summaries, approvals, or read-only output.',
    icon: IconFileSearch,
    hasInspector: true,
  },
]

interface SidebarProps {
  activeView: ViewId
  onSelectView: (id: ViewId) => void
  onSearch: () => void
  canInstall: boolean
  onInstall: () => void | Promise<void>
  themeToggle: ReactNode
}

function Sidebar({
  activeView,
  onSelectView,
  onSearch,
  canInstall,
  onInstall,
  themeToggle,
}: SidebarProps) {
  return (
    <div className={classes.sidebar}>
      <div className={classes.navList}>
        {VIEWS.map((view) => {
          const ViewIcon = view.icon
          const active = view.id === activeView
          return (
            <UnstyledButton
              key={view.id}
              className={classes.navItem}
              data-active={active || undefined}
              aria-current={active ? 'page' : undefined}
              onClick={() => onSelectView(view.id)}
            >
              <ViewIcon size={NAV_ICON_SIZE} />
              <span>{view.label}</span>
            </UnstyledButton>
          )
        })}

        <UnstyledButton className={classes.navItem} onClick={onSearch}>
          <IconSearch size={NAV_ICON_SIZE} />
          <span>Search</span>
        </UnstyledButton>
      </div>

      <div className={classes.sidebarFooter}>
        {canInstall ? (
          <UnstyledButton
            className={classes.installButton}
            onClick={() => {
              void onInstall()
            }}
          >
            <IconDownload size={17} />
            <span className={classes.installText}>
              <span>Install app</span>
              <span className={classes.installHint}>Open in its own window</span>
            </span>
          </UnstyledButton>
        ) : null}
        {themeToggle}
        <ProfileAvatar />
      </div>
    </div>
  )
}

interface SidebarRailProps {
  activeView: ViewId
  onSelectView: (id: ViewId) => void
  onSearch: () => void
  themeToggle: ReactNode
}

function SidebarRail({ activeView, onSelectView, onSearch, themeToggle }: SidebarRailProps) {
  return (
    <div className={classes.rail}>
      {VIEWS.map((view) => {
        const ViewIcon = view.icon
        const active = view.id === activeView
        return (
          <Tooltip key={view.id} label={view.label} position="right" withArrow>
            <UnstyledButton
              className={classes.railItem}
              data-active={active || undefined}
              aria-label={view.label}
              aria-current={active ? 'page' : undefined}
              onClick={() => onSelectView(view.id)}
            >
              <ViewIcon size={NAV_ICON_SIZE} />
            </UnstyledButton>
          </Tooltip>
        )
      })}

      <Tooltip label="Search" position="right" withArrow>
        <UnstyledButton className={classes.railItem} aria-label="Search" onClick={onSearch}>
          <IconSearch size={NAV_ICON_SIZE} />
        </UnstyledButton>
      </Tooltip>

      <div className={classes.railFooter}>
        {themeToggle}
        <ProfileAvatar />
      </div>
    </div>
  )
}

function ViewPlaceholder({ view }: { view: TemplateView }) {
  const ViewIcon = view.icon

  return (
    <div className={classes.view}>
      <div className={classes.viewInner}>
        <ThemeIcon size={44} radius="md" className={classes.viewIcon} aria-hidden="true">
          <ViewIcon size={22} />
        </ThemeIcon>
        <Text component="h1" className={classes.viewTitle}>
          {view.label}
        </Text>
        <Text className={classes.viewText}>{view.description}</Text>

        <div className={classes.viewNote}>
          <Text className={classes.viewNoteTitle}>Layout placeholder</Text>
          <Text className={classes.viewNoteText}>
            This paper is yours to fill. Keep the shell and replace this view with your own content.
          </Text>
        </div>
      </div>
    </div>
  )
}

function InspectorPlaceholder() {
  return (
    <div className={classes.inspector}>
      <Text className={classes.inspectorKicker}>Inspector paper</Text>
      <Text className={classes.inspectorText}>
        This secondary paper opens beside the active view. Drag the divider to resize it, close it
        with the × button, and reopen it from the main paper header.
      </Text>
    </div>
  )
}

export function DemoApp() {
  const [activeViewId, setActiveViewId] = useState<ViewId>('home')
  const [asideOpened, setAsideOpened] = useState(true)
  const { canInstall, install } = useInstallPrompt()
  const computedColorScheme = useComputedColorScheme('dark')
  const { setColorScheme } = useMantineColorScheme()
  const isDark = computedColorScheme === 'dark'
  const themeToggleLabel = isDark ? 'Switch to light theme' : 'Switch to dark theme'
  const activeView = VIEWS.find((view) => view.id === activeViewId) ?? VIEWS[0]

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', isDark ? '#0e0f11' : '#eceef2')
  }, [isDark])

  useEffect(() => () => spotlight.close(), [])

  const spotlightActions: SpotlightActionData[] = VIEWS.map((view) => {
    const ViewIcon = view.icon
    return {
      id: view.id,
      label: view.label,
      description: view.description,
      leftSection: <ViewIcon size={20} />,
      onClick: () => setActiveViewId(view.id),
    }
  })

  const themeToggle = (
    <Tooltip label={themeToggleLabel} position="right" withArrow>
      <UnstyledButton
        className={classes.themeToggle}
        aria-label={themeToggleLabel}
        onClick={() => setColorScheme(isDark ? 'light' : 'dark')}
      >
        {isDark ? <IconSun size={18} /> : <IconMoon size={18} />}
      </UnstyledButton>
    </Tooltip>
  )

  const mainHeader = (
    <Group gap={8} wrap="nowrap" className={classes.crumb}>
      <ThemeIcon size={24} radius="md" className={classes.brandMark} aria-hidden="true">
        <IconStack2 size={14} stroke={2.2} />
      </ThemeIcon>
      <Text size="sm" className={classes.crumbWorkspace}>
        mantine-paper-shell
      </Text>
      <Text size="sm" className={classes.crumbSlash} aria-hidden="true">
        /
      </Text>
      <Text size="sm" fw={600} truncate>
        {activeView.label}
      </Text>
    </Group>
  )

  return (
    <>
      <Spotlight
        actions={spotlightActions}
        nothingFound="No matching views"
        highlightQuery
        searchProps={{
          leftSection: <IconSearch size={18} />,
          placeholder: 'Search views...',
          'aria-label': 'Search views',
        }}
        overlayProps={{ blur: 0, backgroundOpacity: 0.35 }}
        transitionProps={{ duration: 120, transition: 'fade' }}
      />

      <PaperWorkspace
        sidebarLabel="Workspace navigation"
        sidebar={({ collapsed }) =>
          collapsed ? (
            <SidebarRail
              activeView={activeViewId}
              onSelectView={setActiveViewId}
              onSearch={spotlight.open}
              themeToggle={themeToggle}
            />
          ) : (
            <Sidebar
              activeView={activeViewId}
              onSelectView={setActiveViewId}
              onSearch={spotlight.open}
              canInstall={canInstall}
              onInstall={install}
              themeToggle={themeToggle}
            />
          )
        }
        mainHeader={mainHeader}
        main={<ViewPlaceholder view={activeView} />}
        asideTitle="Inspector"
        asideAvailable={activeView.hasInspector}
        asideOpened={asideOpened}
        onAsideOpenedChange={setAsideOpened}
        aside={<InspectorPlaceholder />}
      />
    </>
  )
}
