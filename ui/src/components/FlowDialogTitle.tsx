import { Box, MobileStepper, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import ModalHeader from './ModalHeader'
import { uiStyles } from '../app/theme'

export default function FlowDialogTitle({
  onClose,
  closeDisabled,
  id,
  title,
  steps,
  step = 0,
  summary,
}: {
  onClose: () => void
  closeDisabled?: boolean
  id: string
  title: string
  steps?: readonly string[]
  step?: number
  summary?: ReactNode
}) {
  return (
    <>
      <ModalHeader
        id={steps ? undefined : id}
        onClose={onClose}
        closeDisabled={closeDisabled}
      >
        {steps ? (
          <MobileStepper
            variant="dots"
            steps={steps.length}
            activeStep={step}
            position="static"
            sx={uiStyles.reservationStepHeader}
            nextButton={null}
            backButton={
              <Box>
                <Typography
                  id={id}
                  component="p"
                  variant="subtitle2"
                  color="text.secondary"
                >
                  {title}
                </Typography>
                <Typography component="h2" variant="h5" aria-live="polite">
                  {steps[step]}
                </Typography>
              </Box>
            }
          />
        ) : (
          <Typography component="h2" variant="h5">
            {title}
          </Typography>
        )}
      </ModalHeader>
      {summary && <Box sx={uiStyles.reservationHeaderSummary}>{summary}</Box>}
    </>
  )
}
