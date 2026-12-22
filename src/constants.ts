// The category group whose members are administrators. Must match
// models.AdminGroup in the API; the server enforces it, this only decides which
// screens and buttons to show.
export const ADMIN_GROUP = 'IT'

export const navConstants = {
    home: '/',
    login: '/login',
    register: '/register',
    addAssetForm: '/asset/addAssetForm',
    addCategoryForm: '/asset/addCategoryForm',
    addCatGroupForm: '/asset/addCatGroupForm',

    // Route pattern for react-router, and the matching link builder.
    editAssetRoute: '/asset/addAssetForm/:assetCode/edit',
    editAsset: (assetCode: string) => `/asset/addAssetForm/${encodeURIComponent(assetCode)}/edit`,
}
