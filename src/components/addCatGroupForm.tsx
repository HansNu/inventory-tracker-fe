import React, { useState } from 'react'
import { Form, Input, Button, Typography, Card, message } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { navConstants } from '../constants'
import { addCategoryGroup } from '../api/categoryApi'
import { errorStatus, getErrorMessage } from '../api/errors'

const { Title } = Typography

const AddCategoryGroupPage: React.FC = () => {
  const navigate = useNavigate()
  const [form] = Form.useForm<{ groupName: string }>()
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (values: { groupName: string }) => {
    setSubmitting(true)
    try {
      await addCategoryGroup(values.groupName.trim())
      message.success('Category group added successfully')
      navigate(navConstants.addCategoryForm)
    } catch (err) {
      message.error(
        errorStatus(err) === 409 ? 'That category group already exists' : getErrorMessage(err, 'Failed to add category group'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: 16 }}>
      <Card style={{ maxWidth: 600, width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
          <Button
            type="text"
            aria-label="Back to categories"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(navConstants.addCategoryForm)}
            style={{ marginRight: 8 }}
          />
          <Title level={4} style={{ margin: 0 }}>Add Category Group</Title>
        </div>

        <Form form={form} layout="vertical" onFinish={handleSubmit} requiredMark="optional">
          <Form.Item
            label="Group Name"
            name="groupName"
            rules={[{ required: true, whitespace: true, message: 'Group name is required' }, { max: 100 }]}
          >
            <Input placeholder="Enter category group name" size="large" autoFocus />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
            <Button onClick={() => navigate(navConstants.addCategoryForm)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>Add Group</Button>
          </div>
        </Form>
      </Card>
    </div>
  )
}

export default AddCategoryGroupPage
