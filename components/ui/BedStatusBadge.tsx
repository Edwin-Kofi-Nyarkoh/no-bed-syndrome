import { Badge } from '@/components/ui/badge'

interface BedStatusBadgeProps {
  status?: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'MAINTENANCE' | 'CLEANING'
  availability?: number
  total?: number
}

export function BedStatusBadge({ status, availability, total }: BedStatusBadgeProps) {
  if (status) {
    const statusConfig = {
      AVAILABLE: {
        label: 'Available',
        className: 'bg-[var(--status-available)] text-white',
      },
      OCCUPIED: {
        label: 'Occupied',
        className: 'bg-[var(--status-occupied)] text-white',
      },
      RESERVED: {
        label: 'Reserved',
        className: 'bg-[var(--status-reserved)] text-black',
      },
      MAINTENANCE: {
        label: 'Maintenance',
        className: 'bg-[var(--status-maintenance)] text-white border border-gray-300',
      },
      CLEANING: {
        label: 'Cleaning',
        className: 'bg-[var(--status-cleaning)] text-white',
      },
    }

    const config = statusConfig[status]
    return (
      <Badge className={`${config.className} font-medium`}>
        {config.label}
      </Badge>
    )
  }

  if (availability !== undefined && total !== undefined) {
    const percentage = (availability / total) * 100
    let className = ''

    if (percentage > 50) {
      className = 'bg-[var(--status-available)] text-white'
    } else if (percentage > 20) {
      className = 'bg-[var(--status-reserved)] text-black'
    } else {
      className = 'bg-[var(--status-occupied)] text-white'
    }

    return (
      <Badge className={`${className} font-medium`}>
        {availability}/{total} Available
      </Badge>
    )
  }

  return null
}