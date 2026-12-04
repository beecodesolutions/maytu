import { uiStyles } from './app/theme'
import { useTranslation } from 'react-i18next'
import { Box, Button, Typography } from '@mui/material'
import { CalendarPlus, LogIn } from 'lucide-react'
import LucideIcon from './components/LucideIcon'
import CampingIllustration from './assets/CampingIllustration'
import type { DayPeriod } from './app/timeOfDay'

import SectionIllustration from './assets/SectionIllustration'

type HomeHeaderProps = {
  compactSection?: 'stays' | 'reservations'
  name: string
  greeting: string
  userName?: string
  period?: DayPeriod
  action?: { kind: 'check-in' | 'reservation-create'; onClick: () => void }
}

export default function HomeHeader({
  compactSection,
  name,
  greeting,
  userName,
  period,
  action,
}: HomeHeaderProps) {
  const { t } = useTranslation()
  const isHome = period !== undefined
  return (
    <Box component="header" sx={uiStyles.pageHeader(isHome)}>
      <Box sx={uiStyles.pageHeadingRow(isHome)}>
        {compactSection ? (
          <SectionIllustration section={compactSection} />
        ) : (
          <CampingIllustration period={period} />
        )}
        <Box sx={uiStyles.shrinkable}>
          {!compactSection && (
            <Typography variant="overline" sx={uiStyles.campgroundEyebrow}>
              {name}
            </Typography>
          )}
          <Typography
            component="h1"
            tabIndex={-1}
            variant={isHome ? 'homeGreeting' : 'pageTitle'}
            sx={uiStyles.pageTitle}
          >
            {userName?.trim()
              ? t('home.greetingWithName', { greeting, name: userName.trim() })
              : greeting}
          </Typography>
        </Box>
      </Box>
      {action && (
        <Button
          type="button"
          onClick={action.onClick}
          startIcon={
            <LucideIcon
              icon={action.kind === 'check-in' ? LogIn : CalendarPlus}
            />
          }
          variant="contained"
          sx={uiStyles.homeHeaderButton(Boolean(compactSection))}
        >
          {action.kind === 'check-in'
            ? t('checkIn.register')
            : t('reservationCreate.quoteAction')}
        </Button>
      )}
    </Box>
  )
}
