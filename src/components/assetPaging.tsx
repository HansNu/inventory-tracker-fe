import React, { useState, useEffect, useCallback } from 'react'
import {
  Table, Input, Select, Button, Space, Tag, Typography, Row, Col, Card, Popconfirm, message,
} from 'antd'
import {
  PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, ReloadOutlined, UserOutlined, LogoutOutlined, AppstoreAddOutlined,
} from '@ant-design/icons'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import type { FilterValue, SorterResult } from 'antd/es/table/interface'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import { navConstants } from '../constants'
import type { Asset } from '../models/modelIndex'
import { ASSET_STATUSES, canonicalStatus, statusColor } from '../models/status'
import { deleteAsset, getAssetList } from '../api/assetApi'
import { getCategories } from '../api/categoryApi'
import { getErrorMessage } from '../api/errors'
import { useAuth } from '../context/useAuth'
import { useFetch } from '../hooks/useFetch'

const { Title, Text } = Typography

type SortOrder = 'ascend' | 'descend'
interface Sort { field: string; order: SortOrder }

const DEFAULT_SORT: Sort = { field: 'purchaseDate', order: 'descend' }
const DEFAULT_PAGE_SIZE = 10

// purchaseDate arrives as "2025-07-01T00:00:00Z". It is a calendar date, not a
// moment, so only the date part is used: parsing the full timestamp would shift
// it by the viewer's UTC offset and show the day before for anyone west of UTC.
const formatDate = (iso: string | null) => (iso ? dayjs(iso.slice(0, 10)).format('D MMM YYYY') : '—')

const dash = <span style={{ color: '#bbb' }}>—</span>

