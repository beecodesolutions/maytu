import { uiProps, uiStyles } from './app/theme'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material'
import { Users } from 'lucide-react'
import type { CampingProfile } from '@camping/contracts'
import LucideIcon from './components/LucideIcon'
import DashboardWidget from './components/DashboardWidget'
import AccommodationFilter from './AccommodationFilter'
import { useAppDispatch, useAppSelector } from './app/hooks'
import {
  accommodationFilterChanged,
  availableAccommodationFilter,
  selectAccommodationFilter,
  type AccommodationFilterValue,
} from './app/accommodationFilterSlice'
import {
  useAccommodationTypesQuery,
  useAccommodationUnitsQuery,
  useOccupancyBedsQuery,
  useOccupancyActivityQuery,
} from './services/api'
import {
  summarizeOccupancy,
  type OccupancySummary,
} from './services/individualOccupancy'

type LiveProps = { profile: CampingProfile }
type LegacyProps = Pick<
  CampingProfile,
  'activeGroups' | 'activePeople' | 'activeVehicles'
>
type Props = LiveProps | LegacyProps

export default function OccupancyCard(props: Props) {
  if ('profile' in props) return <LiveOccupancyCard profile={props.profile} />
  return <LegacyOccupancyCard {...props} />
}

function LegacyOccupancyCard({
  activeGroups,
  activePeople,
  activeVehicles,
}: LegacyProps) {
  const { t } = useTranslation()
  return (
    <DashboardWidget
      titleId="occupancy-title"
      title={t('home.occupancy')}
      {...uiProps.fullHeightWidget}
    >
      <Stack {...uiProps.rowStandard}>
        <Box>
          <Typography component="p" variant="metric">
            {activeGroups}
          </Typography>
          <Typography>{t('home.groups', { count: activeGroups })}</Typography>
        </Box>
        <Box>
          <Typography>{activePeople}</Typography>
          <Typography>{t('home.people', { count: activePeople })}</Typography>
          <Typography>{activeVehicles}</Typography>
          <Typography>
            {t('home.vehicles', { count: activeVehicles })}
          </Typography>
        </Box>
      </Stack>
    </DashboardWidget>
  )
}

function LiveOccupancyCard({ profile }: LiveProps) {
  const { t } = useTranslation()
  const types = useAccommodationTypesQuery()
  const units = useAccommodationUnitsQuery()
  const sharedUnitIds = useMemo(() => {
    const sharedTypes = new Set(
      types.currentData
        ?.filter(
          (type) =>
            type.kind !== 'vehicle_storage' &&
            type.inventoryMode === 'shared' &&
            type.enabled,
        )
        .map((type) => type.id),
    )
    return (units.currentData ?? [])
      .filter((unit) => unit.enabled && sharedTypes.has(unit.typeId))
      .map((unit) => unit.id)
      .sort()
  }, [types.currentData, units.currentData])
  const beds = useOccupancyBedsQuery(sharedUnitIds, {
    skip: !types.currentData || !units.currentData || sharedUnitIds.length === 0,
  })
  const activity = useOccupancyActivityQuery(
    JSON.stringify([
      profile.activeGroups,
      profile.activePeople,
      profile.activeVehicles,
      profile.activeStoredVehicles,
      profile.pendingAmountMinor,
      profile.timezone,
    ]),
    { refetchOnMountOrArgChange: true },
  )
  const dispatch = useAppDispatch()
  const storageEnabled = Boolean(
    types.data?.some((type) => type.enabled && type.kind === 'vehicle_storage'),
  )
  const requestedFilter = useAppSelector(selectAccommodationFilter)
  const filter = availableAccommodationFilter(requestedFilter, storageEnabled)
  const retry = () => {
    void types.refetch()
    void units.refetch()
    if (!beds.isUninitialized) void beds.refetch()
    void activity.refetch()
  }

  const summary = useMemo(() => {
    if (
      !activity.currentData ||
      !types.currentData ||
      !units.currentData ||
      (sharedUnitIds.length > 0 && !beds.currentData)
    )
      return null
    return summarizeOccupancy(
      types.currentData,
      units.currentData,
      activity.currentData.reservations,
      activity.currentData.stays,
      sharedUnitIds.length > 0 ? beds.currentData : [],
    )
  }, [
    activity.currentData,
    types.currentData,
    units.currentData,
    sharedUnitIds,
    beds.currentData,
  ])
  const failed =
    activity.isError || types.isError || units.isError || beds.isError
  const loading =
    !failed &&
    (!summary ||
      activity.isFetching ||
      types.isFetching ||
      units.isFetching ||
      (sharedUnitIds.length > 0 && beds.isFetching))

  return (
    <DashboardWidget
      titleId="occupancy-title"
      title={
        <>
          <LucideIcon icon={Users} color="primary" aria-hidden="true" />
          {t('home.occupancy')}
        </>
      }
      action={
        <AccommodationFilter
          value={filter}
          storageEnabled={storageEnabled}
          onChange={(value) => dispatch(accommodationFilterChanged(value))}
        />
      }
      {...uiProps.fullHeightWidget}
    >
      {loading ? (
        <Stack {...uiProps.rowSmall} sx={uiStyles.alignCenter}>
          <CircularProgress
            {...uiProps.inlineProgress}
            aria-label={t('common.loading')}
          />
          <Typography color="text.secondary">
            {t('home.occupancyLoading')}
          </Typography>
        </Stack>
      ) : failed ? (
        <Alert
          severity="error"
          action={<Button onClick={retry}>{t('common.retry')}</Button>}
        >
          {t('home.occupancyLoadError')}
        </Alert>
      ) : summary ? (
        <OccupancyMetricsView summary={summary} filter={filter} />
      ) : null}
    </DashboardWidget>
  )
}

