import { navigateWorkspace, workspaceHref } from './app/workspaceLocation'
import { uiProps, uiStyles, checkoutActionStyles } from './app/theme'
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import {
  Alert,
  Box,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import { ClockAlert, LogIn, LogOut } from 'lucide-react'
import type {
  AccommodationType,
  CampingProfile,
  ReservationResponse,
  Stay,
} from '@camping/contracts'
import { todayInTimezone } from '@camping/contracts'
import {
  useAccommodationTypesQuery,
  useAccommodationUnitsQuery,
  useLazyReservationsQuery,
  useLazyStaysQuery,
} from './services/api'
import {
  groupStayDepartures,
  retainDepartingStay,
} from './services/stayDepartures'
import { addDays, typeNameById } from './services/calendar'
import AccommodationIdentity from './AccommodationIdentity'
import {
  buildAccommodationIdentity,
  indexReservationsById,
} from './services/accommodationIdentity'
import StayList, { type StaySelection } from './StayList'
import ReservationCheckInDialog from './ReservationCheckInDialog'
import {
  useWorkspaceDialog,
  openWorkspaceDialog,
  closeWorkspaceDialog,
} from './app/workspaceDialog'
import LucideIcon from './components/LucideIcon'
import DashboardWidget from './components/DashboardWidget'
import { CampingTrailIllustration } from './assets/CampingIllustration'
import AccommodationFilter from './AccommodationFilter'
import { useAppDispatch, useAppSelector } from './app/hooks'
import {
  accommodationFilterChanged,
  availableAccommodationFilter,
  selectAccommodationFilter,
} from './app/accommodationFilterSlice'

type DashboardProps = {
  profile: CampingProfile
  onSelect: (selection: StaySelection) => void
  refreshKey?: number
  highlightId?: string
  departingStay?: Stay
  closedIds: ReadonlySet<string>
  confirmedArrivals: ReadonlySet<string>
  onCheckInSuccess: (reservation: ReservationResponse) => void
}
type DashboardState = {
  arrivals: ReservationResponse[]
  stays: Stay[]
  checkedInReservations: ReservationResponse[]
}
type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; data: DashboardState }
  | { status: 'error' }
type Page<T> = { items: T[]; total: number; pageSize: number }

function guestCount(reservation: ReservationResponse) {
  return reservation.adults + reservation.children + reservation.infants
}

async function allPages<T>(
  readPage: (page: number) => Promise<Page<T>>,
): Promise<T[]> {
  const first = await readPage(1)
  const pages = Math.ceil(first.total / first.pageSize)
  const items = [...first.items]
  for (let page = 2; page <= pages; page += 1) {
    const next = await readPage(page)
    items.push(...next.items)
  }
  return items
}

function useTodayData(
  profile: CampingProfile,
  refreshKey: number,
): LoadState & { retry: () => void } {
  const [readReservations] = useLazyReservationsQuery()
  const [readStays] = useLazyStaysQuery()
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((value) => value + 1)
  }, [])

  useEffect(() => {
    let active = true
    const today = todayInTimezone(profile.timezone)
    const tomorrow = addDays(today, 1)
    void Promise.all([
      allPages((page) =>
        readReservations({
          status: 'confirmed',
          checkInDate: today,
          checkOutDate: tomorrow,
          page,
          pageSize: 100,
        }).unwrap(),
      ),
      allPages((page) =>
        readReservations({
          status: 'checked_in',
          page,
          pageSize: 100,
        }).unwrap(),
      ),
      allPages((page) =>
        readStays({ status: 'active', page, pageSize: 100 }).unwrap(),
      ),
    ])
      .then(([confirmed, checkedInReservations, stays]) => {
        if (!active) return
        setState({
          status: 'ready',
          data: {
            arrivals: confirmed
              .filter((reservation) => reservation.checkInDate === today)
              .sort((left, right) =>
                left.responsibleName.localeCompare(right.responsibleName),
              ),
            stays,
            checkedInReservations,
          },
        })
      })
      .catch(() => {
        if (active) setState({ status: 'error' })
      })
    return () => {
      active = false
    }
  }, [
    attempt,
    refreshKey,
    profile.activeGroups,
    profile.activePeople,
    profile.pendingAmountMinor,
    profile.timezone,
    readReservations,
    readStays,
  ])

  return { ...state, retry }
}

