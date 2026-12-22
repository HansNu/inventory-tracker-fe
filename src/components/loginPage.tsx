import React, { useState } from 'react'
import { Form, Input, Button, Typography, Card, message } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useNavigate, useLocation, Link, Navigate } from 'react-router-dom'
import { login } from '../api/authApi'
import { errorStatus, getErrorMessage } from '../api/errors'
import { useAuth } from '../context/useAuth'
import { navConstants } from '../constants'

const { Title, Text } = Typography

interface LoginFormValues {
  username: string
  password: string
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, login: setAuth } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  // ProtectedRoute leaves the page the user was headed for in location.state.
  const from = (location.state as { from?: { pathname: string; search?: string } } | null)?.from
  const destination = from ? `${from.pathname}${from.search ?? ''}` : navConstants.home

  if (isAuthenticated) return <Navigate to={destination} replace />

  const handleSubmit = async (values: LoginFormValues) => {
    setSubmitting(true)
    try {
      const { token, user } = await login(values.username.trim(), values.password)
      setAuth(token, user)
      message.success(`Welcome back, ${user.name}`)
      navigate(destination, { replace: true })
    } catch (err) {
      message.error(
        errorStatus(err) === 401 ? 'Incorrect username or password' : getErrorMessage(err, 'Login failed'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: 16 }}>
      <Card style={{ maxWidth: 400, width: '100%' }}>
        <Title level={4} style={{ textAlign: 'center', marginBottom: 24 }}>
          IT Asset Inventory
        </Title>
        <Form layout="vertical" onFinish={handleSubmit} autoComplete="on">
          <Form.Item name="username" label="Username" rules={[{ required: true, message: 'Username is required' }]}>
            <Input prefix={<UserOutlined />} placeholder="Username" size="large" autoComplete="username" autoFocus />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true, message: 'Password is required' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="Password" size="large" autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={submitting}>
            Log In
          </Button>
        </Form>
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Text>Don't have an account? </Text>
          <Link to={navConstants.register}>Register</Link>
        </div>
      </Card>
    </div>
  )
}

export default LoginPage
