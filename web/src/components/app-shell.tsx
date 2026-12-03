import { useCallback, useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { isTauri } from '@tauri-apps/api/core'
import { toast } from 'sonner'
import { NavLink, useLocation, useNavigate } from 'react-router'
import { BookOpenText, Menu, Settings } from 'lucide-react'

import { REPORT_PAGES, navLabelKey } from '@/app-pages'
import { BrandMark } from '@/components/brand-mark'
import { LedgerErrors } from '@/components/ledger-errors'
import { PolicyBanner } from '@/components/policy-banner'
import { StartupLoading, useStartupScreen } from '@/components/startup-loading'
import { AccountDisplayToggle } from '@/components/account-display-toggle'
import { TimeFilterSelector } from '@/components/time-filter-selector'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useTheme } from '@/components/theme-provider'
import { useI18n } from '@/i18n'
import { openHandbookWindow } from '@/lib/handbook-window'
import { cn } from '@/lib/utils'

function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title
    if (!isTauri()) return
    void import('@tauri-apps/api/window')
      .then(({ getCurrentWindow }) => getCurrentWindow().setTitle(title))
      .catch(() => undefined)
  }, [title])
}

function HandbookControl({
  appearance,
  onOpened,
}: {
  appearance: 'icon' | 'sheet'
  onOpened?: () => void
}) {
  const { t, locale } = useI18n()
  const { isDark } = useTheme()
  const label = t('handbook.title')
  if (!isTauri()) return null
  const windowTitle = t('brand.window')

  const open = () => {
    onOpened?.()
    void openHandbookWindow(windowTitle, locale, isDark ? 'dark' : 'light').catch(() => undefined)
  }

  if (appearance === 'icon') {
    return (
      <Button variant="ghost" size="icon-sm" aria-label={label} onClick={open}>
        <BookOpenText />
      </Button>
    )
  }

  return (
    <Button
      variant="ghost"
      aria-label={label}
      className="h-auto justify-start gap-2.5 px-3 py-2 text-muted-foreground"
      onClick={open}
    >
      <BookOpenText data-icon="inline-start" />
      <span>{label}</span>
    </Button>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const starting = useStartupScreen()
  const refreshAll = useCallback(() => {
    void queryClient.invalidateQueries().then(() => toast.success(t('common.refreshed')))
  }, [queryClient, t])
  const [mobileOpen, setMobileOpen] = useState(false)
  const brand = t('brand.short')
  const settingsDesktop = pathname === '/settings' && isTauri()
  const hideLedgerErrors = settingsDesktop
  const currentPage = REPORT_PAGES.find((page) => page.path === pathname)
  const documentTitle =
    pathname === '/settings'
      ? t('settings.title')
      : currentPage
        ? t(currentPage.key)
        : t('brand.window')
  useDocumentTitle(documentTitle)
  useEffect(() => {
    let disposed = false
    let stops: Array<() => void> = []
    if (isTauri()) {
      void import('@tauri-apps/api/event').then(({ listen }) =>
        Promise.all([
          listen('open-settings', () => navigate('/settings')),
          listen('navigate', (event) => {
            if (typeof event.payload === 'string') navigate(event.payload)
          }),
          listen('refresh', () => refreshAll()),
        ]).then((offs) => {
          if (disposed) offs.forEach((off) => off())
          else stops = offs
        }),
      )
    }
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey) return
      if (event.key === ',') {
        event.preventDefault()
        navigate('/settings')
        return
      }
      if (event.key === 'r' || event.key === 'R') {
        event.preventDefault()
        refreshAll()
        return
      }
      const index = Number(event.key)
      if (Number.isInteger(index) && index >= 1 && index <= REPORT_PAGES.length) {
        event.preventDefault()
        navigate(REPORT_PAGES[index - 1].path)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      disposed = true
      window.removeEventListener('keydown', onKey)
      stops.forEach((off) => off())
    }
  }, [navigate, refreshAll])
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  if (starting) return <StartupLoading />

  return (
    <div className={cn('flex flex-col bg-background', settingsDesktop ? 'h-svh overflow-hidden' : 'min-h-svh')}>
      <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between gap-1 px-2 sm:gap-2 sm:px-6 lg:px-8">
          <div className="flex shrink-0 items-center gap-1">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="md:hidden"
                  aria-label={t('nav.menu')}
                >
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <SheetHeader className="border-b p-4 text-left">
                  <SheetTitle className="flex items-center gap-2">
                    <BrandMark />
                    {brand}
                  </SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col gap-1 p-3">
                  {REPORT_PAGES.map(({ path, key, icon: Icon }) => (
                    <NavLink
                      key={path}
                      to={path}
                      end={path === '/'}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-primary/10 text-primary'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        )
                      }
                    >
                      <Icon className="size-4 shrink-0" />
                      <span>{t(key)}</span>
                    </NavLink>
                  ))}
                  <HandbookControl appearance="sheet" onOpened={() => setMobileOpen(false)} />
                </nav>
              </SheetContent>
            </Sheet>

            <NavLink
              to="/"
              className="flex items-center gap-1.5 whitespace-nowrap font-heading text-sm font-semibold tracking-tight"
            >
              <BrandMark />
              <span>{brand}</span>
            </NavLink>
          </div>

          <nav className="hidden md:flex items-center gap-0.5">
            {REPORT_PAGES.map((page) => {
              const label = t(navLabelKey(page))
              const title = t(page.key)
              return (
                <NavLink
                  key={page.path}
                  to={page.path}
                  end={page.path === '/'}
                  title={label === title ? undefined : title}
                  className={({ isActive }) =>
                    cn(
                      buttonVariants({ variant: 'ghost' }),
                      'h-16 rounded-none border-0 border-b-2 border-transparent px-3 text-[13px]',
                      isActive && 'border-b-primary bg-transparent text-primary hover:bg-transparent hover:text-primary',
                    )
                  }
                >
                  {label}
                </NavLink>
              )
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <TimeFilterSelector />
            <AccountDisplayToggle />
            <HandbookControl appearance="icon" />
            <NavLink
              to="/settings"
              aria-label={t('settings.title')}
              className={({ isActive }) =>
                cn(
                  buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
                  isActive && 'bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary',
                )
              }
            >
              <Settings />
            </NavLink>
          </div>
        </div>
      </header>

      <main
        className={
          settingsDesktop
            ? 'flex min-h-0 w-full flex-1 flex-col'
            : 'mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8 lg:px-11 lg:py-10'
        }
      >
        {hideLedgerErrors ? null : <LedgerErrors />}
        {children}
      </main>

      <PolicyBanner />
    </div>
  )
}
