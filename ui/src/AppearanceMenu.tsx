import { useId, useState } from 'react'
import {
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Tooltip,
} from '@mui/material'
import { LogOut, Moon, Sun, SunMoon, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import LucideIcon from './components/LucideIcon'
import type { Appearance } from './app/appearance'

type Props = {
  onLogout?: () => void
  logoutPending?: boolean
  appearance: Appearance
  onAppearanceChange: (value: Appearance) => void
}

const options = [
  { value: 'automatic', icon: SunMoon },
  { value: 'light', icon: Sun },
  { value: 'dark', icon: Moon },
] as const

export default function AppearanceMenu({
  onLogout,
  logoutPending,
  appearance,
  onAppearanceChange,
}: Props) {
  const { t } = useTranslation()
  const menuId = useId()
  const buttonId = useId()
  const label = t(onLogout ? 'navigation.account' : 'appearance.title')
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  return (
    <>
      <Tooltip title={label}>
        <IconButton
          id={buttonId}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={Boolean(anchor)}
          aria-controls={anchor ? menuId : undefined}
          onClick={(event) => setAnchor(event.currentTarget)}
        >
          <LucideIcon icon={onLogout ? UserRound : SunMoon} />
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        slotProps={{ list: { id: menuId, 'aria-labelledby': buttonId } }}
      >
        {options.map(({ value, icon }) => (
          <MenuItem
            key={value}
            role="menuitemradio"
            selected={appearance === value}
            aria-checked={appearance === value}
            onClick={() => {
              onAppearanceChange(value)
              setAnchor(null)
            }}
          >
            <ListItemIcon>
              <LucideIcon icon={icon} />
            </ListItemIcon>
            {t(`appearance.${value}`)}
          </MenuItem>
        ))}
        {onLogout && (
          <MenuItem
            disabled={logoutPending}
            onClick={() => {
              setAnchor(null)
              onLogout()
            }}
          >
            <ListItemIcon>
              <LucideIcon icon={LogOut} />
            </ListItemIcon>
            {t('auth.logout')}
          </MenuItem>
        )}
      </Menu>
    </>
  )
}
