import { Box, DialogTitle, IconButton } from '@mui/material'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { uiStyles } from '../app/theme'
import LucideIcon from './LucideIcon'

type Props = {
  id?: string
  children: ReactNode
  onClose: () => void
  closeDisabled?: boolean
}

export default function ModalHeader({
  id,
  children,
  onClose,
  closeDisabled,
}: Props) {
  const { t } = useTranslation()
  return (
    <DialogTitle component="div" sx={uiStyles.modalHeader}>
      <Box id={id} sx={uiStyles.modalHeaderContent}>
        {children}
      </Box>
      <IconButton
        aria-label={t('common.close')}
        disabled={closeDisabled}
        onClick={onClose}
      >
        <LucideIcon icon={X} aria-hidden />
      </IconButton>
    </DialogTitle>
  )
}
