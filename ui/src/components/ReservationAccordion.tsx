import type { ReactNode, Ref } from 'react'
import { useId } from 'react'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Typography,
} from '@mui/material'
import { ChevronDown, type LucideIcon as Icon } from 'lucide-react'
import { uiStyles } from '../app/theme'
import LucideIcon from './LucideIcon'

type ReservationAccordionProps = {
  title: string
  summary?: string
  showExpandedSummary?: boolean
  icon?: Icon
  quiet?: boolean
  expanded?: boolean
  onOpen?: () => void
  onClose?: () => void
  headerRef?: Ref<HTMLButtonElement>
  children: ReactNode
}

export default function ReservationAccordion({
  title,
  summary,
  showExpandedSummary = false,
  icon,
  quiet = false,
  expanded,
  onOpen,
  onClose,
  headerRef,
  children,
}: ReservationAccordionProps) {
  const id = useId()
  return (
    <Accordion
      expanded={expanded}
      onChange={(_, next) => {
        if (next) onOpen?.()
        else onClose?.()
      }}
      disableGutters
      elevation={0}
      sx={uiStyles.reservationAccordion(quiet)}
    >
      <AccordionSummary
        component="button"
        ref={headerRef}
        id={`${id}-title`}
        aria-controls={`${id}-content`}
        aria-disabled={(expanded && !onClose) || undefined}
        type="button"
        expandIcon={<LucideIcon icon={ChevronDown} fontSize="small" />}
        sx={uiStyles.reservationAccordionHeader(quiet)}
      >
        {icon && <LucideIcon icon={icon} fontSize="small" color="primary" />}
        <Typography component="span" variant={quiet ? 'body1' : 'subtitle1'}>
          {title}
        </Typography>
        {(!expanded || showExpandedSummary) && summary && (
          <Typography
            component="span"
            variant="body2"
            color="text.secondary"
            sx={uiStyles.reservationAccordionSummary}
          >
            {summary}
          </Typography>
        )}
      </AccordionSummary>
      <AccordionDetails sx={uiStyles.reservationAccordionContent}>
        {children}
      </AccordionDetails>
    </Accordion>
  )
}
