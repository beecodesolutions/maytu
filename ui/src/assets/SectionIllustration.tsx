import { Box, useTheme } from '@mui/material'
import { uiStyles } from '../app/theme'

export default function SectionIllustration({
  section,
}: {
  section: 'stays' | 'reservations'
}) {
  const theme = useTheme()
  const accent = theme.palette.secondary.main
  return (
    <Box
      component="svg"
      viewBox="0 0 46 46"
      aria-hidden="true"
      focusable="false"
      sx={uiStyles.sectionIllustration}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {section === 'reservations' ? (
          <>
            <path d="M9 11 39 9l2 30-31 2Z" />
            <path d="m10 18 29-2M16 7l1 7m13-8 1 7M15 24l4-.4m4-.5 4-.4m5-.6 3-.3m-20 9 4-.4m4-.5 4-.4m-15 12 30-2" />
            <path d="m30 28 3 2 5-6" stroke={accent} strokeWidth="3" />
          </>
        ) : (
          <>
            <path
              d="M10 15q-4 7-4 20 0 6 6 6h16q4 0 4-5l-2-21Z"
              fill="currentColor"
              fillOpacity=".18"
            />
            <path d="M8 13q3-4 12-4 8 0 11 4l-1 7-8 4-12-3Z" fill={accent} />
            <path d="M18 18h5v8h-5z" fill="currentColor" />
            <path d="M10 30q8-3 17-1v7q-7 3-16 1Z" />
            <path
              d="M35 18h4v5h-4z M35 23q-3 1-3 5v8q0 3 4 3h2q4 0 4-4l-1-8q0-3-3-4Z"
              fill="currentColor"
              fillOpacity=".24"
            />
            <path d="m33 30 7-1M4 43h32" />
            <rect x="5" y="3" width="30" height="8" rx="4" fill={accent} />
            <path d="M12 4v6m12-6v6" />
            <ellipse cx="31" cy="7" rx="3" ry="4" />
            <path d="M31 6q-1 2 1 2" />
          </>
        )}
      </g>
    </Box>
  )
}
