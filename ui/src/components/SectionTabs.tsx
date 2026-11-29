import { Tabs, type TabsProps } from '@mui/material'
import { uiStyles } from '../app/theme'

export default function SectionTabs({
  fitOnMobile,
  ...props
}: Omit<TabsProps, 'sx' | 'variant' | 'scrollButtons'> & {
  fitOnMobile?: boolean
}) {
  return (
    <Tabs
      {...props}
      variant="scrollable"
      scrollButtons={false}
      sx={uiStyles.sectionTabs(fitOnMobile)}
    />
  )
}
