import ModalHeader from './components/ModalHeader'
import { useState, type ReactNode } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useTranslation } from 'react-i18next'
import {
  reservationQuoteUpdateSchema,
  type ReservationQuoteUpdate,
  type ReservationResponse,
  type ReservationUpdateQuote,
} from '@camping/contracts'
import { uiProps, uiStyles } from './app/theme'
import {
  useAccommodationTypesQuery,
  useAccommodationUnitsQuery,
  useReservationChangeMutation,
  useReservationEditQuoteMutation,
} from './services/api'
import { formatMoney } from './services/money'

const labels = {
  edit: 'Editar reserva',
  cancel: 'Cancelar reserva',
  'no-show': 'Marcar como no presentada',
}
type Action = keyof typeof labels
const fields = {
  checkInDate: 'Fecha de llegada',
  checkOutDate: 'Fecha de salida',
  adults: 'Adultos',
  children: 'Niños',
  infants: 'Bebés',
  pets: 'Mascotas',
  responsibleName: 'Responsable',
  phone: 'Teléfono',
  email: 'Correo electrónico',
  document: 'Documento',
  nationality: 'Nacionalidad (código de país)',
  source: 'Origen',
  notes: 'Notas',
}
const counts = new Set(['adults', 'children', 'infants', 'pets'])
const priceFields = new Set([
  'checkInDate',
  'checkOutDate',
  'accommodationTypeId',
  'unitId',
  ...counts,
])

type Props = {
  reservation: ReservationResponse
  today: string
  disabled: boolean
  checkInAction?: ReactNode
  reload: () => Promise<ReservationResponse>
  onSuccess: () => void
}

export default function ReservationActions({
  reservation,
  today,
  disabled,
  checkInAction,
  reload,
  onSuccess,
}: Props) {
  const [active, setActive] = useState<{
    action: Action
    original: ReservationResponse
  } | null>(null)
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const openAction = (action: Action) => {
    setMenuAnchor(null)
    setActive({ action, original: reservation })
  }
  return (
    <>
      <DialogActions disableSpacing sx={uiStyles.reservationDialogActions}>
        {reservation.status === 'confirmed' && (
          <>
            <Button
              id="reservation-more-actions"
              aria-haspopup="menu"
              aria-expanded={Boolean(menuAnchor)}
              disabled={disabled}
              sx={uiStyles.reservationMoreActions}
              onClick={(event) => setMenuAnchor(event.currentTarget)}
            >
              Más acciones
            </Button>
            <Menu
              anchorEl={menuAnchor}
              open={Boolean(menuAnchor)}
              onClose={() => setMenuAnchor(null)}
              slotProps={{
                list: { 'aria-labelledby': 'reservation-more-actions' },
              }}
            >
              <MenuItem
                disabled={disabled}
                onClick={() => openAction('cancel')}
              >
                {labels.cancel}
              </MenuItem>
              {today >= reservation.checkInDate && (
                <MenuItem
                  disabled={disabled}
                  onClick={() => openAction('no-show')}
                >
                  {labels['no-show']}
                </MenuItem>
              )}
            </Menu>
          </>
        )}
        <Button
          variant={checkInAction ? 'outlined' : 'contained'}
          disabled={disabled}
          onClick={() => openAction('edit')}
        >
          {labels.edit}
        </Button>
        {checkInAction}
      </DialogActions>
      {active && (
        <ChangeDialog
          key={active.original.version}
          {...active}
          reload={async () => {
            const original = await reload()
            setActive(null)
            return original
          }}
          onClose={() => setActive(null)}
          onSuccess={() => {
            setActive(null)
            onSuccess()
          }}
        />
      )}
    </>
  )
}

