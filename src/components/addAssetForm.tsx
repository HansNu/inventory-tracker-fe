import React, { useCallback, useEffect, useState } from 'react'
import { Form, Input, Select, Button, Typography, Row, Col, Card, DatePicker, message } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'
import { navConstants } from '../constants'
import type { AssetInput } from '../models/modelIndex'
import { ASSET_STATUSES, canonicalStatus } from '../models/status'
import { addAsset, getAssetByCode, updateAsset } from '../api/assetApi'
import { getCategories } from '../api/categoryApi'
import { errorStatus, getErrorMessage } from '../api/errors'
import { useFetch } from '../hooks/useFetch'

const { Title } = Typography
const { TextArea } = Input

// The form's own shape: the date is a Dayjs while it is being edited and a
// YYYY-MM-DD string only when it is sent.
interface AssetFormValues extends Omit<AssetInput, 'purchaseDate'> {
  purchaseDate?: Dayjs | null
}

const statusOptions = ASSET_STATUSES.map((s) => ({ label: s, value: s }))

const AddAssetPage: React.FC = () => {
  const navigate = useNavigate()
  const [form] = Form.useForm<AssetFormValues>()
  const [submitting, setSubmitting] = useState(false)
  const { assetCode } = useParams()
  const isEditMode = !!assetCode

  const categories = useFetch(getCategories)

  // In add mode there is nothing to load; the fetcher resolves to null.
  const fetchAsset = useCallback(
    (signal: AbortSignal) => (assetCode ? getAssetByCode(assetCode, signal) : Promise.resolve(null)),
    [assetCode],
  )
  const loaded = useFetch(fetchAsset)
  const asset = loaded.data

  useEffect(() => {
    if (categories.error) message.error(getErrorMessage(categories.error, 'Failed to load categories'))
  }, [categories.error])

  useEffect(() => {
    if (!loaded.error) return
    message.error(errorStatus(loaded.error) === 404 ? 'That asset no longer exists' : getErrorMessage(loaded.error, 'Failed to load asset'))
    navigate(navConstants.home, { replace: true })
  }, [loaded.error, navigate])

  useEffect(() => {
    if (!asset) return
    form.setFieldsValue({
      assetCode: asset.assetCode,
      assetName: asset.assetName,
      categoryId: asset.categoryId,
      brand: asset.brand,
      serialNumber: asset.serialNumber,
      // Older rows hold "active"; map onto the dropdown's "Active" so the field
      // shows the real value instead of an empty box.
      status: canonicalStatus(asset.status),
      location: asset.location,
      user: asset.user,
      // Date part only — see formatDate in assetPaging for why.
      purchaseDate: asset.purchaseDate ? dayjs(asset.purchaseDate.slice(0, 10)) : null,
      description: asset.description,
    })
  }, [asset, form])

  const handleSubmit = async (values: AssetFormValues) => {
    setSubmitting(true)
    try {
      const payload: AssetInput = {
        ...values,
        purchaseDate: values.purchaseDate ? values.purchaseDate.format('YYYY-MM-DD') : null,
      }
      if (isEditMode) {
        if (!asset) throw new Error('Asset has not finished loading')
        await updateAsset(asset.id, payload)
      } else {
        await addAsset(payload)
      }
      message.success(isEditMode ? 'Asset updated' : 'Asset added')
      navigate(navConstants.home)
    } catch (err) {
      message.error(
        errorStatus(err) === 409
          ? 'An asset with that code already exists'
          : getErrorMessage(err, isEditMode ? 'Failed to update asset' : 'Failed to add asset'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <Row align="middle" style={{ marginBottom: 20 }} gutter={12}>
        <Col>
          <Button type="text" aria-label="Back to assets" icon={<ArrowLeftOutlined />} onClick={() => navigate(navConstants.home)} />
        </Col>
        <Col>
          <Title level={4} style={{ margin: 0 }}>{isEditMode ? 'Edit Asset' : 'Add Asset'}</Title>
        </Col>
      </Row>

      <Card loading={isEditMode && loaded.loading && !asset}>
        <Form form={form} layout="vertical" onFinish={handleSubmit} requiredMark="optional" initialValues={{ status: 'Active' }}>
          <Row gutter={[16, 0]}>
            <Col xs={24} sm={12} md={8}>
              <Form.Item
                label="Asset Code"
                name="assetCode"
                rules={[{ required: true, whitespace: true, message: 'Asset code is required' }, { max: 50 }]}
              >
                <Input placeholder="e.g. AST-0001" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                label="Asset Name"
                name="assetName"
                rules={[{ required: true, whitespace: true, message: 'Asset name is required' }, { max: 200 }]}
              >
                <Input placeholder="e.g. MacBook Pro 14" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item label="Asset Category" name="categoryId" rules={[{ required: true, message: 'Category is required' }]}>
                <Select
                  placeholder="Select category"
                  loading={categories.loading}
                  showSearch
                  optionFilterProp="label"
                  options={(categories.data ?? []).map((c) => ({ label: c.categoryName, value: c.id }))}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item label="Brand" name="brand" rules={[{ max: 100 }]}>
                <Input placeholder="e.g. Apple" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item label="Serial Number" name="serialNumber" rules={[{ max: 100 }]}>
                <Input placeholder="e.g. C02XL0LFJGH5" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item label="Status" name="status" rules={[{ required: true, message: 'Status is required' }]}>
                <Select placeholder="Select status" options={statusOptions} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item
                label="Location"
                name="location"
                rules={[{ required: true, whitespace: true, message: 'Location is required' }, { max: 200 }]}
              >
                <Input placeholder="e.g. HQ - Floor 3" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item label="Assigned User" name="user" rules={[{ max: 100 }]}>
                <Input placeholder="e.g. John Doe" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8}>
              <Form.Item label="Purchase Date" name="purchaseDate">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item label="Description" name="description" rules={[{ max: 2000 }]}>
                <TextArea rows={3} placeholder="Any additional notes about this asset…" />
              </Form.Item>
            </Col>
          </Row>

          <Row justify="end" gutter={8}>
            <Col>
              <Button onClick={() => navigate(navConstants.home)}>Cancel</Button>
            </Col>
            <Col>
              <Button type="primary" htmlType="submit" loading={submitting} disabled={isEditMode && !asset}>
                {isEditMode ? 'Update Asset' : 'Save Asset'}
              </Button>
            </Col>
          </Row>
        </Form>
      </Card>
    </div>
  )
}

export default AddAssetPage