const movementStates = {
  overdue: { icon: ClockAlert, empty: 'home.noOverdueDepartures' },
  arrivals: { icon: LogIn, empty: 'home.noArrivals' },
  departures: { icon: LogOut, empty: 'home.noDepartures' },
} as const

function TodayMovementCard({
  kind,
  title,
  count,
  children,
}: {
  kind: keyof typeof movementStates
  title: string
  count: number
  children: ReactNode
}) {
  const { t } = useTranslation()
  const state = movementStates[kind]
  return (
    <Paper variant="outlined" sx={uiStyles.dashboardTodayPaper(kind === 'overdue' && count > 0)}>
      <Typography component="h3" variant="h6" sx={uiStyles.sectionCardTitle}>
        <LucideIcon
          icon={state.icon}
          sx={
            kind === 'overdue' && count > 0
              ? uiStyles.dashboardTodayOverdueIcon
              : undefined
          }
        />
        {title}
        <Typography
          component="span"
          variant="subtitle2"
          sx={uiStyles.dashboardTodayCount}
        >
          {count}
        </Typography>
      </Typography>
      {count > 0 ? (
        <List disablePadding>{children}</List>
      ) : (
        <Stack sx={uiStyles.todayEmptySchedule}>
          <CampingTrailIllustration />
          <Typography variant="body2">{t(state.empty)}</Typography>
        </Stack>
      )}
    </Paper>
  )
}

