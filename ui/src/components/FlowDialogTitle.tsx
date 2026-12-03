import { Box, DialogTitle, MobileStepper, Typography } from '@mui/material'
import { uiStyles } from '../app/theme'

export default function FlowDialogTitle({
  id,
  title,
  steps,
  step,
}: {
  id: string
  title: string
  steps: readonly string[]
  step: number
}) {
  return (
    <DialogTitle component="div">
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
    </DialogTitle>
  )
}
