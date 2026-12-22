import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'
import { Spin } from 'antd'
import { navConstants } from './constants'
import ProtectedRoute from './components/protectedRoute'
import { AuthProvider } from './context/AuthProvider'

// One chunk per screen, so the login page does not download the asset table,
// the category editor and every form before it can paint.
const AssetsPaging = lazy(() => import('./components/assetPaging'))
const AddAssetPage = lazy(() => import('./components/addAssetForm'))
const AddCategoryPage = lazy(() => import('./components/addCategoryForm'))
const AddCategoryGroupPage = lazy(() => import('./components/addCatGroupForm'))
const LoginPage = lazy(() => import('./components/loginPage'))
const RegisterPage = lazy(() => import('./components/registerPage'))

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Suspense fallback={<Spin fullscreen />}>
                    <Routes>
                        <Route path={navConstants.login} element={<LoginPage />} />
                        <Route path={navConstants.register} element={<RegisterPage />} />

                        <Route path={navConstants.home} element={<ProtectedRoute><AssetsPaging /></ProtectedRoute>} />
                        <Route path={navConstants.addAssetForm} element={<ProtectedRoute><AddAssetPage /></ProtectedRoute>} />
                        <Route path={navConstants.editAssetRoute} element={<ProtectedRoute><AddAssetPage /></ProtectedRoute>} />

                        <Route path={navConstants.addCategoryForm} element={<ProtectedRoute adminOnly><AddCategoryPage /></ProtectedRoute>} />
                        <Route path={navConstants.addCatGroupForm} element={<ProtectedRoute adminOnly><AddCategoryGroupPage /></ProtectedRoute>} />

                        <Route path="*" element={<Navigate to={navConstants.home} replace />} />
                    </Routes>
                </Suspense>
            </BrowserRouter>
        </AuthProvider>
    )
}

export default App
