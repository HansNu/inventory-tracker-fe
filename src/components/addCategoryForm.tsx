import React, { useEffect, useMemo, useState } from 'react'
import { Table, Input, Select, Button, Typography, Row, Col, Card, Space, Popconfirm, message, Divider } from 'antd'
import { ArrowLeftOutlined, SearchOutlined, ReloadOutlined, PlusOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { useNavigate } from 'react-router-dom'
import { navConstants } from '../constants'
import type { CategoryRow } from '../models/modelIndex'
import { addCategory, deleteCategory, getCategories, getCategoryGroups } from '../api/categoryApi'
import { errorStatus, getErrorMessage } from '../api/errors'
import { useFetch } from '../hooks/useFetch'

const { Title } = Typography

const CategoryListPage: React.FC = () => {
  const navigate = useNavigate()
  const categories = useFetch(getCategories)
  const groups = useFetch(getCategoryGroups)

  // Rows the user has added but not yet saved. Kept apart from the server's list
  // so a reload cannot wipe them, and a failed save leaves them in place.
  const [drafts, setDrafts] = useState<CategoryRow[]>([])
  const [savingKey, setSavingKey] = useState<string>()
  const [searchInput, setSearchInput] = useState('')
  const [filterGroup, setFilterGroup] = useState<string>()

  useEffect(() => {
    if (categories.error) message.error(getErrorMessage(categories.error, 'Failed to load categories'))
  }, [categories.error])
  useEffect(() => {
    if (groups.error) message.error(getErrorMessage(groups.error, 'Failed to load category groups'))
  }, [groups.error])

  const saved: CategoryRow[] = useMemo(
    () => (categories.data ?? []).map((c) => ({ key: `c-${c.id}`, id: c.id, categoryName: c.categoryName, categoryGroup: c.categoryGroup })),
    [categories.data],
  )

  const groupOptions = (groups.data ?? []).map((g) => ({ label: g.groupName, value: g.groupName }))

  const handleAddRow = () =>
    setDrafts((prev) => [...prev, { key: `d-${crypto.randomUUID()}`, categoryName: '', categoryGroup: '', isNew: true }])

  const updateDraft = (key: string, field: 'categoryName' | 'categoryGroup', value: string) =>
    setDrafts((prev) => prev.map((r) => (r.key === key ? { ...r, [field]: value } : r)))

  const cancelDraft = (key: string) => setDrafts((prev) => prev.filter((r) => r.key !== key))

  const saveDraft = async (row: CategoryRow) => {
    const name = row.categoryName.trim()
    if (!name || !row.categoryGroup) {
      message.warning('Please complete both fields.')
      return
    }
    setSavingKey(row.key)
    try {
      await addCategory(name, row.categoryGroup)
      message.success('Category added.')
      cancelDraft(row.key)
      categories.reload()
    } catch (err) {
      message.error(getErrorMessage(err, 'Failed to add category'))
    } finally {
      setSavingKey(undefined)
    }
  }

  // Waits for the server before touching the table. Removing the row first and
  // announcing success regardless meant a refused delete (a category that still
  // has assets) looked like it had worked until the next reload.
  const handleDelete = async (row: CategoryRow) => {
    if (row.id === undefined) return
    try {
      await deleteCategory(row.id)
      message.success('Category deleted')
      categories.reload()
    } catch (err) {
      message.error(
        errorStatus(err) === 409
          ? `"${row.categoryName}" is still used by assets. Reassign or delete them first.`
          : getErrorMessage(err, 'Failed to delete category'),
      )
    }
  }

  const needle = searchInput.trim().toLowerCase()
  const visible = [
    ...saved.filter(
      (x) =>
        (!needle || x.categoryName.toLowerCase().includes(needle) || x.categoryGroup.toLowerCase().includes(needle)) &&
        (!filterGroup || x.categoryGroup === filterGroup),
    ),
    ...drafts, // never filtered out while being typed
  ]

  const columns: ColumnsType<CategoryRow> = [
    {
      title: 'Category Name',
      key: 'categoryName',
      render: (_, record) =>
        record.isNew ? (
          <Input
            autoFocus
            aria-label="New category name"
            value={record.categoryName}
            maxLength={100}
            onChange={(e) => updateDraft(record.key, 'categoryName', e.target.value)}
            onPressEnter={() => saveDraft(record)}
          />
        ) : (
          record.categoryName
        ),
    },
    {
      title: 'Category Group',
      key: 'categoryGroup',
      render: (_, record) =>
        record.isNew ? (
          <Select
            aria-label="New category group"
            placeholder="Select group"
            style={{ width: '100%' }}
            value={record.categoryGroup || undefined}
            options={groupOptions}
            loading={groups.loading}
            onChange={(v) => updateDraft(record.key, 'categoryGroup', v)}
          />
        ) : (
          record.categoryGroup
        ),
    },
    {
      title: 'Action',
      key: 'action',
      width: 180,
      render: (_, record) =>
        record.isNew ? (
          <Space>
            <Button type="link" loading={savingKey === record.key} onClick={() => saveDraft(record)}>Save</Button>
            <Button type="link" danger onClick={() => cancelDraft(record.key)}>Cancel</Button>
          </Space>
        ) : (
          <Popconfirm title="Delete category?" okText="Delete" okButtonProps={{ danger: true }} onConfirm={() => handleDelete(record)}>
            <Button danger type="link">Delete</Button>
          </Popconfirm>
        ),
    },
  ]

  return (
    <div style={{ padding: 24 }}>
      <Row align="middle" gutter={12} style={{ marginBottom: 20 }}>
        <Col>
          <Button type="text" aria-label="Back to assets" icon={<ArrowLeftOutlined />} onClick={() => navigate(navConstants.home)} />
        </Col>
        <Col>
          <Title level={4} style={{ margin: 0 }}>Asset Categories</Title>
        </Col>
      </Row>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[12, 12]}>
          <Col xs={24} md={8}>
            <Input
              allowClear
              aria-label="Search categories"
              value={searchInput}
              prefix={<SearchOutlined />}
              placeholder="Search..."
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </Col>

          <Col xs={24} md={8}>
            <Select
              allowClear
              aria-label="Filter by category group"
              style={{ width: '100%' }}
              placeholder="Category Group"
              value={filterGroup}
              options={groupOptions}
              onChange={(v) => setFilterGroup(v)}
              // popupRender appends content below the option list. The button uses
              // onMouseDown because the Select closes on blur before a click lands.
              popupRender={(menu) => (
                <>
                  {menu}
                  <Divider style={{ margin: '8px 0' }} />
                  <Button
                    type="text"
                    block
                    icon={<PlusOutlined />}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => navigate(navConstants.addCatGroupForm)}
                  >
                    Add Category Group
                  </Button>
                </>
              )}
            />
          </Col>

          <Col>
            <Button icon={<ReloadOutlined />} onClick={() => { setSearchInput(''); setFilterGroup(undefined) }}>
              Reset
            </Button>
          </Col>
        </Row>
      </Card>

      <Table<CategoryRow>
        rowKey="key"
        columns={columns}
        dataSource={visible}
        loading={categories.loading}
        pagination={{ pageSize: 10, hideOnSinglePage: true }}
      />

      <div style={{ marginTop: 16 }}>
        <Button type="dashed" icon={<PlusOutlined />} onClick={handleAddRow}>Add Row</Button>
      </div>
    </div>
  )
}

export default CategoryListPage
