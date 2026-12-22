import http from './http'
import type { AssetCategory, CategoryGroupOption } from '../models/modelIndex'

export async function getCategories(signal?: AbortSignal): Promise<AssetCategory[]> {
    const res = await http.get<AssetCategory[]>('/getAssetCategoryList', { signal })
    return res.data
}

export async function addCategory(categoryName: string, categoryGroup: string): Promise<void> {
    await http.post('/addAssetCategory', { categoryName, categoryGroup })
}

export async function deleteCategory(id: number): Promise<void> {
    await http.delete(`/deleteAssetCategoryById/${id}`)
}

// Public: the registration form needs it before there is a token.
export async function getCategoryGroups(signal?: AbortSignal): Promise<CategoryGroupOption[]> {
    const res = await http.get<CategoryGroupOption[]>('/getCategoryGroup', { signal })
    return res.data
}

export async function addCategoryGroup(groupName: string): Promise<void> {
    await http.post('/addCategoryGroup', { groupName })
}
