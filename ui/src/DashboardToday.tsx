import SectionCard from './components/SectionCard'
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
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import { ChevronDown, LogIn, LogOut } from 'lucide-react'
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
import { formatCalendarDate } from './services/dateFormatting'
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
  summary: ReactNode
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

function TodaySectionHeading({
  title,
  count,
  overdue = false,
}: {
  title: string
  count: number
  overdue?: boolean
}) {
  return (
    <Box component="summary" sx={uiStyles.dashboardTodaySummary}>
      <Typography variant="h3" sx={uiStyles.dashboardTodayHeading(overdue)}>
        {title}
        <Typography
          component="span"
          variant="subtitle2"
          sx={uiStyles.dashboardTodayCount}
        >
          {count}
        </Typography>
        <ChevronDown aria-hidden="true" />
      </Typography>
    </Box>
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
    },
  })
  return (
    <ListItem disableGutters divider sx={uiStyles.operationalListRow}>
      <Box sx={uiStyles.flexContent}>
        <Typography sx={uiStyles.strongWrappedText}>
          {reservation.responsibleName}
        </Typography>
        <AccommodationIdentity
          identity={identity}
          compactMobile
          people={guestCount(reservation)}
        />
      </Box>
      <Stack {...uiProps.rowSmall} sx={uiStyles.trailingActions}>
        <Tooltip title={t('home.checkInAction')}>
          <IconButton
            aria-label={t('home.checkInAction')}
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
  return (
    <ListItem disableGutters divider sx={uiStyles.operationalListRow}>
      <ListItemButton
        onClick={onViewDetail}
        sx={uiStyles.stayListListItemButton}
      >
        <Box sx={uiStyles.flexContent}>
          <Typography sx={uiStyles.strongWrappedText}>
            {stay.responsibleName}
          </Typography>
          <AccommodationIdentity
            identity={identity}
            compactMobile
            people={stay.adults + stay.children + stay.infants}
          />
        </Box>
      </ListItemButton>
      <Stack {...uiProps.rowSmall} sx={uiStyles.trailingActions}>
        <Tooltip title={t('home.checkOutAction')}>
          <IconButton
            aria-label={t('home.checkOutAction')}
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
    <Box component="details" open>
      <TodaySectionHeading
        title={title}
        count={stays.length}
        overdue={overdue}
      />
      <List disablePadding>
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
      </List>
    </Box>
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
  summary,
}: DashboardProps) {
  const { t, i18n } = useTranslation()
  const query = useTodayData(profile, refreshKey)
  const dispatch = useAppDispatch()
  const activeFilter = useAppSelector(selectAccommodationFilter)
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
      hasReservation: Boolean(stay.reservationId),
      location: stay.location,
      typeModes,
      labels: {
        accommodation: t('home.accommodation'),
        freeCamping: t('home.freeCamping'),
        unknownUnit: t('home.unknownUnit'),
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
      <Stack {...uiProps.stackSection}>
        <Typography color="text.secondary" role="status">
          {t('home.loading')}
        </Typography>
        {summary}
      </Stack>
    )
  if (query.status === 'error')
    return (
      <Stack {...uiProps.stackSection}>
        <Alert
          severity="error"
          action={<Button onClick={query.retry}>{t('common.retry')}</Button>}
        >
          {t('home.todayLoadError')}
        </Alert>
        {summary}
      </Stack>
    )
  if (!dashboard) return null

  const noScheduledMovements =
    arrivals.length === 0 && departures.today.length === 0
  const showEmptyIllustration =
    noScheduledMovements && departures.overdue.length === 0
  const emptySchedule = noScheduledMovements
    ? 'home.noScheduledMovements'
    : arrivals.length === 0
      ? 'home.noArrivals'
      : departures.today.length === 0
        ? 'home.noDepartures'
        : null

  return (
    <Stack {...uiProps.stackSection}>
      <SectionCard
        title={t('home.todayTitle')}
        subtitle={`${formatCalendarDate(today, i18n.language, { today })} · ${profile.timezone}`}
      >
        <Stack {...uiProps.stackSmall} divider={<Divider />}>
          {departures.overdue.length > 0 && (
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
          )}
          {arrivals.length > 0 && (
            <Box component="details" open>
              <TodaySectionHeading
                title={t('home.expectedArrivals')}
                count={arrivals.length}
              />
              <List disablePadding>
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
              </List>
            </Box>
          )}
          {departures.today.length > 0 && (
            <DepartureSection
              title={t('home.expectedDepartures')}
              stays={departures.today}
              reservationsById={reservationsById}
              typeNames={typeNames}
              typeModes={typeModes}
              unitNames={unitNames}
              onSelect={onSelect}
            />
          )}
          {showEmptyIllustration ? (
            <Stack sx={uiStyles.todayEmptySchedule}>
              <CampingTrailIllustration />
              <Typography variant="body2" color="text.secondary">
                {t('home.noScheduledMovements')}
              </Typography>
            </Stack>
          ) : (
            emptySchedule && (
              <Typography variant="body2" color="text.secondary">
                {t(emptySchedule)}
              </Typography>
            )
          )}
        </Stack>
      </SectionCard>
      {summary}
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
        titleId="active-stays-title"
        title={t('home.activeStays')}
        subtitle={t('home.activeStaysCount', { count: activeStays.length })}
        action={
          <AccommodationFilter
            value={activeFilter}
            onChange={(value) => dispatch(accommodationFilterChanged(value))}
          />
        }
      >
        <StayList
          items={activeStays}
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
