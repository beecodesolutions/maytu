import { uiStyles } from '../app/theme'
import { useState } from 'react'
import { Box, useTheme } from '@mui/material'
import type { DayPeriod } from '../app/timeOfDay'

function Pine({ transform }: { transform: string }) {
  return (
    <path
      transform={transform}
      d="M0 2V-58 M0-57 -5-44 0-47 6-43 M0-49 -9-35 -2-38 9-33 M0-38 -13-23 -2-27 12-20 M0-28 -16-12 -4-16 15-8 M0-17 -18-3 -4-7 17 0"
    />
  )
}

function CampLandscape() {
  return (
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Box
        component="path"
        sx={uiStyles.mountainWash}
        stroke="none"
        d="M89 30 105 52 114 46 153 88Q135 85 118 78L105 72 94 74 84 83 76 85 87 63 81 65 90 46Z"
      />
      <path d="M5 96 38 70 51 73 89 30 105 52 114 46 153 88 175 66 203 91 228 68 268 105 M61 69 88 38 80 58 87 55 73 71 M93 43 98 56 108 63 M118 58 145 86 M159 88 174 72 170 82" />
      <path d="M4 118Q48 99 85 105T167 103Q198 93 263 113 M9 122Q36 113 66 111 M186 107q31-7 60 3 M202 113q18-2 32 1" />
      <Pine transform="translate(40 115) scale(.72)" />
      <Pine transform="translate(55 110) scale(.47)" />
      <Pine transform="translate(209 106) scale(.59)" />
      <Pine transform="translate(221 109) scale(.42)" />
      <path d="M156 106q-34 9-15 16t-39 37 M161 108q-25 7-8 13t-26 38 M58 141l17-3m-24 9 13-2m107-7 23-4m-8 10 27-4" />
    </g>
  )
}

export function CampingTrailIllustration() {
  return (
    <Box
      component="svg"
      viewBox="15 52 181 110"
      aria-hidden="true"
      focusable="false"
      sx={uiStyles.campingTrailIllustration}
    >
      <CampLandscape />
    </Box>
  )
}

export default function CampingIllustration({
  period,
}: {
  period?: DayPeriod
}) {
  const [showVehicle] = useState(() => Math.random() < 0.5)
  const theme = useTheme()
  const scene = period ?? (theme.palette.mode === 'dark' ? 'night' : 'morning')
  const isNight = scene === 'night'
  return (
    <Box
      component="svg"
      viewBox="0 0 280 180"
      aria-hidden="true"
      focusable="false"
      sx={uiStyles.campingIllustrationBox(Boolean(period))}
    >
      {isNight ? (
        <g fill={theme.palette.secondary.main}>
          <path d="M228 17a18 18 0 1 0 11 29 17 17 0 0 1-11-29Z" />
          <path d="m155 15 2 5 5 2-5 2-2 5-2-5-5-2 5-2Zm35 26 2 4 4 2-4 2-2 4-2-4-4-2 4-2ZM48 24l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" />
          <circle cx="119" cy="21" r="2" />
          <circle cx="259" cy="63" r="2" />
        </g>
      ) : (
        <Box
          component="circle"
          cx="220"
          cy={scene === 'afternoon' ? 62 : 35}
          r="18"
          sx={uiStyles.campingIllustrationBox2}
        />
      )}
      <CampLandscape />
      {showVehicle ? (
        <g transform="translate(-14 -18)" strokeLinejoin="round">
          <path
            d="M88 142v-36h76l15 19 27 3 3 20H88Z"
            fill={theme.illustration.vehicle}
            stroke={theme.illustration.vehicleOutline}
            strokeWidth="3"
          />
          <path
            d="M96 111h21v18H96Zm27 0h22v18h-22Zm28 0h11l13 18h-24Z"
            fill={theme.palette.background.default}
          />
          <path
            d="M120 132v14m28-14v14m-20-10h7m20 0h6"
            fill="none"
            stroke={theme.illustration.wood}
            strokeWidth="2"
          />
          <path
            d="M91 147v-6q17-18 33 0v6m45 0v-6q16-18 31 0v6M84 147h9m31 0h45m31 0h12"
            fill="none"
            stroke={theme.illustration.frame}
            strokeWidth="5"
          />
          <rect
            x="79"
            y="118"
            width="11"
            height="25"
            rx="5"
            fill={theme.illustration.rubber}
          />
          <path
            d="M84 122v17"
            stroke={theme.illustration.metal}
            strokeWidth="2"
          />
          <rect
            x="201"
            y="131"
            width="7"
            height="5"
            rx="1"
            fill={theme.palette.secondary.light}
          />
          <rect
            x="87"
            y="132"
            width="4"
            height="8"
            rx="1"
            fill={theme.palette.accent.main}
          />
          <g
            fill={theme.illustration.rubber}
            stroke={theme.illustration.metal}
            strokeWidth="1.5"
          >
            <circle cx="108" cy="147" r="12" />
            <circle cx="185" cy="147" r="12" />
          </g>
          <g fill={theme.illustration.glass}>
            <circle cx="108" cy="147" r="5" />
            <circle cx="185" cy="147" r="5" />
          </g>
          {isNight ? (
            <>
              <path
                d="M87 99 111 56 177 99Z"
                fill={theme.illustration.canvas}
                stroke={theme.palette.secondary.main}
                strokeWidth="2"
              />
              <path
                d="m87 99 24-43 8 43Z"
                fill={theme.illustration.canvasShadow}
              />
              <path
                d="M129 97V85q0-14 10-9l22 21Z"
                fill={theme.illustration.canvasFold}
                stroke={theme.palette.secondary.main}
                strokeWidth="1.5"
              />
              <path
                d="m111 55 67 44"
                stroke={theme.illustration.canvasOutline}
                strokeWidth="4"
              />
            </>
          ) : (
            <rect
              x="91"
              y="93"
              width="79"
              height="6"
              rx="3"
              fill={theme.illustration.canvas}
              stroke={theme.illustration.canvasOutline}
              strokeWidth="2"
            />
          )}
          <path
            d="M86 102h94m-80 0v4m65-4v4"
            stroke={theme.illustration.frame}
            strokeWidth="3"
            strokeLinecap="round"
          />
          {isNight && (
            <path
              d="m129 103 30 55m-20-55 30 55m-34-44h10m-4 11h10m-4 11h10m-4 11h10m-4 10h10"
              fill="none"
              stroke={theme.palette.secondary.main}
              strokeWidth="2.5"
            />
          )}
        </g>
      ) : (
        <g
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path
            d="M62 130 90 86h21l30 42-38 3Z"
            fill={theme.illustration.canvas}
          />
          <path
            d="m62 130 28-44 18 44Z"
            fill={theme.illustration.canvasShadow}
          />
          <path
            d="m78 129 11-25 9 25Z"
            fill={isNight ? theme.illustration.canvas : 'currentColor'}
          />
          <path
            d="m94 91 20 34m-14-33 19 31m-13-29 18 28M53 133l37-47m21 0 39 46"
            fill="none"
          />
        </g>
      )}
    </Box>
  )
}
