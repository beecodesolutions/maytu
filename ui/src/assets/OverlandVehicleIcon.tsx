import { SvgIcon, type SvgIconProps } from '@mui/material'

export default function OverlandVehicleIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <path
        fillRule="evenodd"
        d="M3.5 5.2h11.7a.8.8 0 0 1 0 1.6H3.5a.8.8 0 0 1 0-1.6ZM2.8 8.2h11.9l3.1 3.9 4.7.7 1 3.1v1.6h-3.3a3.15 3.15 0 0 0-6.16 0H9.9a3.15 3.15 0 0 0-6.16 0H2.8v-1.2H1.6a1.1 1.1 0 0 1-1.1-1.1v-3.5a1.1 1.1 0 0 1 1.1-1.1h1.2Zm1.7 1.7v3.6H8V9.9Zm5 0v3.6h3.2V9.9Zm4.7 0v3.6h2.7Z"
      />
      <circle cx="6.8" cy="18.1" r="2.3" />
      <circle cx="17.1" cy="18.1" r="2.3" />
    </SvgIcon>
  )
}
