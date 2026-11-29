import { Box, Stack, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { uiProps, uiStyles } from '../app/theme'

export default function CalendarLegend() {
  const { t } = useTranslation()
  return (
    <Stack {...uiProps.rowMedium} sx={uiStyles.wrapRow}>
      {(['free', 'partial', 'none'] as const).map((tone) => (
        <Typography key={tone} variant="caption">
          <Box
            component="span"
            aria-hidden="true"
            sx={uiStyles.availabilityLegendMarker(tone)}
          />
          {t(`calendar.${tone}`)}
        </Typography>
      ))}
    </Stack>
  )
}