const AssetListPage: React.FC = () => {
  const navigate = useNavigate()
  const { user, isAdmin, logout } = useAuth()

  // Filter / search / paging state
  const [searchInput, setSearchInput] = useState('') // what is typed; debounced into `search`
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<string>()
  const [filterStatus, setFilterStatus] = useState<string>()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT)

  // Debounce: a request per keystroke is wasted work and lets a slow early
  // response arrive after a fast later one.
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(t)
  }, [searchInput])

  const fetchAssets = useCallback(
    (signal: AbortSignal) =>
      getAssetList(
        { page, pageSize, search: search || undefined, type: filterType, status: filterStatus, sortField: sort.field, sortOrder: sort.order },
        signal,
      ),
    [page, pageSize, search, filterType, filterStatus, sort],
  )
  const assets = useFetch(fetchAssets)
  const categories = useFetch(getCategories)

  useEffect(() => {
    if (assets.error) message.error(getErrorMessage(assets.error, 'Could not load assets. Please try again.'))
  }, [assets.error])
  useEffect(() => {
    if (categories.error) message.error(getErrorMessage(categories.error, 'Could not load categories.'))
  }, [categories.error])

  const rows = assets.data?.data ?? []
  const total = assets.data?.total ?? 0

  // ── Table change handler (pagination + sort) ───────────────────────────────
  const handleTableChange = (
    pagination: TablePaginationConfig,
    _filters: Record<string, FilterValue | null>,
    sorter: SorterResult<Asset> | SorterResult<Asset>[],
  ) => {
    setPage(pagination.current ?? 1)
    setPageSize(pagination.pageSize ?? DEFAULT_PAGE_SIZE)

    // The column's dataIndex is the API's sortField. Clicking a third time clears
    // the sort, which falls back to the default rather than to "no sort".
    const s = Array.isArray(sorter) ? sorter[0] : sorter
    setSort(s?.field && s.order ? { field: String(s.field), order: s.order } : DEFAULT_SORT)
  }

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = async (assetCode: string) => {
    try {
      await deleteAsset(assetCode)
      message.success('Asset deleted')
      // Deleting the only row on the last page would otherwise leave the user on
      // a page that no longer exists.
      if (rows.length === 1 && page > 1) setPage(page - 1)
      else assets.reload()
    } catch (err) {
      message.error(getErrorMessage(err, 'Delete failed. Please try again.'))
    }
  }

  // ── Reset filters ──────────────────────────────────────────────────────────
  const handleReset = () => {
    setSearchInput('')
    setSearch('')
    setFilterType(undefined)
    setFilterStatus(undefined)
    setPage(1)
    setPageSize(DEFAULT_PAGE_SIZE)
    setSort(DEFAULT_SORT)
  }

  // Controlled sort state, so the header arrow reflects the real sort (including
  // the default and after Reset) instead of whatever the user last clicked.
  const sortable = (field: string) => ({
    sorter: true as const,
    sortOrder: sort.field === field ? sort.order : null,
  })

  // ── Columns ────────────────────────────────────────────────────────────────
  const columns: ColumnsType<Asset> = [
    { title: 'Asset Code', dataIndex: 'assetCode', key: 'assetCode', width: 120, ...sortable('assetCode') },
    { title: 'Name', dataIndex: 'assetName', key: 'assetName', width: 200, ellipsis: true, ...sortable('assetName') },
    { title: 'Category', dataIndex: 'categoryName', key: 'categoryName', width: 140, ellipsis: true, ...sortable('categoryName') },
    { title: 'Brand', dataIndex: 'brand', key: 'brand', width: 120, ellipsis: true, ...sortable('brand'), render: (v: string | null) => v ?? dash },
    { title: 'Serial Number', dataIndex: 'serialNumber', key: 'serialNumber', width: 150, ellipsis: true, ...sortable('serialNumber'), render: (v: string | null) => v ?? dash },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      ...sortable('status'),
      render: (status: string) => <Tag color={statusColor(status)}>{canonicalStatus(status)}</Tag>,
    },
    { title: 'Location', dataIndex: 'location', key: 'location', width: 150, ellipsis: true, ...sortable('location') },
    { title: 'User', dataIndex: 'user', key: 'user', width: 130, ellipsis: true, ...sortable('user'), render: (v: string | null) => v ?? dash },
    { title: 'Purchase Date', dataIndex: 'purchaseDate', key: 'purchaseDate', width: 130, ...sortable('purchaseDate'), render: formatDate },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      fixed: 'right',
      render: (_: unknown, record: Asset) => (
        <Space size="small">
          {/* Native title, not <Tooltip>: a Tooltip between Popconfirm and its Button
              stops the popup anchoring to the button, and it opens off-screen. */}
          <Button
            type="text"
            title="Edit"
            aria-label={`Edit ${record.assetCode}`}
            icon={<EditOutlined />}
            onClick={() => navigate(navConstants.editAsset(record.assetCode))}
          />
          <Popconfirm
            title="Delete this asset?"
            description="This action cannot be undone."
            placement="topRight"
            onConfirm={() => handleDelete(record.assetCode)}
            okText="Delete"
            okButtonProps={{ danger: true }}
            cancelText="Cancel"
          >
            <Button type="text" danger title="Delete" aria-label={`Delete ${record.assetCode}`} icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={{ padding: 24 }}>
      <Row justify="space-between" align="middle" gutter={[12, 12]} style={{ marginBottom: 20 }}>
        <Col>
          <Title level={4} style={{ margin: 0 }}>Assets</Title>
        </Col>
        <Col>
          <Space wrap>
            <Text type="secondary"><UserOutlined /> {user?.name}</Text>
            {isAdmin && (
              <Button icon={<AppstoreAddOutlined />} onClick={() => navigate(navConstants.addCategoryForm)}>
                Manage Categories
              </Button>
            )}
            <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate(navConstants.addAssetForm)}>
              Add Asset
            </Button>
            <Button icon={<LogoutOutlined />} onClick={logout}>Logout</Button>
          </Space>
        </Col>
      </Row>

      <Card style={{ marginBottom: 16 }} styles={{ body: { padding: '16px 20px' } }}>
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} md={8}>
            <Input
              placeholder="Search code, name, brand, location, user…"
              aria-label="Search assets"
              prefix={<SearchOutlined style={{ color: '#bbb' }} />}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              allowClear
            />
          </Col>

          <Col xs={12} md={5} lg={4}>
            <Select
              placeholder="Category"
              aria-label="Filter by category"
              style={{ width: '100%' }}
              value={filterType}
              loading={categories.loading}
              options={(categories.data ?? []).map((c) => ({ label: c.categoryName, value: c.categoryName }))}
              onChange={(v) => { setFilterType(v); setPage(1) }}
              allowClear
            />
          </Col>

          <Col xs={12} md={5} lg={4}>
            <Select
              placeholder="Status"
              aria-label="Filter by status"
              style={{ width: '100%' }}
              value={filterStatus}
              options={ASSET_STATUSES.map((s) => ({ label: <Tag color={statusColor(s)} style={{ margin: 0 }}>{s}</Tag>, value: s }))}
              onChange={(v) => { setFilterStatus(v); setPage(1) }}
              allowClear
            />
          </Col>

          <Col xs={24} md={6} lg={8}>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>Reset</Button>
          </Col>
        </Row>
      </Card>

      <Table<Asset>
        rowKey="id"
        columns={columns}
        dataSource={rows}
        loading={assets.loading}
        scroll={{ x: 1300 }}
        onChange={handleTableChange}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '50'],
          showTotal: (tot, range) => `${range[0]}–${range[1]} of ${tot} assets`,
        }}
      />
    </div>
  )
}

export default AssetListPage
