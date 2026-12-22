// Mirrors models.AssetResponse in the API. Optional fields are nullable
// columns: the server sends null, never an empty string.
export interface Asset {
    id: number
    assetCode: string
    assetName: string
    brand: string | null
    serialNumber: string | null
    categoryId: number
    categoryName: string
    status: string
    location: string
    user: string | null
    purchaseDate: string | null // ISO timestamp at midnight UTC; only the date part means anything
    description: string | null
    createDt: string
    updateDt: string
}

// What the add/edit form sends. A subset of Asset: the server owns id and timestamps.
export interface AssetInput {
    assetCode: string
    assetName: string
    categoryId: number
    brand?: string | null
    serialNumber?: string | null
    status: string
    location: string
    user?: string | null
    purchaseDate?: string | null // YYYY-MM-DD
    description?: string | null
}
