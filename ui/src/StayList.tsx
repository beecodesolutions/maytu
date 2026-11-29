import { uiProps, uiStyles, checkoutActionStyles } from './app/theme'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Box,
  IconButton,
  Tooltip,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material'
import {
  Banknote,
  CircleMinus,
  CirclePlus,
  EllipsisVertical,
  LogOut,
  ShoppingBasket,
} from 'lucide-react'
import type { ReservationResponse, Stay } from '@camping/contracts'
import LucideIcon from './components/LucideIcon'
import AccommodationIdentity from './AccommodationIdentity'
import { buildAccommodationIdentity } from './services/accommodationIdentity'
import { todayInTimezone } from './checkIn/schema'
import { relativeDay } from './services/relativeDay'
import { formatMoneyColumns } from './services/money'

export type StayAction = 'detail' | 'payment' | 'close' | 'extras'
export type StaySelection = { id: string; action: StayAction }

type Props = {
  items: Stay[]
  timezone: string
  onSelect: (selection: StaySelection) => void
  typeNames?: Map<string, string>
  typeModes?: Map<string, string>
  unitNames?: Map<string, string>
  reservationsById?: Map<string, ReservationResponse>
}

export default function StayList({
  items,
  timezone,
  onSelect,
  typeNames,
  typeModes,
  unitNames,
  reservationsById,
}: Props) {
  const { t, i18n } = useTranslation()
  const today = todayInTimezone(timezone)
  const menuId = useId()
  const [menu, setMenu] = useState<{
    anchor: HTMLElement
    stayId: string
  } | null>(null)
  const menuStay = items.find((stay) => stay.id === menu?.stayId)
  const chooseAction = (action: 'extras' | 'payment') => {
    if (!menuStay) return
    setMenu(null)
    onSelect({ id: menuStay.id, action })
  }
  if (!items.length)
    return (
      <Stack {...uiProps.stackSmall} sx={uiStyles.panelPadding}>
        <Typography color="text.secondary">{t('home.noStays')}</Typography>
      </Stack>
    )
  return (
    <>
      <List disablePadding aria-label={t('home.staysList')}>
        {items.map((stay) => {
          const reservation = stay.reservationId
            ? reservationsById?.get(stay.reservationId)
            : undefined
          const identity = buildAccommodationIdentity({
            reservation,
            hasReservation: Boolean(stay.reservationId),
            location: stay.location,
            typeNames,
            typeModes,
            unitNames,
            labels: {
              accommodation: t('home.accommodation'),
              freeCamping: t('home.freeCamping'),
              unknownUnit: t('home.unknownUnit'),
            },
          })
          const balance = stay.account.balanceMinor
          const hasBalance = !stay.closure || balance !== 0
          const balanceLabel = t(
            balance < 0
              ? 'stay.balanceCredit'
              : balance > 0
                ? 'stay.balanceDue'
                : 'stay.balance',
          )
          const money = (amount: number) => {
            const { integer, fraction, suffix } = formatMoneyColumns(
              amount,
              stay.currency,
              i18n.language,
            )
            return (
              <span>
                <span>{integer}</span>
                <Box component="span" sx={uiStyles.stayListFraction}>
                  {fraction}
                </Box>
                {suffix}
              </span>
            )
          }
          return (
            <ListItem
              key={stay.id}
              disablePadding
              divider
              sx={uiStyles.stayListListItem}
            >
              <Tooltip title={hasBalance ? balanceLabel : ''} describeChild>
                <ListItemButton
                  onClick={() => onSelect({ id: stay.id, action: 'detail' })}
                  sx={uiStyles.stayListListItemButton}
                >
                  <ListItemText
                    primary={stay.responsibleName}
                    secondary={
                      <AccommodationIdentity
                        identity={identity}
                        compactMobile
                        meta={relativeDay(
                          stay.arrivalDate,
                          today,
                          i18n.language,
                        )}
                        people={stay.adults + stay.children + stay.infants}
                      />
                    }
                    slotProps={{
                      primary: {
                        sx: uiStyles.strongWrappedText,
                      },
                      secondary: {
                        component: 'div',
                        sx: uiStyles.wrappedText,
                      },
                    }}
                  />
                  <Stack sx={uiStyles.stayListAmounts(Boolean(stay.closure))}>
                    <Typography variant="body2" color="text.secondary">
                      {stay.extras.length > 0
                        ? t('stay.extrasCount', { count: stay.extras.length })
                        : t('stay.noExtrasLabel')}
                    </Typography>
                    {stay.closure && (
                      <Typography variant="body2">
                        {t('stay.total')}: {money(stay.closure.totalMinor)}
                      </Typography>
                    )}
                    {hasBalance && (
                      <Typography
                        variant="body2"
                        sx={uiStyles.stayListBalance(balance)}
                      >
                        <Box component="span" sx={uiStyles.visuallyHidden}>
                          {balanceLabel}:{' '}
                        </Box>
                        {balance !== 0 && (
                          <LucideIcon
                            icon={balance < 0 ? CircleMinus : CirclePlus}
                            fontSize="inherit"
                            aria-hidden="true"
                          />
                        )}
                        {money(Math.abs(balance))}
                      </Typography>
                    )}
                  </Stack>
                </ListItemButton>
              </Tooltip>
              <Stack sx={uiStyles.stayListActions}>
                {(!stay.closure || stay.account.balanceMinor > 0) && (
                  <Tooltip title={t('stay.moreActions')}>
                    <IconButton
                      id={`${menuId}-${stay.id}-button`}
                      aria-label={`${t('stay.moreActions')}: ${stay.responsibleName}`}
                      aria-haspopup="menu"
                      aria-controls={
                        menu?.stayId === stay.id ? menuId : undefined
                      }
                      aria-expanded={
                        menu?.stayId === stay.id ? true : undefined
                      }
                      onClick={(event) =>
                        setMenu({
                          anchor: event.currentTarget,
                          stayId: stay.id,
                        })
                      }
                      sx={uiStyles.stayListIconButton}
                    >
                      <LucideIcon icon={EllipsisVertical} />
                    </IconButton>
                  </Tooltip>
                )}
                {!stay.closure && (
                  <Tooltip title={t('stay.closeTitle')}>
                    <IconButton
                      aria-label={t('stay.closeTitle')}
                      onClick={() => onSelect({ id: stay.id, action: 'close' })}
                      sx={checkoutActionStyles}
                    >
                      <LucideIcon icon={LogOut} />
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>
            </ListItem>
          )
        })}
      </List>
      <Menu
        id={menuId}
        anchorEl={menu?.anchor ?? null}
        open={Boolean(menu && menuStay)}
        onClose={() => setMenu(null)}
        slotProps={{
          list: {
            'aria-labelledby': menuStay
              ? `${menuId}-${menuStay.id}-button`
              : undefined,
          },
        }}
      >
        {menuStay && !menuStay.closure && (
          <MenuItem onClick={() => chooseAction('extras')}>
            <ListItemIcon>
              <LucideIcon icon={ShoppingBasket} />
            </ListItemIcon>
            <ListItemText>{t('stay.addExtraAction')}</ListItemText>
          </MenuItem>
        )}
        {menuStay &&
          (!menuStay.closure || menuStay.account.balanceMinor > 0) && (
            <MenuItem onClick={() => chooseAction('payment')}>
              <ListItemIcon>
                <LucideIcon icon={Banknote} />
              </ListItemIcon>
              <ListItemText>{t('stay.recordPayment')}</ListItemText>
            </MenuItem>
          )}
      </Menu>
    </>
  )
}
