import { uiProps, uiStyles } from './app/theme'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Stack, SvgIcon } from '@mui/material'
import OverlandVehicleIcon from './assets/OverlandVehicleIcon'
import { Users } from 'lucide-react'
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
  if (kind === 'neutral') return null
  if (kind === 'vehicle_storage')
    return (
      <OverlandVehicleIcon
        aria-hidden="true"
        sx={uiStyles.vehicleStoragePictogram}
      />
    )
  return (
    <SvgIcon
      aria-hidden="true"
      focusable="false"
      sx={uiStyles.inventoryPictogram(kind === 'camping')}
    >
      {kind === 'camping' ? (
        <>
          <path fillRule="evenodd" d="M1 21 10.5 3.5 20 21H1Zm5 0h9l-4.5-9Z" />
          <path d="M13 3.5h2L24 21h-2Z" />
        </>
      ) : (
        <path
          fillRule="evenodd"
          d="M1 21v-6C1 8.7 5.6 3 12 3s11 5.7 11 12v6h-9v-8H9v8H1Zm15-8v4h4v-4Z"
        />
      )}
    </SvgIcon>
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
