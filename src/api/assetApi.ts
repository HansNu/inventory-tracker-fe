import http from './http'
import type { Asset, AssetInput, AssetListResponse, AssetParams } from '../models/modelIndex'

export async function getAssetList(params: AssetParams, signal?: AbortSignal): Promise<AssetListResponse> {
    const res = await http.get<AssetListResponse>('/getAssetList', { params, signal })
    return res.data
}

export async function getAssetByCode(assetCode: string, signal?: AbortSignal): Promise<Asset> {
    const res = await http.get<Asset>(`/getAssetByAssetCode/${encodeURIComponent(assetCode)}`, { signal })
    return res.data
}

export async function addAsset(asset: AssetInput): Promise<void> {
    await http.post('/addAsset', asset)
}

export async function updateAsset(id: number, asset: AssetInput): Promise<void> {
    await http.put(`/updateAsset/${id}`, asset)
}

export async function deleteAsset(assetCode: string): Promise<void> {
    await http.delete(`/deleteAssetByAssetCode/${encodeURIComponent(assetCode)}`)
}
