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
import { vehicleLabel } from './services/vehicleStorage'
import AccommodationIdentity from './AccommodationIdentity'
import { buildAccommodationIdentity } from './services/accommodationIdentity'
import { todayInTimezone } from './checkIn/schema'
import { relativeDay } from './services/relativeDay'
import { formatMoney } from './services/money'

export type StayAction = 'detail' | 'payment' | 'close' | 'extras' | 'history'
export type StaySelection = { id: string; action: StayAction }

type Props = {
  items: Stay[]
  storageOnly?: boolean
  highlightId?: string
  departingId?: string
  timezone: string
  onSelect: (selection: StaySelection) => void
  typeNames?: Map<string, string>
  typeModes?: Map<string, string>
  unitNames?: Map<string, string>
  reservationsById?: Map<string, ReservationResponse>
}

export default function StayList({
  items,
  storageOnly = false,
  highlightId,
  departingId,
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
        <Typography color="text.secondary">
          {t(storageOnly ? 'vehicleStorage.none' : 'home.noStays')}
        </Typography>
      </Stack>
    )
  return (
    <>
      <List
        disablePadding
        aria-label={t(storageOnly ? 'vehicleStorage.list' : 'home.staysList')}
      >
        {items.map((stay) => {
          const reservation = stay.reservationId
            ? reservationsById?.get(stay.reservationId)
            : undefined
          const identity = buildAccommodationIdentity({
            reservation,
            stayKind: stay.kind,
            hasReservation: Boolean(stay.reservationId),
            location: stay.location,
            typeNames,
            typeModes,
            unitNames,
            labels: {
              accommodation: t('home.accommodation'),
              freeCamping: t('home.freeCamping'),
              unknownUnit: t('home.unknownUnit'),
              vehicleStorage: t('vehicleStorage.title'),
            },
          })
          const storage = stay.kind === 'vehicle_storage'
          const name = storage ? vehicleLabel(stay) : stay.responsibleName
          const departureAction = t(
            storage ? 'vehicleStorage.registerPickup' : 'stay.closeTitle',
          )
          const pickupDate =
            stay.closure?.departureDate ?? stay.estimatedDeparture
          const balance = stay.account.balanceMinor
          const hasBalance = balance !== 0
          const balanceLabel = t(
            balance < 0 ? 'stay.balanceCredit' : 'stay.balanceDue',
          )
          return (
            <ListItem
              key={stay.id}
              disablePadding
              divider
              inert={stay.id === departingId}
              sx={uiStyles.stayListListItem(
                stay.id === highlightId,
                stay.id === departingId,
              )}
            >
              <Tooltip title={hasBalance ? balanceLabel : ''} describeChild>
                <ListItemButton
                  onClick={() => onSelect({ id: stay.id, action: 'detail' })}
                  sx={uiStyles.stayListListItemButton}
                >
                  <ListItemText
                    primary={name}
                    secondary={
                      <AccommodationIdentity
                        identity={identity}
                        compactMobile
                        meta={
                          storage && pickupDate
                            ? `${t(stay.closure ? 'vehicleStorage.status.checked_out' : pickupDate < today ? 'vehicleStorage.overduePickup' : 'vehicleStorage.expectedPickup')} · ${relativeDay(pickupDate, today, i18n.language)}`
                            : relativeDay(
                                stay.arrivalDate,
                                today,
                                i18n.language,
                              )
                        }
                        people={
                          stay.kind === 'vehicle_storage'
                            ? undefined
                            : stay.adults + stay.children + stay.infants
                        }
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
                        {t('stay.total')}:{' '}
                        {formatMoney(
                          stay.closure.totalMinor,
                          stay.currency,
                          i18n.language,
                          { currencyDisplay: 'code' },
                        )}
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
                        <LucideIcon
                          icon={balance < 0 ? CircleMinus : CirclePlus}
                          fontSize="inherit"
                          aria-hidden="true"
                        />
                        <span>
                          {stay.currency}{' '}
                          {formatMoney(
                            Math.abs(balance),
                            stay.currency,
                            i18n.language,
                            { hideCurrency: true },
                          )}
                        </span>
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
                      aria-label={`${t('stay.moreActions')}: ${name}`}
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
                  <Tooltip title={departureAction}>
                    <IconButton
                      aria-label={departureAction}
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
