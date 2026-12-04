import { uiProps, uiStyles } from './app/theme'
import { scrollWorkspaceToTop } from './app/workspaceScroll'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Box, Fab, Stack } from '@mui/material'
import { ArrowUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import LucideIcon from './components/LucideIcon'

type Props = {
  header: ReactNode
  notices?: ReactNode
  canReturnToTop: boolean
  children: ReactNode
}

export default function WorkspaceLayout({
  header,
  notices,
  canReturnToTop,
  children,
}: Props) {
  const { t } = useTranslation()
  const headerRef = useRef<HTMLDivElement>(null)
  const [headerAboveViewport, setHeaderAboveViewport] = useState(false)
  const showReturnToTop = canReturnToTop && headerAboveViewport

  useEffect(() => {
    const headerElement = headerRef.current
    if (!canReturnToTop || !headerElement) return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry) {
        setHeaderAboveViewport(
          !entry.isIntersecting && entry.boundingClientRect.bottom <= 0,
        )
      }
    })
    observer.observe(headerElement)
    return () => observer.disconnect()
  }, [canReturnToTop])

  function returnToTop() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    scrollWorkspaceToTop(reduceMotion ? 'instant' : 'smooth')
    headerRef.current?.querySelector('h1')?.focus({ preventScroll: true })
  }

  return (
    <Box id="workspace-scroll" sx={uiStyles.workspaceScroll}>
      <Box component="main" sx={uiStyles.workspaceContent(showReturnToTop)}>
        <Stack {...uiProps.stackSection}>
          {notices}
          {header && <Box ref={headerRef}>{header}</Box>}
          <Box sx={uiStyles.shrinkable}>{children}</Box>
        </Stack>
      </Box>
      {showReturnToTop && (
        <Fab
          aria-label={t('common.backToTop')}
          color="primary"
          size="small"
          onClick={returnToTop}
          sx={uiStyles.backToTopButton}
        >
          <LucideIcon icon={ArrowUp} />
        </Fab>
      )}
    </Box>
  )
}
