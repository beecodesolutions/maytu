import { uiStyles, darkTheme, lightTheme } from './app/theme'
import { useTranslation } from 'react-i18next'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  CssBaseline,
  ThemeProvider,
} from '@mui/material'
import AppearanceMenu from './AppearanceMenu'
import { useAppearance } from './app/appearance'
import { useSessionQuery } from './services/api'
import LoginScreen from './LoginScreen'
import CampingWorkspace from './CampingWorkspace'
import { useTimeOfDay } from './app/timeOfDay'

export default function App() {
  const { t } = useTranslation()
  const session = useSessionQuery()
  const { mode: automaticMode } = useTimeOfDay()
  const { appearance, changeAppearance } = useAppearance()
  const mode = appearance === 'automatic' ? automaticMode : appearance

  return (
    <ThemeProvider theme={mode === 'dark' ? darkTheme : lightTheme}>
      <CssBaseline enableColorScheme />
      {!session.data && (
        <Box sx={uiStyles.sessionThemeControl}>
          <AppearanceMenu
            appearance={appearance}
            onAppearanceChange={changeAppearance}
          />
        </Box>
      )}
      {session.isLoading ? (
        <Box sx={uiStyles.appBox2}>
          <CircularProgress aria-label={t('home.loading')} />
        </Box>
      ) : session.isError ? (
        <SessionError error={session.error} />
      ) : session.data ? (
        <CampingWorkspace
          user={session.data}
          appearance={appearance}
          onAppearanceChange={changeAppearance}
        />
      ) : (
        <LoginScreen />
      )}
    </ThemeProvider>
  )
}
function SessionError({ error }: { error: unknown }) {
  const { t } = useTranslation()
  const status =
    typeof error === 'object' && error !== null && 'status' in error
      ? String(error.status)
      : ''
  if (status === '401') return <LoginScreen />
  return (
    <Box sx={uiStyles.centeredPage}>
      <Alert
        severity="error"
        action={
          <Button onClick={() => location.reload()}>{t('common.retry')}</Button>
        }
      >
        {t('auth.sessionError')}
      </Alert>
    </Box>
  )
}
