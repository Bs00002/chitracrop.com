from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    AdminActivityLogViewSet,
    AdminArticleViewSet,
    AdminCategoryViewSet,
    AdminChangePasswordView,
    AdminCropProfileViewSet,
    AdminDashboardStatsView,
    AdminEnquiryViewSet,
    AdminFaqView,
    AdminGalleryPhotoViewSet,
    AdminLoginView,
    AdminLogoutView,
    AdminMediaLibraryView,
    AdminMeView,
    AdminProductViewSet,
    AdminSiteSettingsViewSet,
    AdminUserViewSet,
    AdminVideoMediaViewSet,
    AdminWebsiteContentViewSet,
    BootstrapPublicView,
    PublicEnquiryCreateView,
)

router = DefaultRouter()
router.register('admin/categories', AdminCategoryViewSet, basename='admin-categories')
router.register('admin/products', AdminProductViewSet, basename='admin-products')
router.register('admin/videos', AdminVideoMediaViewSet, basename='admin-videos')
router.register('admin/photos', AdminGalleryPhotoViewSet, basename='admin-photos')
router.register('admin/articles', AdminArticleViewSet, basename='admin-articles')
router.register('admin/crops', AdminCropProfileViewSet, basename='admin-crops')
router.register('admin/content', AdminWebsiteContentViewSet, basename='admin-content')
router.register('admin/settings', AdminSiteSettingsViewSet, basename='admin-settings')
router.register('admin/enquiries', AdminEnquiryViewSet, basename='admin-enquiries')
router.register('admin/users', AdminUserViewSet, basename='admin-users')
router.register('admin/activity-logs', AdminActivityLogViewSet, basename='admin-activity-logs')

urlpatterns = [
    path('bootstrap/', BootstrapPublicView.as_view(), name='public-bootstrap'),
    path('enquiries/', PublicEnquiryCreateView.as_view(), name='public-enquiry-create'),
    path('admin/login/', AdminLoginView.as_view(), name='admin-login'),
    path('admin/logout/', AdminLogoutView.as_view(), name='admin-logout'),
    path('admin/me/', AdminMeView.as_view(), name='admin-me'),
    path('admin/change-password/', AdminChangePasswordView.as_view(), name='admin-change-password'),
    path('admin/stats/', AdminDashboardStatsView.as_view(), name='admin-stats'),
    path('admin/faqs/', AdminFaqView.as_view(), name='admin-faqs'),
    path('admin/media-library/', AdminMediaLibraryView.as_view(), name='admin-media-library'),
    path('', include(router.urls)),
]