function ReservationRow({
  reservation,
  typeNames,
  typeModes,
  unitNames,
  onCheckIn,
}: {
  reservation: ReservationResponse
  typeNames: Map<string, string>
  typeModes: Map<string, string>
  unitNames: Map<string, string>
  onCheckIn: () => void
}) {
  const { t } = useTranslation()
  const identity = buildAccommodationIdentity({
    reservation,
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
  return (
    <ListItem disableGutters divider sx={uiStyles.operationalListRow}>
      <Box sx={uiStyles.flexContent}>
        <Typography sx={uiStyles.strongWrappedText}>
          {reservation.kind === 'vehicle_storage'
            ? [reservation.licensePlate, reservation.vehicleDescription]
                .filter(Boolean)
                .join(' · ')
            : reservation.responsibleName}
        </Typography>
        <AccommodationIdentity
          identity={identity}
          compactMobile
          people={
            reservation.kind === 'vehicle_storage'
              ? undefined
              : guestCount(reservation)
          }
        />
      </Box>
      <Stack {...uiProps.rowSmall} sx={uiStyles.trailingActions}>
        <Tooltip
          title={t(
            reservation.kind === 'vehicle_storage'
              ? 'vehicleStorage.registerDelivery'
              : 'home.checkInAction',
          )}
        >
          <IconButton
            aria-label={t(
              reservation.kind === 'vehicle_storage'
                ? 'vehicleStorage.registerDelivery'
                : 'home.checkInAction',
            )}
            onClick={onCheckIn}
            sx={uiStyles.reservationRowIconButton}
          >
            <LucideIcon icon={LogIn} />
          </IconButton>
        </Tooltip>
      </Stack>
    </ListItem>
  )
}

function DepartureRow({
  stay,
  reservation,
  typeNames,
  typeModes,
  unitNames,
  onViewDetail,
  onCheckOut,
}: {
  stay: Stay
  reservation?: ReservationResponse
  typeNames: Map<string, string>
  typeModes: Map<string, string>
  unitNames: Map<string, string>
  onViewDetail: () => void
  onCheckOut: () => void
}) {
  const { t } = useTranslation()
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
  return (
    <ListItem disableGutters divider sx={uiStyles.operationalListRow}>
      <ListItemButton
        onClick={onViewDetail}
        sx={uiStyles.stayListListItemButton}
      >
        <Box sx={uiStyles.flexContent}>
          <Typography sx={uiStyles.strongWrappedText}>
            {stay.kind === 'vehicle_storage'
              ? [stay.licensePlate, stay.vehicleDescription]
                  .filter(Boolean)
                  .join(' · ')
              : stay.responsibleName}
          </Typography>
          <AccommodationIdentity
            identity={identity}
            compactMobile
            people={
              stay.kind === 'vehicle_storage'
                ? undefined
                : stay.adults + stay.children + stay.infants
            }
          />
        </Box>
      </ListItemButton>
      <Stack {...uiProps.rowSmall} sx={uiStyles.trailingActions}>
        <Tooltip
          title={t(
            stay.kind === 'vehicle_storage'
              ? 'vehicleStorage.registerPickup'
              : 'home.checkOutAction',
          )}
        >
          <IconButton
            aria-label={t(
              stay.kind === 'vehicle_storage'
                ? 'vehicleStorage.registerPickup'
                : 'home.checkOutAction',
            )}
            onClick={onCheckOut}
            sx={checkoutActionStyles}
          >
            <LucideIcon icon={LogOut} />
          </IconButton>
        </Tooltip>
      </Stack>
    </ListItem>
  )
}

function DepartureSection({
  title,
  stays,
  reservationsById,
  typeNames,
  typeModes,
  unitNames,
  onSelect,
  overdue,
}: {
  title: string
  stays: Stay[]
  reservationsById: Map<string, ReservationResponse>
  typeNames: Map<string, string>
  typeModes: Map<string, string>
  unitNames: Map<string, string>
  onSelect: (selection: StaySelection) => void
  overdue?: boolean
}) {
  return (
    <TodayMovementCard
      kind={overdue ? 'overdue' : 'departures'}
      title={title}
      count={stays.length}
    >
      {stays.map((stay) => (
        <DepartureRow
          key={stay.id}
          stay={stay}
          typeNames={typeNames}
          typeModes={typeModes}
          unitNames={unitNames}
          reservation={
            stay.reservationId
              ? reservationsById.get(stay.reservationId)
              : undefined
          }
          onViewDetail={() => onSelect({ id: stay.id, action: 'detail' })}
          onCheckOut={() => onSelect({ id: stay.id, action: 'close' })}
        />
      ))}
    </TodayMovementCard>
  )
}

export default function DashboardToday({
  profile,
  onSelect,
  refreshKey = 0,
  highlightId,
  departingStay,
  closedIds,
  confirmedArrivals,
  onCheckInSuccess,
}: DashboardProps) {
  const { t } = useTranslation()
  const query = useTodayData(profile, refreshKey)
  const dispatch = useAppDispatch()
  const requestedFilter = useAppSelector(selectAccommodationFilter)
  const dialog = useWorkspaceDialog()
  const dashboard = query.status === 'ready' ? query.data : null
  const arrivals =
    dashboard?.arrivals.filter(
      (reservation) => !confirmedArrivals.has(reservation.id),
    ) ?? []
  const departingId = departingStay?.id
  const openStays = retainDepartingStay(
    dashboard?.stays ?? [],
    departingStay,
  ).filter((stay) => stay.id === departingId || !closedIds.has(stay.id))
  const checkInReservation =
    dialog?.kind === 'reservation-check-in'
      ? arrivals.find((reservation) => reservation.id === dialog.id)
      : null
  const types = useAccommodationTypesQuery()
  const storageEnabled = Boolean(
    types.data?.some((type) => type.enabled && type.kind === 'vehicle_storage'),
  )
  const activeFilter = availableAccommodationFilter(
    requestedFilter,
    storageEnabled,
  )
  const units = useAccommodationUnitsQuery()
  const typeNames = useMemo(
    () => typeNameById((types.data ?? []) as AccommodationType[]),
    [types.data],
  )
  const typeModes = useMemo(
    () =>
      new Map((types.data ?? []).map((type) => [type.id, type.inventoryMode])),
    [types.data],
  )
  const unitNames = useMemo(
    () => new Map((units.data ?? []).map((unit) => [unit.id, unit.name])),
    [units.data],
  )
  const reservationsById = useMemo(
    () => indexReservationsById(dashboard?.checkedInReservations ?? []),
    [dashboard?.checkedInReservations],
  )
  const activeStays = openStays.filter((stay) => {
    if (activeFilter === 'total') return true
    const reservation = stay.reservationId
      ? reservationsById.get(stay.reservationId)
      : undefined
    const identity = buildAccommodationIdentity({
      reservation,
      stayKind: stay.kind,
      hasReservation: Boolean(stay.reservationId),
      location: stay.location,
      typeModes,
      labels: {
        accommodation: t('home.accommodation'),
        freeCamping: t('home.freeCamping'),
        unknownUnit: t('home.unknownUnit'),
        vehicleStorage: t('vehicleStorage.title'),
      },
    })
    return identity.kind === activeFilter
  })
  const today = todayInTimezone(profile.timezone)
  const departures = groupStayDepartures(
    openStays.filter((stay) => !closedIds.has(stay.id)),
    today,
  )

  if (query.status === 'loading')
    return (
      <Typography color="text.secondary" role="status">
        {t('home.loading')}
      </Typography>
    )
  if (query.status === 'error')
    return (
      <Alert
        severity="error"
        action={<Button onClick={query.retry}>{t('common.retry')}</Button>}
      >
        {t('home.todayLoadError')}
      </Alert>
    )
  if (!dashboard) return null

  return (
    <Stack {...uiProps.stackSection}>
      <Box sx={uiStyles.dashboardTodayGrid}>
        <DepartureSection
          title={t('home.overdueDepartures')}
          stays={departures.overdue}
          reservationsById={reservationsById}
          typeNames={typeNames}
          typeModes={typeModes}
          unitNames={unitNames}
          onSelect={onSelect}
          overdue
        />
        <TodayMovementCard
          kind="arrivals"
          title={t('home.expectedArrivals')}
          count={arrivals.length}
        >
          {arrivals.map((reservation) => (
            <ReservationRow
              key={reservation.id}
              reservation={reservation}
              typeNames={typeNames}
              typeModes={typeModes}
              unitNames={unitNames}
              onCheckIn={() =>
                openWorkspaceDialog({
                  kind: 'reservation-check-in',
                  id: reservation.id,
                })
              }
            />
          ))}
        </TodayMovementCard>
        <DepartureSection
          title={t('home.expectedDepartures')}
          stays={departures.today}
          reservationsById={reservationsById}
          typeNames={typeNames}
          typeModes={typeModes}
          unitNames={unitNames}
          onSelect={onSelect}
        />
      </Box>
      {checkInReservation && (
        <ReservationCheckInDialog
          reservation={checkInReservation}
          timezone={profile.timezone}
          onClose={() => closeWorkspaceDialog()}
          onSuccess={(reservation) => {
            closeWorkspaceDialog()
            onCheckInSuccess(reservation)
          }}
        />
      )}
      <DashboardWidget
        flat
        titleId="active-stays-title"
        title={t(
          activeFilter === 'vehicle_storage'
            ? 'vehicleStorage.activeTitle'
            : activeFilter === 'total' &&
                activeStays.some((stay) => stay.kind === 'vehicle_storage')
              ? 'navigation.inProgress'
              : 'home.activeStays',
        )}
        subtitle={
          activeFilter === 'vehicle_storage'
            ? t('vehicleStorage.vehicles', { count: activeStays.length })
            : t('home.activeStaysCount', {
                count: activeStays.filter(
                  (stay) => stay.kind !== 'vehicle_storage',
                ).length,
              })
        }
        action={
          <AccommodationFilter
            value={activeFilter}
            storageEnabled={storageEnabled}
            onChange={(value) => dispatch(accommodationFilterChanged(value))}
          />
        }
      >
        <StayList
          items={activeStays}
          storageOnly={activeFilter === 'vehicle_storage'}
          highlightId={highlightId}
          departingId={departingId}
          timezone={profile.timezone}
          onSelect={onSelect}
          typeNames={typeNames}
          typeModes={typeModes}
          unitNames={unitNames}
          reservationsById={reservationsById}
        />
        <Box>
          <Button href={workspaceHref('stays')} onClick={navigateWorkspace}>
            {t('navigation.allStays')}
          </Button>
        </Box>
      </DashboardWidget>
    </Stack>
  )
}
