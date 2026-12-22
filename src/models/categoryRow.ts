// A row in the category table: either a saved category, or a draft the user is
// still typing (no id yet, isNew set).
export interface CategoryRow {
    key: string
    id?: number
    categoryName: string
    categoryGroup: string
    isNew?: boolean
}
