import { uiProps, uiStyles } from './app/theme'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Stack } from '@mui/material'
import { BedDouble, Tent, Users } from 'lucide-react'
import LucideIcon from './components/LucideIcon'
import type {
  AccommodationIdentityKind,
  AccommodationIdentityValue,
} from './services/accommodationIdentity'

export function AccommodationIdentityIcon({
  kind,
}: {
  kind: AccommodationIdentityKind
}) {
  return (
    <LucideIcon
      icon={kind === 'camping' ? Tent : BedDouble}
      aria-hidden="true"
      focusable="false"
      sx={uiStyles.accommodationIdentityLucideIcon(kind)}
    />
  )
}

export default function AccommodationIdentity({
  identity,
  meta,
  people,
  compactMobile = false,
}: {
  identity: AccommodationIdentityValue
  meta?: ReactNode
  people?: number
  compactMobile?: boolean
}) {
  const { t } = useTranslation()
  return (
    <Stack
      component="span"
      {...uiProps.rowCompact}

      sx={uiStyles.accommodationIdentityStack(compactMobile)}
    >
      {identity.label && (
        <>
          <AccommodationIdentityIcon kind={identity.kind} />
          <Box
            component="span"
            sx={uiStyles.accommodationIdentityBox(compactMobile)}
          >
            {compactMobile ? (
              <>
                <Box component="span" sx={uiStyles.mobileOnlyInline}>
                  {identity.compactLabel ?? identity.label}
                </Box>
                <Box component="span" sx={uiStyles.desktopInline}>
                  {identity.label}
                </Box>
              </>
            ) : (
              identity.label
            )}
          </Box>
        </>
      )}
      {meta !== undefined && (
        <Box
          component="span"
          sx={uiStyles.accommodationIdentityBox4(compactMobile)}
        >
          {identity.label && '· '}
          {meta}
        </Box>
      )}
      {people !== undefined && (
        <>
          {(identity.label || meta !== undefined) && (
            <Box component="span">·</Box>
          )}
          <Stack
            component="span"
            {...uiProps.rowTight}

            sx={uiStyles.accommodationIdentityStack2}
          >
            <LucideIcon
              icon={Users}
              aria-hidden="true"
              focusable="false"
              sx={uiStyles.accommodationIdentityLucideIcon2}
            />
            <Box
              component="span"
              aria-label={t('stay.peopleCount', { count: people })}
            >
              {people}
            </Box>
          </Stack>
        </>
      )}
    </Stack>
  )
}