function ChangeDialog({
  action,
  original,
  reload,
  onClose,
  onSuccess,
}: {
  action: Action
  original: ReservationResponse
  reload: Props['reload']
  onClose: () => void
  onSuccess: () => void
}) {
  const { i18n } = useTranslation()
  const types = useAccommodationTypesQuery()
  const units = useAccommodationUnitsQuery()
  const [typeId, setTypeId] = useState(original.accommodationTypeId)
  const [unitId, setUnitId] = useState(original.unitId ?? '')
  const [preview, setPreview] = useState<{
    body: ReservationQuoteUpdate
    quote: ReservationUpdateQuote
  } | null>(null)
  const [error, setError] = useState('')
  const [conflict, setConflict] = useState(false)
  const [busy, setBusy] = useState(false)
  const [quote] = useReservationEditQuoteMutation()
  const [change] = useReservationChangeMutation()
  const editableInventory = original.status === 'confirmed'
  const unitMode = types.data?.find((item) => item.id === typeId)?.inventoryMode
  async function submit(form: HTMLFormElement) {
    setError('')
    setBusy(true)
    try {
      const id = original.id
      const version = original.version
      if (action !== 'edit') {
        await change({ id, action, body: { version } }).unwrap()
      } else if (preview) {
        await change({
          id,
          action,
          body: {
            ...preview.body,
            acceptedTotalMinor: preview.quote.priceSnapshot.totalMinor,
          },
        }).unwrap()
      } else {
        const changes: Record<string, unknown> = {}
        for (const [name, raw] of new FormData(form)) {
          const value = String(raw).trim()
          const previous =
            original[name as keyof ReservationResponse] ??
            (counts.has(name) ? 0 : '')
          if (String(previous) !== value)
            changes[name] = counts.has(name) ? Number(value) : value || null
        }
        if (typeId !== original.accommodationTypeId)
          changes.accommodationTypeId = typeId
        if (unitId !== (original.unitId ?? '')) changes.unitId = unitId || null
        if (!Object.keys(changes).length) {
          onClose()
          return
        }
        const parsed = reservationQuoteUpdateSchema.safeParse({
          ...changes,
          version,
        })
        if (!parsed.success) {
          setError(
            'Revisa los datos de la reserva: ' +
              parsed.error.issues
                .map(
                  (issue) =>
                    fields[issue.path[0] as keyof typeof fields] ??
                    'alojamiento',
                )
                .join(', '),
          )
          return
        }
        if (Object.keys(changes).some((key) => priceFields.has(key))) {
          const result = await quote({ id, body: parsed.data }).unwrap()
          setPreview({ body: parsed.data, quote: result })
          return
        }
        await change({ id, action, body: parsed.data }).unwrap()
      }
      onSuccess()
    } catch (cause) {
      const failed = cause as { status?: number; data?: { message?: string } }
      setConflict(failed.status === 409)
      setPreview(null)
      setError(
        typeof failed.data?.message === 'string'
          ? failed.data.message
          : 'No se pudo completar la operación. Revisa los datos y vuelve a intentarlo.',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog
      open
      fullWidth
      maxWidth="sm"
      onClose={busy ? undefined : onClose}
      aria-labelledby="reservation-action-title"
    >
      <ModalHeader
        id="reservation-action-title"
        onClose={onClose}
        closeDisabled={busy}
      >
        {labels[action]}
      </ModalHeader>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void submit(event.currentTarget)
        }}
      >
        <DialogContent dividers>
          <Stack {...uiProps.stackForm}>
            {error && (
              <Alert
                severity="error"
                action={
                  conflict && (
                    <Button
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true)
                        try {
                          await reload()
                        } catch {
                          setError('No se pudo recargar la reserva.')
                        } finally {
                          setBusy(false)
                        }
                      }}
                    >
                      Recargar reserva
                    </Button>
                  )
                }
              >
                {error}
              </Alert>
            )}
            {action === 'edit' ? (
              <>
                {editableInventory && (
                  <>
                    <TextField
                      select
                      label="Tipo de alojamiento"
                      value={typeId}
                      disabled={busy || !!preview}
                      onChange={(e) => {
                        setTypeId(e.target.value)
                        setUnitId('')
                      }}
                    >
                      {types.data
                        ?.filter(
                          (item) =>
                            item.enabled ||
                            item.id === original.accommodationTypeId,
                        )
                        .map((item) => (
                          <MenuItem key={item.id} value={item.id}>
                            {item.name}
                          </MenuItem>
                        ))}
                    </TextField>
                    {unitMode && unitMode !== 'unlimited' && (
                      <TextField
                        select
                        label="Unidad"
                        required
                        value={unitId}
                        disabled={busy || !!preview}
                        onChange={(e) => setUnitId(e.target.value)}
                      >
                        <MenuItem value="" disabled>
                          Selecciona una unidad
                        </MenuItem>
                        {units.data
                          ?.filter(
                            (item) =>
                              item.typeId === typeId &&
                              (item.enabled || item.id === original.unitId),
                          )
                          .map((item) => (
                            <MenuItem key={item.id} value={item.id}>
                              {item.name}
                            </MenuItem>
                          ))}
                      </TextField>
                    )}
                  </>
                )}
                {(Object.keys(fields) as (keyof typeof fields)[])
                  .filter((key) => editableInventory || key === 'checkOutDate')
                  .map((key) => (
                    <TextField
                      key={key}
                      name={key}
                      label={fields[key]}
                      disabled={busy || !!preview}
                      type={
                        counts.has(key)
                          ? 'number'
                          : key.endsWith('Date')
                            ? 'date'
                            : key === 'email'
                              ? 'email'
                              : 'text'
                      }
                      required={
                        counts.has(key) ||
                        key.endsWith('Date') ||
                        key === 'responsibleName' ||
                        key === 'source'
                      }
                      slotProps={{
                        inputLabel: { shrink: true },
                        htmlInput: counts.has(key) ? { min: 0, step: 1 } : {},
                      }}
                      defaultValue={original[key] ?? (counts.has(key) ? 0 : '')}
                    />
                  ))}
                {preview && (
                  <Alert severity="info">
                    Total anterior:{' '}
                    {formatMoney(
                      original.account.totalMinor,
                      original.priceSnapshot.currency,
                      i18n.language,
                    )}
                    . Nuevo total:{' '}
                    {formatMoney(
                      preview.quote.priceSnapshot.totalMinor,
                      preview.quote.priceSnapshot.currency,
                      i18n.language,
                    )}
                    .
                  </Alert>
                )}
              </>
            ) : (
              <Typography>
                ¿Quieres{' '}
                {action === 'cancel'
                  ? 'cancelar la reserva'
                  : 'registrar la inasistencia'}{' '}
                de {original.responsibleName}? Se liberará la disponibilidad y
                se conservarán los pagos registrados.
              </Typography>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          {preview && (
            <Button disabled={busy} onClick={() => setPreview(null)}>
              Volver a editar
            </Button>
          )}
          <Button type="submit" variant="contained" disabled={busy || conflict}>
            {action !== 'edit'
              ? labels[action]
              : preview
                ? 'Aceptar total y guardar'
                : 'Revisar cambios'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
