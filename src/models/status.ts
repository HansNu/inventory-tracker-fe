// The statuses the API accepts on write (services.allowedStatuses). The server
// is the authority; this list only drives the dropdowns, so if one changes the
// other has to.
export const ASSET_STATUSES = ['Active', 'Inactive', 'Maintenance', 'In Repair', 'Retired'] as const

export type AssetStatus = (typeof ASSET_STATUSES)[number]

// Older rows hold lowercase values ("active"). Map any casing onto the canonical
// spelling so dropdowns and colours treat "active" and "Active" as one thing.
export function canonicalStatus(status: string | null | undefined): string {
    if (!status) return ''
    const wanted = status.trim().toLowerCase()
    return ASSET_STATUSES.find((s) => s.toLowerCase() === wanted) ?? status
}

const STATUS_COLORS: Record<AssetStatus, string> = {
    Active: 'green',
    Inactive: 'default',
    Maintenance: 'orange',
    'In Repair': 'gold',
    Retired: 'red',
}

export function statusColor(status: string | null | undefined): string | undefined {
    return STATUS_COLORS[canonicalStatus(status) as AssetStatus]
}
