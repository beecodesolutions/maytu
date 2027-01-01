import { dateRangeCalendar } from './calendar'
import { typography } from './typography'
import { alpha, type Theme } from '@mui/material/styles'
import type { SxProps } from '@mui/material'
import type { CSSProperties } from 'react'
import { workspaceSpacing } from '../workspaceSpacing'
import type { AvailabilityTone } from '../../services/calendar'

type CalendarEventSpan = {
  column: number
  endColumn: number
  continuesBefore: boolean
  continuesAfter: boolean
}

const calendarEventMarkers = {
  reservation: { color: 'info', width: 11, height: 4, borderRadius: '2px' },
  stay: { color: 'success', width: 6, height: 6, borderRadius: '50%' },
  block: { color: 'error', width: 6, height: 6, borderRadius: '1px' },
} as const

export const formGridStyles = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
  gap: 2,
  alignItems: 'start',
  '& > .MuiTextField-root': { width: '100%', minWidth: 0 },
}

function availabilityMarker(tone: Exclude<AvailabilityTone, 'unlimited'>) {
  const backgroundImage = {
    free: 'none',
    partial: 'linear-gradient(to right, currentColor 50%, transparent 50%)',
    none: 'linear-gradient(currentColor, currentColor)',
  }
  return {
    content: '""',
    display: 'inline-block',
    boxSizing: 'border-box' as const,
    width: 10,
    height: 10,
    border: '1px solid currentColor',
    borderRadius: '50%',
    backgroundImage: backgroundImage[tone],
  }
}

export function availabilityTone(tone: AvailabilityTone, theme: Theme) {
  const { palette } = theme
  const dark = palette.mode === 'dark'
  if (tone === 'unlimited')
    return {
      backgroundColor: palette.background.paper,
      hoverBackgroundColor: palette.action.hover,
      color: palette.text.secondary,
    }

  const status = {
    free: palette.success,
    partial: palette.warning,
    none: palette.error,
  }[tone]
  return {
    backgroundColor: alpha(status.main, dark ? 0.16 : 0.1),
    hoverBackgroundColor: alpha(status.main, dark ? 0.2 : 0.14),
    color: status.main,
  }
}

export const checkoutActionStyles = (theme: Theme) => {
  const palette = theme.palette.warning
  const dark = theme.palette.mode === 'dark'
  const background = dark ? palette.light : theme.palette.secondary.main
  return {
    width: 44,
    height: 44,
    bgcolor: background,
    color: theme.palette.getContrastText(background),
    '&:hover': {
      bgcolor: dark ? palette.main : theme.palette.secondary.dark,
      color: theme.palette.getContrastText(
        dark ? palette.main : theme.palette.secondary.dark,
      ),
    },
  }
}

const formColumn = {
  display: 'flex',
  flexDirection: 'column',
  minHeight: 0,
} satisfies SxProps<Theme>

export const stayConfirmationDuration = 200

const sectionCardLayout = {
  p: { xs: 2, sm: 3 },
  borderRadius: 2,
  minWidth: 0,
} satisfies SxProps<Theme>

const dashboardCardGap = 2
const reservationGuestCountGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 8rem), 8rem))',
  gap: 1.5,
} satisfies SxProps<Theme>

