import React, { useCallback, useEffect, useState } from 'react'
import { Form, Input, Button, Typography, Card, message, Select } from 'antd'
import { UserOutlined, LockOutlined, TeamOutlined, IdcardOutlined } from '@ant-design/icons'
import { useNavigate, Link, Navigate } from 'react-router-dom'
import { register } from '../api/authApi'
import { getCategoryGroups } from '../api/categoryApi'
import { errorStatus, getErrorMessage } from '../api/errors'
import { useAuth } from '../context/useAuth'
import { useFetch } from '../hooks/useFetch'
import { ADMIN_GROUP, navConstants } from '../constants'

const { Title, Text } = Typography

interface RegisterFormValues {
  name: string
  categoryGroup: string
  username: string
  password: string
}

const RegisterPage: React.FC = () => {
  const navigate = useNavigate()
  const { isAuthenticated, login: setAuth } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  const fetchGroups = useCallback((signal: AbortSignal) => getCategoryGroups(signal), [])
  const groups = useFetch(fetchGroups)

  useEffect(() => {
    if (groups.error) message.error(getErrorMessage(groups.error, 'Failed to load category groups'))
  }, [groups.error])

  // The administrator group is not offered: the server refuses self-registration
  // into it, and showing an option that can only fail helps nobody.
  const options = (groups.data ?? [])
    .filter((g) => g.groupName !== ADMIN_GROUP)
    .map((g) => ({ label: g.groupName, value: g.groupName }))

  if (isAuthenticated) return <Navigate to={navConstants.home} replace />

  const handleSubmit = async (values: RegisterFormValues) => {
    setSubmitting(true)
    try {
      const { token, user } = await register(
        values.name.trim(),
        values.categoryGroup,
        values.username.trim(),
        values.password,
      )
      setAuth(token, user)
      message.success('Account created')
      navigate(navConstants.home, { replace: true })
    } catch (err) {
      message.error(
        errorStatus(err) === 409 ? 'That username is already taken' : getErrorMessage(err, 'Registration failed'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: 16 }}>
      <Card style={{ maxWidth: 420, width: '100%' }}>
        <Title level={4} style={{ textAlign: 'center', marginBottom: 24 }}>
          Create Account
        </Title>
        <Form layout="vertical" onFinish={handleSubmit} autoComplete="on">
          <Form.Item
            name="name"
            label="Full Name"
            rules={[{ required: true, whitespace: true, message: 'Name is required' }, { max: 100 }]}
          >
            <Input prefix={<IdcardOutlined />} placeholder="e.g. Hafidz" size="large" autoComplete="name" />
          </Form.Item>
          <Form.Item
            name="categoryGroup"
            label="Department"
            rules={[{ required: true, message: 'Please choose your department' }]}
            extra="Administrator access is granted by an existing IT admin, not chosen here."
          >
            <Select
              placeholder="Select department"
              size="large"
              suffixIcon={<TeamOutlined />}
              loading={groups.loading}
              options={options}
            />
          </Form.Item>
          <Form.Item
            name="username"
            label="Username"
            rules={[
              { required: true, whitespace: true, message: 'Username is required' },
              { min: 3, message: 'Username must be at least 3 characters' },
              { max: 50, message: 'Username must be at most 50 characters' },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="Username" size="large" autoComplete="username" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Password"
            rules={[
              { required: true, message: 'Password is required' },
              { min: 8, message: 'Password must be at least 8 characters' },
              { max: 72, message: 'Password must be at most 72 characters' },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="At least 8 characters" size="large" autoComplete="new-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={submitting}>
            Register
          </Button>
        </Form>
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Text>Already have an account? </Text>
          <Link to={navConstants.login}>Log In</Link>
        </div>
      </Card>
    </div>
  )
}

export default RegisterPage
