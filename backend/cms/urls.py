from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AdminLoginView,
    AdminLogoutView,
    AdminMeView,
    BootstrapPublicView,
    PublicEnquiryCreateView,
    AdminCategoryViewSet,
    AdminProductViewSet,
    AdminVideoMediaViewSet,
    AdminGalleryPhotoViewSet,
    AdminSiteSettingsViewSet,
    AdminEnquiryViewSet,
)

router = DefaultRouter()
router.register('admin/categories', AdminCategoryViewSet, basename='admin-categories')
router.register('admin/products', AdminProductViewSet, basename='admin-products')
router.register('admin/videos', AdminVideoMediaViewSet, basename='admin-videos')
router.register('admin/photos', AdminGalleryPhotoViewSet, basename='admin-photos')
router.register('admin/settings', AdminSiteSettingsViewSet, basename='admin-settings')
router.register('admin/enquiries', AdminEnquiryViewSet, basename='admin-enquiries')

urlpatterns = [
    path('bootstrap/', BootstrapPublicView.as_view(), name='public-bootstrap'),
    path('enquiries/', PublicEnquiryCreateView.as_view(), name='public-enquiry-create'),
    path('admin/login/', AdminLoginView.as_view(), name='admin-login'),
    path('admin/logout/', AdminLogoutView.as_view(), name='admin-logout'),
    path('admin/me/', AdminMeView.as_view(), name='admin-me'),
    path('', include(router.urls)),
]