export const uiStyles = {
  checkoutBalance: (theme: Theme) => ({
    backgroundColor: theme.palette.action.hover,
    padding: theme.spacing(2),
    borderRadius: 2,
  }),
  sectionCard: (height?: CSSProperties['height']): SxProps<Theme> => ({
    ...sectionCardLayout,
    ...(height === undefined ? {} : { height }),
  }),
  sectionCardTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    overflowWrap: 'anywhere',
    '& svg': { flexShrink: 0 },
  } satisfies SxProps<Theme>,
  sectionForm: {
    borderTop: '1px solid',
    borderColor: 'divider',
    pt: 2,
    minWidth: 0,
  } satisfies SxProps<Theme>,
  sectionTopGap: { mt: 3 } satisfies SxProps<Theme>,
  sectionCardHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    flexWrap: 'wrap',
  } satisfies SxProps<Theme>,
  tabbedSection: { minWidth: 0 } satisfies SxProps<Theme>,
  fileCard: {
    p: { xs: 2, sm: 3 },
    borderRadius: 2,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    minWidth: 0,
  } satisfies SxProps<Theme>,
  fileSection: {
    minWidth: 0,
    '&:not(:first-child)': {
      borderTop: '1px solid',
      borderColor: 'divider',
      pt: 3,
    },
  } satisfies SxProps<Theme>,
  sectionTabs:
    (fitOnMobile = false): SxProps<Theme> =>
    (theme) => ({
      minWidth: 0,
      minHeight: 56,
      position: 'relative',
      zIndex: 1,
      mb: '-1px',
      '& .MuiTabs-list': { gap: 1, alignItems: 'stretch' },
      '& .MuiTabs-indicator': { display: 'none' },
      '& .MuiTab-root': {
        minHeight: 56,
        ...typography.sectionTab,
        width: 184,
        minWidth: 184,
        flex: '0 0 184px',
        px: 2,
        py: 1.5,
        bgcolor: 'action.hover',
        color: 'text.secondary',
        border: '1px solid',
        borderColor: 'transparent',
        borderTopLeftRadius: 1,
        borderTopRightRadius: 1,
        transition: 'background-color 160ms ease, color 160ms ease',
        '&:hover': { bgcolor: 'action.selected', color: 'text.primary' },
        '&.Mui-selected': {
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderColor: 'divider',
          borderBottomColor: 'background.paper',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            bgcolor: 'primary.main',
          },
        },
        '&.Mui-focusVisible': {
          outline: '2px solid',
          outlineColor: 'primary.main',
          outlineOffset: -5,
        },
        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
      },
      ...(fitOnMobile && {
        [theme.breakpoints.down('sm')]: {
          '& .MuiTabs-list': { gap: 0.5 },
          '& .MuiTab-root': {
            width: 'auto',
            minWidth: 0,
            flex: '1 1 auto',
            paddingInline: theme.spacing(0.5),
          },
        },
      }),
    }),
  availabilityWorkspace: {
    display: 'grid',
    gridTemplateColumns: {
      xs: 'minmax(0, 1fr)',
      md: 'minmax(0, 1.3fr) minmax(0, 1fr)',
      lg: 'minmax(0, 0.8fr) minmax(0, 1.2fr)',
    },
    gap: 3,
    alignItems: 'start',
    '& > *': { minWidth: 0 },
  } satisfies SxProps<Theme>,
  dateRangeCalendar,
  reservationTwoMonthCalendar: (theme: Theme) => dateRangeCalendar(theme, 2),
  availabilityToolbar: {
    display: 'grid',
    gridTemplateColumns: {
      xs: 'minmax(0, 1fr) auto',
      sm: 'minmax(0, 1.3fr) minmax(0, 1fr) auto',
    },
    gridTemplateAreas: {
      xs: '"type today" "unit unit"',
      sm: '"type unit today"',
    },
    gridTemplateRows: { xs: '44px 44px', sm: '44px' },
    alignItems: 'center',
    gap: 1,
  } satisfies SxProps<Theme>,
  availabilityTypeFilters: {
    gridArea: 'type',
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr)',
    alignItems: 'center',
    gap: 1,
    minWidth: 0,
    maxWidth: '22rem',
  } satisfies SxProps<Theme>,
  availabilityUnitFilter: {
    gridArea: 'unit',
    minWidth: 0,
    maxWidth: '16rem',
  } satisfies SxProps<Theme>,
  availabilityToday: { gridArea: 'today' } satisfies SxProps<Theme>,
  availabilityDateCalendar: (theme: Theme) => ({
    ...dateRangeCalendar(theme),
    '& .calendar-hide-markers .rdp-day_button::before': {
      visibility: 'hidden',
    },
    '& .rdp-day_button': { paddingBottom: theme.spacing(0.75) },
    '& .rdp-day .rdp-day_button:focus-visible': { outlineOffset: -6 },
    ...Object.fromEntries(
      (['free', 'partial', 'none', 'unlimited'] as const).map((tone) => {
        const { backgroundColor, hoverBackgroundColor, color } =
          availabilityTone(tone, theme)
        return [
          `& .calendar-${tone}:not(.rdp-range_middle):not(.rdp-range_start):not(.rdp-range_end) .rdp-day_button`,
          {
            backgroundColor,
            color,
            ...(tone !== 'unlimited' && {
              '&::before': {
                ...availabilityMarker(tone),
                position: 'absolute' as const,
                bottom: 'var(--availability-marker-inset, 6px)',
                left: '50%',
                transform: 'translateX(-50%)',
              },
            }),
            '&:hover:not(:disabled)': {
              backgroundColor: hoverBackgroundColor,
            },
          },
        ]
      }),
    ),
    '& .rdp-day:not(.rdp-range_start):not(.rdp-range_end):not(.rdp-range_middle)':
      { padding: theme.spacing(0.25) },
  }),
  calendarEventDay: (theme: Theme) => ({
    position: 'relative',
    [theme.breakpoints.up('sm')]: {
      '--availability-marker-inset': theme.spacing(1.5),
      '& .rdp-day_button': {
        height: 70,
        alignItems: 'flex-start',
        paddingTop: theme.spacing(1),
      },
    },
  }),
  calendarEventSpan: ({
    column,
    endColumn,
    continuesBefore,
    continuesAfter,
  }: CalendarEventSpan): SxProps<Theme> => ({
    position: 'absolute',
    insetInlineStart: 4,
    bottom: 0,
    width: `calc(${(endColumn - column) * 100}% - 8px)`,
    zIndex: 1,
    pointerEvents: 'none',
    borderRadius: '6px',
    ...(continuesBefore && {
      borderStartStartRadius: 0,
      borderEndStartRadius: 0,
    }),
    ...(continuesAfter && {
      borderStartEndRadius: 0,
      borderEndEndRadius: 0,
    }),
  }),
  calendarEvent:
    (
      kind: keyof typeof calendarEventMarkers,
      overlapping: boolean,
    ): SxProps<Theme> =>
    (theme) => {
      const accent = theme.palette[calendarEventMarkers[kind].color].main
      return {
        display: { xs: 'none', sm: 'flex' },
        position: 'absolute',
        insetInline: 0,
        bottom: overlapping ? 13 : 6,
        justifyContent: 'flex-start',
        minWidth: 0,
        minHeight: 24,
        px: 0.75,
        border: `1px solid ${alpha(accent, 0.55)}`,
        borderRadius: 'inherit',
        bgcolor: alpha(accent, 0.2),
        color: theme.palette.text.primary,
        pointerEvents: 'auto',
        '&:hover': { bgcolor: alpha(accent, 0.32) },
        '&.Mui-focusVisible': {
          outline: `2px solid ${accent}`,
          outlineOffset: -2,
        },
      }
    },
  calendarInlineEvent:
    (
      kind: keyof typeof calendarEventMarkers,
      lane: number,
      lanes: number,
    ): SxProps<Theme> =>
    (theme) => {
      const mobileTrack = 10 / lanes
      const desktopTrack = 6 / Math.max(1, lanes - 1)
      return {
        display: { xs: 'block', sm: lane === 0 ? 'none' : 'block' },
        position: 'absolute',
        insetInline: 0,
        bottom: {
          xs: 4 + (lanes - lane - 1) * mobileTrack,
          sm: 5 + (lanes - lane - 1) * desktopTrack,
        },
        height: {
          xs: `${Math.min(3, mobileTrack * 0.6)}px`,
          sm: `${Math.min(3, desktopTrack * 0.6)}px`,
        },
        borderRadius: 'inherit',
        backgroundColor: theme.palette[calendarEventMarkers[kind].color].main,
      }
    },
  unitOccupancyLegend:
    (kind: keyof typeof calendarEventMarkers): SxProps<Theme> =>
    (theme) => {
      const { color, ...shape } = calendarEventMarkers[kind]
      return {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        '&::before': {
          content: '""',
          ...shape,
          flexShrink: 0,
          backgroundColor: theme.palette[color].main,
        },
      }
    },
  unitOccupancyEventSummary: {
    '& .MuiAccordionSummary-content': { minWidth: 0 },
    '&.Mui-focusVisible': {
      outline: '2px solid',
      outlineColor: 'primary.main',
      outlineOffset: -2,
    },
  } satisfies SxProps<Theme>,
  unitOccupancyFacts: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 8rem), 1fr))',
    gap: 1.5,
    m: 0,
    '& dd': { m: 0, overflowWrap: 'anywhere' },
  } satisfies SxProps<Theme>,
  strongWrappedText: {
    fontWeight: 700,
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,
  wrappedText: { overflowWrap: 'anywhere' } satisfies SxProps<Theme>,
  stayDialogPaper: {
    m: { xs: 1, sm: 4 },
    width: { xs: 'calc(100% - 16px)', sm: 'calc(100% - 64px)' },
  } satisfies SxProps<Theme>,
  accommodationFilterToggleButtonGroup: {
    flexShrink: 0,
    '& .MuiToggleButton-root.Mui-selected': {
      bgcolor: 'primary.main',
      color: 'primary.contrastText',
      '&:hover': { bgcolor: 'primary.dark' },
    },
  } satisfies SxProps<Theme>,
  reservationServiceChoices: {
    display: 'grid',
    gridTemplateColumns: {
      xs: 'minmax(0, 1fr)',
      sm: 'repeat(2, minmax(0, 1fr))',
    },
    gap: 2,
  } satisfies SxProps<Theme>,
  reservationServiceChoice:
    (storage: boolean): SxProps<Theme> =>
    (theme) => {
      const color = storage
        ? theme.palette.info.main
        : theme.palette.secondary[
            theme.palette.mode === 'dark' ? 'main' : 'dark'
          ]
      return {
        '--reservation-service-color': color,
        '--reservation-service-icon-bg': alpha(color, 0.14),
        justifyContent: 'flex-start',
        gap: 2,
        px: 2,
        minHeight: { xs: 144, sm: 120 },
        textAlign: 'start',
        textTransform: 'none',
        color: theme.palette.text.primary,
        borderColor: color,
        bgcolor: alpha(color, 0.05),
        boxShadow: `0 3px 8px ${alpha(theme.palette.common.black, theme.palette.mode === 'dark' ? 0.2 : 0.09)}`,
        '&:hover': {
          bgcolor: alpha(color, 0.09),
          borderColor: color,
        },
      }
    },
  reservationServiceChoiceIcon: {
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
    width: 56,
    height: 56,
    borderRadius: 2,
    color: 'var(--reservation-service-color)',
    bgcolor: 'var(--reservation-service-icon-bg)',
  } satisfies SxProps<Theme>,
  vehicleStoragePictogram: {
    fontSize: 18,
    flexShrink: 0,
    color: 'info.main',
  } satisfies SxProps<Theme>,
  accommodationFilterLucideIcon: {
    mr: { xs: 0, sm: 0.5 },
    fontSize: 17,
  } satisfies SxProps<Theme>,
  desktopInline: {
    display: { xs: 'none', sm: 'inline' },
  } satisfies SxProps<Theme>,
  accommodationIdentityStack: (compactMobile: boolean): SxProps<Theme> => ({
    alignItems: 'center',
    flexWrap: compactMobile ? { xs: 'nowrap', sm: 'wrap' } : 'wrap',
    minWidth: 0,
    typography: 'body2',
    color: 'text.secondary',
  }),
  inventoryPictogram: (camping: boolean) => (theme: Theme) => ({
    fontSize: 18,
    flexShrink: 0,
    color: camping
      ? theme.palette.primary[theme.palette.mode === 'dark' ? 'main' : 'dark']
      : theme.palette.secondary[
          theme.palette.mode === 'dark' ? 'main' : 'dark'
        ],
  }),
  accommodationIdentityBox: (compactMobile: boolean): SxProps<Theme> => ({
    minWidth: 0,
    overflow: compactMobile ? { xs: 'hidden', sm: 'visible' } : undefined,
    textOverflow: 'ellipsis',
    whiteSpace: compactMobile ? { xs: 'nowrap', sm: 'normal' } : undefined,
    typography: 'body2',
    color: 'text.secondary',
  }),
  mobileOnlyInline: {
    display: { xs: 'inline', sm: 'none' },
  } satisfies SxProps<Theme>,
  accommodationIdentityBox4: (compactMobile: boolean): SxProps<Theme> => ({
    display: compactMobile ? { xs: 'none', sm: 'inline' } : undefined,
  }),
  accommodationIdentityStack2: {
    alignItems: 'center',
    flexShrink: 0,
  } satisfies SxProps<Theme>,
  accommodationIdentityLucideIcon2: {
    fontSize: 16,
    color: 'text.secondary',
  } satisfies SxProps<Theme>,
  brand: (inverse: boolean): SxProps<Theme> => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    color: inverse ? 'navigation.contrastText' : 'primary.main',
    whiteSpace: 'nowrap',
  }),
  brandMark: {
    width: 32,
    height: 32,
    flexShrink: 0,
  } satisfies SxProps<Theme>,
  brandWordmark: {
    typography: 'brand',
  } satisfies SxProps<Theme>,
  centeredPage: {
    minHeight: '100vh',
    display: 'grid',
    placeItems: 'center',
    px: 2,
  } satisfies SxProps<Theme>,
  loginScreenPaper: {
    p: 3,
    width: '100%',
    maxWidth: 380,
  } satisfies SxProps<Theme>,
  boldText: { fontWeight: 700 } satisfies SxProps<Theme>,
  formColumn,
  reservationCreateDialogForm: {
    ...formColumn,
    flex: 1,
  } satisfies SxProps<Theme>,
  fieldsetReset: {
    m: 0,
    p: 0,
    border: 0,
    minWidth: 0,
  } satisfies SxProps<Theme>,
  contactFields: {
    display: 'grid',
    gridTemplateColumns: 'minmax(140px, 2fr) minmax(0, 3fr)',
    gap: 1,
  } satisfies SxProps<Theme>,
  guestCountGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    maxWidth: '19rem',
    gap: 2,
  } satisfies SxProps<Theme>,
  rowBetween: {
    alignItems: 'center',
    justifyContent: 'space-between',
  } satisfies SxProps<Theme>,
  checkInDialogDialogActions: { px: 3, py: 2, gap: 1 } satisfies SxProps<Theme>,
  smallTopGap: { mt: 1 } satisfies SxProps<Theme>,
  reservationReviewBox: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: 2,
  } satisfies SxProps<Theme>,
  semiboldText: { fontWeight: 600 } satisfies SxProps<Theme>,
  tariffBreakdownRow: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    alignItems: 'baseline',
    gap: 2,
  } satisfies SxProps<Theme>,
  tariffBreakdownAmount: {
    textAlign: 'right',
    whiteSpace: 'nowrap',
    fontVariantNumeric: 'tabular-nums',
  } satisfies SxProps<Theme>,
  reservationGuestCard: {
    p: { xs: 1.5, sm: 2 },
    borderRadius: 2,
  } satisfies SxProps<Theme>,
  modalHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1,
  },
  modalHeaderContent: {
    flex: 1,
    minWidth: 0,
    overflowWrap: 'anywhere',
  },
  reservationDialogActions: {
    flexWrap: 'wrap',
    gap: 1,
  },
  reservationMoreActions: {
    marginInlineEnd: 'auto',
  },
  reservationDetailHeader: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    '& > *': { minWidth: 0 },
  } satisfies SxProps<Theme>,
  reservationDetailIdentity: {
    maxWidth: '50%',
    textAlign: 'right',
    justifyContent: 'flex-end',
    '& svg': { flexShrink: 0 },
  } satisfies SxProps<Theme>,
  reservationDetailFields: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: 1.25,
  } satisfies SxProps<Theme>,
  reservationDetailField: {
    '& svg': { flexShrink: 0 },
  } satisfies SxProps<Theme>,
  reservationDetailFullWidthField: {
    gridColumn: '1 / -1',
  } satisfies SxProps<Theme>,
  reservationReviewStack2: {
    justifyContent: 'space-between',
    gap: 2,
  } satisfies SxProps<Theme>,
  reservationReviewTypography6: { textAlign: 'right' } satisfies SxProps<Theme>,
  reservationReviewBox2: {
    p: 2.5,
    borderRadius: 2,
    bgcolor: 'action.hover',
  } satisfies SxProps<Theme>,
  reservationReviewTypography7: {
    fontWeight: 800,
    mt: 0.5,
  } satisfies SxProps<Theme>,
  reservationOfferFilters: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: { xs: 1, sm: 2 },
  } satisfies SxProps<Theme>,
  reservationOfferGroups: {
    gap: 2,
  } satisfies SxProps<Theme>,
  reservationOfferGroup: {
    display: 'grid',
    gap: 1,
  } satisfies SxProps<Theme>,
  reservationOfferRow: {
    m: 0,
    p: 1,
    alignItems: 'flex-start',
    border: 1,
    borderColor: 'divider',
    borderRadius: 2,
    bgcolor: 'background.paper',
    '&:hover': { bgcolor: 'action.hover' },
    '&:has(.Mui-checked)': {
      bgcolor: 'action.selected',
      borderColor: 'primary.main',
    },
    '&:has(.Mui-focusVisible)': {
      outline: '2px solid',
      outlineColor: 'primary.main',
      outlineOffset: 2,
    },
    '& .MuiRadio-root': {
      p: 0.5,
      mr: 0.75,
    },
  } satisfies SxProps<Theme>,
  reservationOfferDetails: {
    display: 'grid',
    flex: 1,
    minWidth: 0,
    py: 0.5,
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,
  reservationOfferDescription: {
    display: 'grid',
    gap: 0.25,
  } satisfies SxProps<Theme>,
  reservationOfferPrice: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: 0.75,
    fontVariantNumeric: 'tabular-nums',
  } satisfies SxProps<Theme>,
  reservationOfferDiscounts: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 0.5,
    mt: 0.5,
  } satisfies SxProps<Theme>,
  reservationOfferBenefitChip:
    (tone: 'success' | 'secondary'): SxProps<Theme> =>
    (theme) => {
      const palette = theme.palette[tone]
      return {
        color:
          tone === 'secondary' && theme.palette.mode === 'light'
            ? palette.dark
            : palette.main,
        bgcolor: alpha(palette.main, 0.12),
        height: 'auto',
        '& .MuiChip-label': { whiteSpace: 'normal', py: 0.25 },
      }
    },
  reservationCreateDialogPaper: {
    height: { xs: '100%', sm: '48rem' },
    overflow: 'hidden',
  } satisfies SxProps<Theme>,
  reservationCreateDialogDialogContent: (
    showWorkflowBackground: boolean,
  ): SxProps<Theme> => ({
    outline: 'none',
    ...(showWorkflowBackground && {
      bgcolor: 'background.default',
      px: { xs: 2, sm: 3 },
    }),
  }),
  reservationCreateDialogTypography: {
    fontWeight: 700,
  } satisfies SxProps<Theme>,
  reservationCreateDialogBox3: {
    display: 'grid',
    gridTemplateColumns: {
      xs: 'minmax(0, 1fr)',
      sm: 'minmax(0, 1fr) minmax(0, 1fr) 100px',
    },
    gap: 2,
  } satisfies SxProps<Theme>,
  reservationStepHeader: {
    gap: 2,
    p: 0,
    paddingInlineEnd: 1,
    border: 0,
    bgcolor: 'transparent',
    '& .MuiMobileStepper-dots': { flexShrink: 0 },
  } satisfies SxProps<Theme>,
  dateRangeDateField: (hasDisplayDate: boolean): SxProps<Theme> => ({
    minWidth: 0,
    '& .MuiOutlinedInput-input': {
      px: 1,
      minWidth: 0,
    },
    // Keep native date editing on focus and display a Spanish month at rest.
    ...(hasDisplayDate && {
      '& .MuiOutlinedInput-root:not(:focus-within)': {
        '& input': { WebkitTextFillColor: 'transparent' },
        '&::after': {
          content: 'attr(data-display-date) / ""',
          position: 'absolute',
          insetInlineStart: (theme: Theme) => theme.spacing(1),
          insetInlineEnd: (theme: Theme) => theme.spacing(4),
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
        },
        '&.Mui-disabled::after': { color: 'text.disabled' },
      },
    }),
  }),
  capacitySearchOption: {
    m: 0,
    '& .MuiCheckbox-root': { marginInlineStart: -1 },
  } satisfies SxProps<Theme>,
  reservationGuestCountGrid,
  reservationAccordion: (quiet: boolean): SxProps<Theme> => ({
    border: quiet ? 1 : 0,
    borderColor: 'divider',
    borderRadius: quiet ? 1 : 2,
    '&:first-of-type, &:last-of-type': { borderRadius: quiet ? 1 : 2 },
    '&::before': { display: 'none' },
  }),
  reservationAccordionHeader: (quiet: boolean): SxProps<Theme> => ({
    minHeight: quiet ? 48 : 56,
    px: { xs: 1.5, sm: 2 },
    borderRadius: quiet ? 1 : 2,
    '& .MuiAccordionSummary-content': {
      alignItems: 'center',
      gap: 1,
      minWidth: 0,
    },
    '&.Mui-focusVisible': { bgcolor: 'action.focus' },
    '&:not([aria-disabled="true"]):hover': { bgcolor: 'action.hover' },
    '&[aria-disabled="true"]': { cursor: 'default' },
    '& .MuiAccordionSummary-expandIconWrapper': {
      color: quiet ? 'text.secondary' : 'primary.main',
    },
  }),
  reservationAccordionSummary: {
    flex: 1,
    textAlign: 'end',
    marginInlineEnd: 0.5,
  } satisfies SxProps<Theme>,
  reservationAccordionContent: {
    px: { xs: 1.5, sm: 2 },
    pb: 2,
  } satisfies SxProps<Theme>,
  manualPriceFieldsRow: {
    display: 'grid',
    gridTemplateColumns: 'minmax(8rem, 1fr) minmax(0, 3fr)',
    alignItems: 'start',
    gap: 1,
  } satisfies SxProps<Theme>,
  manualPriceToolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: { xs: 'wrap', md: 'nowrap' },
    gap: 1.5,
    '& > .MuiButton-root': { alignSelf: 'flex-start' },
  } satisfies SxProps<Theme>,
  manualPriceActions: {
    display: 'flex',
    flexWrap: { xs: 'wrap', md: 'nowrap' },
    gap: 1,
  } satisfies SxProps<Theme>,
  manualPriceOptionTitle: {
    lineHeight: 1.25,
  } satisfies SxProps<Theme>,
  reservationGuestStepperRow: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 0.5,
    py: 1,
  } satisfies SxProps<Theme>,
  reservationGuestStepperList: {
    '& > :not(:last-child)': {
      borderBottom: 1,
      borderColor: 'divider',
    },
  } satisfies SxProps<Theme>,
  reservationGuestStepperControls: {
    alignItems: 'center',
    '& .MuiIconButton-root': {
      border: '1px solid',
      borderColor: 'divider',
    },
  } satisfies SxProps<Theme>,
  reservationGuestStepperInput: {
    width: '3rem',
    '& .MuiInputBase-input': {
      typography: 'subtitle1',
      textAlign: 'center',
      appearance: 'textfield',
      '&::-webkit-inner-spin-button, &::-webkit-outer-spin-button': {
        appearance: 'none',
      },
    },
  } satisfies SxProps<Theme>,
  reservationInlineSummary: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 0.75,
  } satisfies SxProps<Theme>,
  reservationHeaderSummary: {
    flexShrink: 0,
    bgcolor: 'background.default',
    px: { xs: 2, sm: 3 },
    py: 1.5,
    maxHeight: 'min(28dvh, 10rem)',
    overflowY: 'auto',
  } satisfies SxProps<Theme>,
  reservationDecisionChip: {
    display: 'flex',
    alignItems: 'center',
    gap: 0.75,
    px: 1.25,
    py: 0.5,
    minHeight: 34,
    maxWidth: '100%',
    overflowWrap: 'anywhere',
    borderRadius: 5,
    bgcolor: 'background.paper',
  } satisfies SxProps<Theme>,
  reservationGuestCountSummary: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 0.75,
    minHeight: 34,
    px: 1.25,
    py: 0.5,
    borderRadius: 5,
    bgcolor: 'action.selected',
  } satisfies SxProps<Theme>,
  reservationInlineGuestIcon: {
    fontSize: { xs: 16, sm: 20 },
  } satisfies SxProps<Theme>,
  reservationCreateDialogDialogActions: {
    flexShrink: 0,
    px: 3,
    py: 2,
    gap: 1,
    justifyContent: 'space-between',
  } satisfies SxProps<Theme>,
  initialPaymentFields: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 1,
    '& > .MuiFormControl-root': {
      flex: 1,
      minWidth: 0,
    },
  } satisfies SxProps<Theme>,
  campingIllustrationBox: (isHome: boolean): SxProps<Theme> => ({
    width: isHome ? { xs: 80, sm: 112, md: 144 } : { xs: 72, sm: 100 },
    height: 'auto',
    flexShrink: 0,
    color: 'primary.main',
  }),
  campingTrailIllustration: {
    display: { xs: 'none', md: 'block' },
    width: 88,
    height: 'auto',
    flexShrink: 0,
    color: 'primary.main',
  } satisfies SxProps<Theme>,
  mountainWash: (theme: Theme) => ({
    fill: theme.palette.mode === 'dark' ? '#AEC4AD' : '#738F76',
    fillOpacity: theme.palette.mode === 'dark' ? 0.22 : 0.3,
  }),
  sectionIllustration: {
    width: 36,
    height: 36,
    flexShrink: 0,
    color: 'primary.main',
  } satisfies SxProps<Theme>,
  calendarSurface: {
    bgcolor: 'background.paper',
    border: 1,
    borderColor: 'divider',
    borderRadius: 2,
    p: { xs: 1, sm: 2 },
  } satisfies SxProps<Theme>,
  inventoryLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.75,
    minWidth: 0,
  } satisfies SxProps<Theme>,
  todayEmptySchedule: {
    flex: 1,
    color: 'text.secondary',
    alignItems: { xs: 'flex-start', md: 'center' },
    justifyContent: 'center',
    textAlign: { xs: 'start', md: 'center' },
    gap: 1,
    minHeight: { md: 48 },
    mt: { xs: 0.5, md: 0 },
    py: { md: 1 },
  } satisfies SxProps<Theme>,
  campingIllustrationBox2: ((theme) => ({
    fill: theme.palette.secondary.main,
    stroke: theme.palette.secondary.dark,
    strokeWidth: 3,
  })) satisfies SxProps<Theme>,
  pageHeader: (isHome: boolean): SxProps<Theme> => ({
    color: 'text.primary',
    display: 'flex',
    alignItems: 'center',
    gap: { xs: isHome ? 1 : 2, sm: 2 },
    flexDirection: { xs: isHome ? 'column' : 'row', md: 'row' },
    flexWrap: 'wrap',
  }),
  pageHeadingRow: (isHome: boolean): SxProps<Theme> => ({
    display: 'flex',
    alignItems: 'center',
    gap: isHome ? { xs: 1, sm: 2, md: 3 } : 1,
    ...(isHome && {
      flexDirection: { xs: 'row-reverse', md: 'row' },
      justifyContent: { xs: 'space-between', md: 'flex-start' },
    }),
    flex: 1,
    minWidth: 0,
    width: '100%',
  }),
  shrinkable: { minWidth: 0 } satisfies SxProps<Theme>,
  campgroundEyebrow: {
    display: 'block',
    mb: 0,
    lineHeight: 1.5,
    color: 'primary.main',
    letterSpacing: 2,
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,
  pageTitle: {
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,
  homeHeaderButton: (compact: boolean): SxProps<Theme> => ({
    width: { xs: compact ? 'auto' : '100%', md: 'auto' },
    flexShrink: 0,
    minHeight: 44,
  }),
  workspaceScroll: ((theme) => ({
    position: { md: 'fixed' },
    top: { md: theme.spacing(workspaceSpacing.desktopNavigationHeight) },
    bottom: { md: 0 },
    left: { md: 0 },
    right: { md: 0 },
    overflowY: { md: 'auto' },
  })) satisfies SxProps<Theme>,
  workspaceContent:
    (showReturnToTop: boolean): SxProps<Theme> =>
    (theme) => {
      const bottomGap =
        workspaceSpacing.contentBottomGap +
        (showReturnToTop
          ? workspaceSpacing.backToTopGap + workspaceSpacing.backToTopSize
          : 0)
      return {
        maxWidth: { xs: 980, lg: 1680 },
        mx: 'auto',
        px: { xs: 2, sm: 3, lg: 5 },
        pt: {
          xs: 3,
          md: 5,
        },
        pb: {
          xs: `calc(${theme.spacing(workspaceSpacing.mobileNavigationHeight + bottomGap)} + env(safe-area-inset-bottom))`,
          md: workspaceSpacing.contentBottomGap,
        },
      }
    },
  panelPadding: {
    p: { xs: 2, sm: 3 },
    borderRadius: 2,
  } satisfies SxProps<Theme>,
  stayListListItem:
    (highlighted: boolean, departing: boolean): SxProps<Theme> =>
    (theme) => ({
      '&:last-child': { borderBottom: 0 },
      alignItems: 'center',
      gap: 1,
      ...(departing
        ? {
            pointerEvents: 'none',
            '@keyframes stayDeparture': {
              to: { opacity: 0, transform: 'translateY(-4px)' },
            },
            '@media (prefers-reduced-motion: no-preference)': {
              animation: `stayDeparture ${stayConfirmationDuration}ms ease-out forwards`,
            },
          }
        : highlighted
          ? {
              '@keyframes stayArrivalHighlight': {
                from: {
                  backgroundColor: alpha(theme.palette.success.main, 0.24),
                },
                to: { backgroundColor: 'transparent' },
              },
              '@media (prefers-reduced-motion: no-preference)': {
                animation: `stayArrivalHighlight ${stayConfirmationDuration}ms ease-out`,
              },
            }
          : {}),
    }),
  stayListListItemButton: {
    minWidth: 0,
    flex: 1,
    borderRadius: 1,
    px: 0,
    gap: { xs: 0.5, md: 2 },
    alignItems: { xs: 'stretch', md: 'center' },
    flexDirection: { xs: 'column', md: 'row' },
  } satisfies SxProps<Theme>,
  stayListAmounts: (closed: boolean): SxProps<Theme> => ({
    display: { xs: closed ? 'flex' : 'grid', md: 'grid' },
    flexDirection: 'row',
    flexWrap: 'wrap',
    gridTemplateColumns: {
      xs: '5rem minmax(0, 1fr)',
      md: closed ? '100px 11rem 11rem' : '100px 11rem',
    },
    alignItems: { xs: closed ? undefined : 'center', md: 'center' },
    justifyItems: { md: 'end' },
    textAlign: { md: 'end' },
    columnGap: { xs: 1, md: 2 },
    rowGap: 0.5,
    overflowWrap: 'anywhere',
    fontVariantNumeric: 'tabular-nums',
  }),
  stayListActions: {
    flexDirection: 'row',
    minWidth: { md: 92 },
    justifyContent: 'flex-end',
    gap: 0.5,
    flexShrink: 0,
  } satisfies SxProps<Theme>,
  desktopBlock: {
    display: { xs: 'none', sm: 'block' },
  } satisfies SxProps<Theme>,
  visuallyHidden: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    p: 0,
    m: '-1px',
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
    border: 0,
  } satisfies SxProps<Theme>,
  stayListBalance: (balance: number): SxProps<Theme> => ({
    display: { xs: 'inline-flex', md: 'grid' },
    gridTemplateColumns: '1em minmax(0, 1fr)',
    justifySelf: { md: 'stretch' },
    textAlign: 'start',
    alignItems: 'center',
    gap: 0.5,
    '& svg': { flexShrink: 0 },
    fontWeight: 700,
    color:
      balance < 0
        ? 'success.main'
        : balance > 0
          ? 'error.main'
          : 'text.secondary',
  }),
  stayListIconButton: {
    width: 44,
    height: 44,
    flexShrink: 0,
    color: 'text.secondary',
  } satisfies SxProps<Theme>,
  dashboardWidgetPaper: (height: CSSProperties['height']): SxProps<Theme> => ({
    p: 2,
    ...(height === undefined ? {} : { height }),
  }),
  dashboardWidgetStack: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1,
  } satisfies SxProps<Theme>,
  flexContent: { minWidth: 0, flex: 1 } satisfies SxProps<Theme>,
  dashboardWidgetTypography: {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    minWidth: 0,
    overflowWrap: 'anywhere',
    fontWeight: 700,
  } satisfies SxProps<Theme>,
  alignCenter: { alignItems: 'center' } satisfies SxProps<Theme>,
  inlineWarning: {
    alignItems: 'center',
    '& svg': { flexShrink: 0 },
  } satisfies SxProps<Theme>,
  liveOccupancyCardBox: (mixed: boolean): SxProps<Theme> => ({
    display: 'grid',
    gridTemplateColumns: {
      xs: 'minmax(0, 1fr)',
      sm: mixed ? 'minmax(0, 1fr)' : 'minmax(0, 1.35fr) minmax(130px, 0.65fr)',
    },
    gap: { xs: 2, sm: 3 },
    alignItems: 'start',
  }),
  occupancyMetricGrid: (columns: number): SxProps<Theme> => ({
    display: 'grid',
    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
    gap: { xs: 1.5, sm: 2 },
    alignItems: 'start',
  }),
  liveOccupancyCardBox5: {
    display: 'grid',
    gridTemplateColumns: {
      xs: 'max-content max-content max-content max-content',
      sm: 'max-content max-content',
    },
    justifyContent: { xs: 'start', sm: 'end' },
    alignItems: 'center',
    columnGap: 1,
    rowGap: 0.5,
    '& .occupancy-count': {
      color: 'accent.main',
      typography: 'metricSmall',

      textAlign: 'right',
    },
  } satisfies SxProps<Theme>,
  unitMetricTypography: {
    display: 'flex',
    alignItems: 'baseline',
    color: 'primary.main',
  } satisfies SxProps<Theme>,
  unitMetricDenominator: {
    typography: 'metricSecondary',
    color: 'text.secondary',
    ml: '0.12em',
  } satisfies SxProps<Theme>,
  wrapRow: { flexWrap: 'wrap' } satisfies SxProps<Theme>,
  metricTypography: (primary: boolean): SxProps<Theme> => ({
    color: primary ? 'primary.main' : 'accent.main',
  }),
  navigationBar: (barVisible: boolean): SxProps<Theme> => ({
    bgcolor: 'navigation.main',
    color: 'navigation.contrastText',
    '& .MuiIconButton-root': { color: 'inherit' },
    '& :focus-visible': {
      outlineColor: 'navigation.contrastText',
      outlineOffset: -4,
    },
    position: 'fixed',
    zIndex: (theme) => theme.zIndex.appBar,
    bottom: { xs: 0, md: 'auto' },
    left: 0,
    right: 0,
    top: { md: 0 },
    height: (theme) => ({
      md: theme.spacing(workspaceSpacing.desktopNavigationHeight),
    }),
    display: { md: 'flex' },
    alignItems: { md: 'center' },
    gap: { md: 4 },
    border: 0,
    pb: { xs: 'env(safe-area-inset-bottom)', md: 0 },
    px: { md: 3 },
    transform: {
      xs: barVisible ? 'translateY(0)' : 'translateY(100%)',
      md: 'none',
    },
    visibility: { xs: barVisible ? 'visible' : 'hidden', md: 'visible' },
    transition: barVisible
      ? 'transform 180ms ease-out'
      : 'transform 180ms ease-out, visibility 0s 180ms',
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  }),
  desktopBrand: {
    display: { xs: 'none', md: 'block' },
    minWidth: 0,
    maxWidth: '35%',
  } satisfies SxProps<Theme>,
  flexGrow: { flex: 1 } satisfies SxProps<Theme>,
  navigationItem: (
    value: 'home' | 'settings' | 'stays' | 'reservations',
    activeSection: 'home' | 'settings' | 'stays' | 'reservations',
  ): SxProps<Theme> => ({
    display:
      value === 'settings' ? { xs: 'none', md: 'inline-flex' } : undefined,
    flex: { xs: 1, md: 'initial' },
    minWidth: 0,
    minHeight: (theme) => ({
      xs: theme.spacing(workspaceSpacing.mobileNavigationHeight),
      md: theme.spacing(workspaceSpacing.desktopNavigationHeight),
    }),
    ml: { md: value === 'settings' ? 'auto !important' : undefined },
    flexDirection: { xs: 'column', md: 'row' },
    justifyContent: 'center',
    gap: { xs: 0.5, md: 1.5 },
    px: { xs: 0.5, md: 1.5 },
    py: 1,
    borderRadius: 0,
    textTransform: 'none',
    borderBottom: '3px solid',
    borderBottomColor:
      activeSection === value ? 'selection.onNavigation' : 'transparent',
    color:
      activeSection === value
        ? 'selection.onNavigation'
        : 'navigation.contrastText',
    '&.Mui-focusVisible': {
      outlineColor: 'navigation.contrastText',
      outlineOffset: -4,
    },
    '&:hover': {
      bgcolor: (theme) => alpha(theme.palette.navigation.contrastText, 0.14),
    },
    typography: 'navigation',
    fontWeight: activeSection === value ? 700 : 500,
  }),
  navigationLabel: (
    value: 'home' | 'settings' | 'stays' | 'reservations',
  ): SxProps<Theme> => ({
    display: value === 'settings' ? { xs: 'inline', md: 'none' } : 'inline',
  }),
  workspaceNavigationStack2: {
    display: { xs: 'none', md: 'flex' },
    alignItems: 'center',
  } satisfies SxProps<Theme>,
  pendingBalanceCardPaper: {
    p: 2,
    borderRadius: 2,
    height: '100%',
  } satisfies SxProps<Theme>,
  goldIcon: {
    color: 'secondary.dark',
  } satisfies SxProps<Theme>,
  pendingBalanceCardTypography3: { fontWeight: 500 } satisfies SxProps<Theme>,
  compactPanel: { p: 1.5, borderRadius: 2 } satisfies SxProps<Theme>,
  availabilityGridBox: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
    gap: 0.5,
  } satisfies SxProps<Theme>,
  availabilityCalendarTypography: {
    textAlign: 'center',
    textTransform: 'capitalize',
    py: 0.5,
  } satisfies SxProps<Theme>,
  availabilityCalendarButton: (
    cellInMonth: boolean,
    colorsColor: any,
    colorsBackgroundColor: any,
    isSelected: boolean,
    theme: Theme,
  ): SxProps<Theme> => ({
    position: 'relative',
    minWidth: 0,
    minHeight: 44,
    p: 0.5,
    borderRadius: 1.25,
    color: cellInMonth ? colorsColor : 'text.disabled',
    backgroundColor: cellInMonth ? colorsBackgroundColor : 'transparent',
    border: '3px solid transparent',
    borderColor: isSelected ? 'selection.main' : 'transparent',
    boxShadow: 'none',
    '&:focus-visible': {
      outline: `2px solid ${theme.palette.selection.main}`,
      outlineOffset: 2,
    },
    '&:hover': {
      backgroundColor: cellInMonth ? colorsBackgroundColor : undefined,
      filter: 'brightness(0.97)',
    },
    '&.Mui-disabled': {
      color: cellInMonth ? colorsColor : 'text.disabled',
      backgroundColor: cellInMonth ? colorsBackgroundColor : 'transparent',
      opacity: cellInMonth ? 0.86 : 0.5,
    },
  }),
  availabilityCalendarTypography2: (
    isToday: boolean,
    isSelected: boolean,
  ): SxProps<Theme> => ({
    fontWeight: isToday || isSelected ? 800 : 600,
    display: 'grid',
    placeItems: 'center',
    width: 24,
    height: 24,
  }),
  availabilityCalendarBox: {
    position: 'absolute',
    top: 4,
    left: '50%',
    transform: 'translateX(-50%)',
    width: 4,
    height: 4,
    borderRadius: '50%',
    bgcolor: 'selection.main',
  } satisfies SxProps<Theme>,
  dayDetailStack: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 1,
  } satisfies SxProps<Theme>,
  dayDetailBox: {
    mt: 1.5,
    containerType: 'inline-size',
  } satisfies SxProps<Theme>,
  bottomGap: { mb: 2 } satisfies SxProps<Theme>,
  dayDetailTypes:
    (showAll: boolean): SxProps<Theme> =>
    (theme) => ({
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr)',
      ...(showAll && {
        [theme.breakpoints.up('lg')]: {
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          '@container (min-width: 40rem)': {
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          },
        },
      }),
      gap: 2,
      mb: 2,
    }),
  dayDetailFilteredType: {
    alignItems: 'center',
    flexWrap: 'wrap',
  } satisfies SxProps<Theme>,
  dayDetailChips: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 0.75,
  } satisfies SxProps<Theme>,
  dayDetailReservationButton: {
    display: 'block',
    borderTop: 1,
    borderColor: 'divider',
    '&.Mui-focusVisible': {
      outline: '2px solid',
      outlineColor: 'primary.main',
      outlineOffset: 2,
    },
  } satisfies SxProps<Theme>,
  availabilityCalendarStack: {
    justifyContent: 'space-between',
    gap: 1,
  } satisfies SxProps<Theme>,
  availabilityCalendarStack2: {
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: { xs: 'center', sm: 'flex-start' },
    maxWidth: '100%',
  } satisfies SxProps<Theme>,
  availabilityCalendarTypography4: {
    minWidth: { xs: 100, sm: 130 },
    flex: '1 1 100px',
    textAlign: 'center',
    fontWeight: 700,
    textTransform: 'capitalize',
  } satisfies SxProps<Theme>,
  availabilityLegendMarker:
    (tone: Exclude<AvailabilityTone, 'unlimited'>): SxProps<Theme> =>
    (theme) => ({
      color: availabilityTone(tone, theme).color,
      '&::before': {
        ...availabilityMarker(tone),
        marginInlineEnd: theme.spacing(0.5),
      },
    }),
  reservationCheckInDialogButton: {
    alignSelf: 'flex-start',
  } satisfies SxProps<Theme>,
  reservationCheckInDialogBox: {
    p: 2,
    borderRadius: 1,
    bgcolor: 'action.hover',
  } satisfies SxProps<Theme>,
  reservationCheckInDialogDialogActions: {
    px: 3,
    py: 2,
    gap: 1,
  } satisfies SxProps<Theme>,
  operationalListRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 1,
    py: 1.25,
    '&:last-child': { borderBottom: 0 },
  } satisfies SxProps<Theme>,
  trailingActions: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexShrink: 0,
  } satisfies SxProps<Theme>,
  inlineActionLink: {
    px: 0,
    textDecoration: 'underline',
    '&:hover': { textDecoration: 'underline' },
  } satisfies SxProps<Theme>,
  reservationRowIconButton: {
    width: 44,
    height: 44,
    bgcolor: 'success.main',
    color: 'success.contrastText',
    '&:hover': { bgcolor: 'success.dark' },
  } satisfies SxProps<Theme>,
  todayDate: {
    color: 'primary.main',
    '&::first-letter': { textTransform: 'uppercase' },
  } satisfies SxProps<Theme>,
  dashboardTodayGrid: {
    display: 'grid',
    gridTemplateColumns: {
      xs: 'minmax(0, 1fr)',
      md: 'repeat(3, minmax(0, 1fr))',
    },
    gridAutoRows: { md: '1fr' },
    gap: dashboardCardGap,
    alignItems: 'stretch',
  } satisfies SxProps<Theme>,
  dashboardTodayPaper: (attention: boolean) => (theme: Theme) => ({
    ...sectionCardLayout,
    ...(attention && {
      borderColor: alpha(theme.palette.warning.main, 0.52),
      backgroundColor: alpha(theme.palette.warning.main, 0.07),
      boxShadow: `inset 3px 0 ${theme.palette.warning.main}`,
    }),
    display: 'flex',
    flexDirection: 'column',
  }),
  dashboardTodayOverdueIcon: ((theme) => ({
    color:
      theme.palette.error[theme.palette.mode === 'dark' ? 'light' : 'dark'],
  })) satisfies SxProps<Theme>,
  dashboardTodayCount: {
    flexShrink: 0,
    marginInlineStart: 'auto',
    minWidth: '2em',
    px: 0.75,
    borderRadius: 4,
    bgcolor: 'action.selected',
    textAlign: 'center',
    fontVariantNumeric: 'tabular-nums',
  } satisfies SxProps<Theme>,
  campingWorkspaceBox: {
    maxWidth: 640,
    mx: 'auto',
    px: 2,
    pt: 8,
  } satisfies SxProps<Theme>,
  mobileAppBar: {
    display: { xs: 'flex', md: 'none' },
    alignItems: 'center',
    justifyContent: 'space-between',
    px: 2,
    pt: 'env(safe-area-inset-top)',
    minHeight: 48,
    bgcolor: 'navigation.main',
    color: 'navigation.contrastText',
    border: 0,
    '& svg': { width: 24, height: 24 },
    '& [role=img] span': { typography: 'brandCompact' },
    '& .MuiIconButton-root': { width: 44, height: 44 },
    '& button.MuiIconButton-root': { color: 'inherit' },
    '& :focus-visible': { outlineColor: 'navigation.contrastText' },
  } satisfies SxProps<Theme>,
  mobileSettings: (
    section: 'home' | 'settings' | 'stays' | 'reservations',
  ): SxProps<Theme> => ({
    color: section === 'settings' ? 'selection.onNavigation' : 'inherit',
    borderBottom: '3px solid',
    borderBottomColor:
      section === 'settings' ? 'selection.onNavigation' : 'transparent',
    borderRadius: 0,
  }),
  campingWorkspaceBox2: (theme: Theme) => ({
    '& > div > section': {
      borderColor: alpha(theme.palette.text.secondary, 0.38),
      boxShadow: `0 3px 8px ${alpha(theme.palette.common.black, theme.palette.mode === 'dark' ? 0.2 : 0.09)}`,
    },
    display: 'grid',
    gridTemplateColumns: {
      xs: 'minmax(0, 1fr)',
      sm: 'repeat(2, minmax(0, 1fr))',
      lg: 'repeat(3, minmax(0, 1fr))',
    },
    gap: dashboardCardGap,
  }),
  campingWorkspaceBox3: {
    minWidth: 0,
    gridColumn: { sm: 'span 2', lg: 'span 2' },
  } satisfies SxProps<Theme>,
  topGap: { mt: 2 } satisfies SxProps<Theme>,
  staysFilters: { p: { xs: 2, sm: 3 } } satisfies SxProps<Theme>,
  campingWorkspaceTabs: {
    minWidth: 0,
    '& .MuiTab-root': { minWidth: 0, px: { xs: 1, sm: 2 } },
  } satisfies SxProps<Theme>,
  campingWorkspaceStack3: {
    alignItems: 'center',
    py: 1,
  } satisfies SxProps<Theme>,
  campingWorkspaceBox6: { flex: 1, minWidth: 0 } satisfies SxProps<Theme>,
  backToTopButton: ((theme) => ({
    display: { xs: 'inline-flex', md: 'none' },
    position: 'fixed',
    right: theme.spacing(2),
    bottom: `calc(${theme.spacing(workspaceSpacing.mobileNavigationHeight + workspaceSpacing.backToTopGap)} + env(safe-area-inset-bottom))`,
    width: theme.spacing(workspaceSpacing.backToTopSize),
    height: theme.spacing(workspaceSpacing.backToTopSize),
    zIndex: theme.zIndex.appBar,
  })) satisfies SxProps<Theme>,
  loadingPanelBox: { py: 5 } satisfies SxProps<Theme>,
  infiniteStayLoaderBox: {
    textAlign: 'center',
    minHeight: 1,
  } satisfies SxProps<Theme>,
  stayDetailStack: { alignItems: 'stretch' } satisfies SxProps<Theme>,
  stayDetailBox: { ...formGridStyles, mt: 1 } satisfies SxProps<Theme>,
  campingWorkspaceStack4: {
    justifyContent: 'space-between',
  } satisfies SxProps<Theme>,
  formGrid: formGridStyles satisfies SxProps<Theme>,
  extraRowStack: {
    gridColumn: '1 / -1',
    gap: 1,
    alignItems: 'center',
    flexWrap: 'wrap',
  } satisfies SxProps<Theme>,
  extraRowTypography: {
    mr: 'auto',
    overflowWrap: 'anywhere',
  } satisfies SxProps<Theme>,
  tabletAlignCenter: {
    alignItems: { sm: 'center' },
  } satisfies SxProps<Theme>,
  campingWorkspaceButton2: {
    textDecoration: 'underline',
  } satisfies SxProps<Theme>,
  templateRowBox: {
    ...formGridStyles,
    gridTemplateColumns: {
      xs: 'minmax(0, 1fr)',
      sm: 'repeat(2, minmax(0, 1fr))',
      md: 'minmax(0, 1fr) minmax(0, 1.5fr) minmax(0, 0.8fr) auto',
    },
  } satisfies SxProps<Theme>,
  templateRowButton: { textDecoration: 'underline' } satisfies SxProps<Theme>,
  templateRowStack: {
    alignItems: 'center',
    minWidth: 0,
  } satisfies SxProps<Theme>,
  templateRowTypography: (templateEnabled: boolean): SxProps<Theme> => ({
    overflowWrap: 'anywhere',
    color: templateEnabled ? 'text.primary' : 'text.secondary',
  }),
  templateRowTypography2: { whiteSpace: 'nowrap' } satisfies SxProps<Theme>,
  sessionThemeControl: {
    position: 'fixed',
    top: 4,
    right: 8,
    zIndex: 10,
  } satisfies SxProps<Theme>,
  appBox2: {
    minHeight: '100vh',
    display: 'grid',
    placeItems: 'center',
  } satisfies SxProps<Theme>,
  occupancyChartPaper: {
    p: 2,
    borderRadius: 2,
    gridColumn: '1 / -1',
    minWidth: 0,
    bgcolor: 'secondary.light',
    color: 'secondary.contrastText',
    borderColor: 'divider',
  } satisfies SxProps<Theme>,
  occupancyChartTypography2: { mt: 0.5, mb: 3 } satisfies SxProps<Theme>,
  occupancyChartBox: { height: 240 } satisfies SxProps<Theme>,
}

export const lucideIconStyles = (
  sx: SxProps<Theme> | undefined,
): SxProps<Theme> => [
  { fill: 'none', stroke: 'currentColor' },
  ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
]

export const callingCodePopperProps = { popper: { style: { minWidth: 280 } } }