export function OccupancyMetricsView({
  summary,
  filter,
}: {
  summary: OccupancySummary
  filter: AccommodationFilterValue
}) {
  const { t } = useTranslation()
  const selectedMetrics = summary[filter]
  const metrics =
    filter === 'camping' || filter === 'vehicle_storage'
      ? []
      : [
          {
            ...summary.individualUnits,
            label: t('home.privateUnits'),
            shortLabel: t('home.privateUnitsShort'),
          },
          {
            ...summary.sharedBeds,
            label: t('home.sharedBeds'),
            shortLabel: t('home.sharedBedsShort'),
          },
        ].filter((metric) => metric.total > 0)
  return filter === 'vehicle_storage' ? (
    <Metric
      value={selectedMetrics.vehicles}
      label={t('home.vehicles', { count: selectedMetrics.vehicles })}
      primary
    />
  ) : (
    <Box sx={uiStyles.liveOccupancyCardBox(metrics.length === 2)}>
      <Box sx={uiStyles.shrinkable}>
        <Box sx={uiStyles.occupancyMetricGrid(metrics.length + 1)}>
          <Metric
            value={selectedMetrics.groups}
            label={t('home.groups', { count: selectedMetrics.groups })}
            primary
          />
          {metrics.map((metric) => (
            <UnitMetric
              key={metric.label}
              occupied={metric.occupied}
              total={metric.total}
              label={metric.label}
              shortLabel={metric.shortLabel}
            />
          ))}
        </Box>
      </Box>
      <Box sx={uiStyles.liveOccupancyCardBox5}>
        <Typography className="occupancy-count">
          {selectedMetrics.people}
        </Typography>
        <Typography color="text.secondary">
          {t('home.people', { count: selectedMetrics.people })}
        </Typography>
        <Typography className="occupancy-count">
          {selectedMetrics.vehicles}
        </Typography>
        <Typography color="text.secondary">
          {t('home.vehicles', { count: selectedMetrics.vehicles })}
        </Typography>
      </Box>
    </Box>
  )
}

function UnitMetric({
  occupied,
  total,
  label,
  shortLabel,
}: {
  occupied: number
  total: number
  label: string
  shortLabel: string
}) {
  return (
    <Box sx={uiStyles.shrinkable}>
      <Typography
        component="p"
        variant="metric"
        sx={uiStyles.unitMetricTypography}
      >
        {occupied}
        <Box component="span" sx={uiStyles.unitMetricDenominator}>
          /{'\u2009'}{total}
        </Box>
      </Typography>
      <Stack {...uiProps.rowSmall} sx={uiStyles.wrapRow}>
        <Typography color="text.secondary">
          <Box component="span" sx={uiStyles.mobileOnlyInline}>
            {shortLabel}
          </Box>
          <Box component="span" sx={uiStyles.desktopInline}>
            {label}
          </Box>
        </Typography>
      </Stack>
    </Box>
  )
}

function Metric({
  value,
  label,
  primary = false,
}: {
  value: number
  label: string
  primary?: boolean
}) {
  return (
    <Box sx={uiStyles.shrinkable}>
      <Typography
        component="p"
        variant={primary ? 'metric' : 'metricSecondary'}
        sx={uiStyles.metricTypography(primary)}
      >
        {value}
      </Typography>
      <Typography color="text.secondary" sx={uiStyles.wrappedText}>
        {label}
      </Typography>
    </Box>
  )
}
