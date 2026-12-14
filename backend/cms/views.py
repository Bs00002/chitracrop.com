from django.contrib.auth import authenticate
from rest_framework import viewsets, permissions, status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .models import Category, Product, VideoMedia, GalleryPhoto, SiteSettings, Enquiry
from .serializers import (
    CategorySerializer,
    ProductSerializer,
    VideoMediaSerializer,
    GalleryPhotoSerializer,
    SiteSettingsSerializer,
    EnquirySerializer,
)


class AdminLoginView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'login'

    def post(self, request):
        username = (request.data.get('username') or '').strip()
        password = request.data.get('password') or ''
        user = authenticate(request, username=username, password=password)
        if not user or not user.is_active or not user.is_staff:
            return Response(
                {'detail': 'Invalid admin credentials.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        token, _ = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'username': user.username,
            'is_superuser': user.is_superuser,
        })


class AdminLogoutView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request):
        if request.auth:
            request.auth.delete()
        return Response({'detail': 'Logged out securely.'})


class AdminMeView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        return Response({
            'username': request.user.username,
            'is_staff': request.user.is_staff,
            'is_superuser': request.user.is_superuser,
        })


class BootstrapPublicView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        cats = Category.objects.filter(is_active=True)
        prods = Product.objects.filter(is_active=True).select_related('category')
        videos = VideoMedia.objects.filter(is_active=True)
        photos = GalleryPhoto.objects.filter(is_active=True)
        settings_obj = SiteSettings.objects.first()

        ctx = {'request': request}
        return Response({
            'categories': CategorySerializer(cats, many=True, context=ctx).data,
            'products': ProductSerializer(prods, many=True, context=ctx).data,
            'videos': VideoMediaSerializer(videos, many=True, context=ctx).data,
            'photos': GalleryPhotoSerializer(photos, many=True, context=ctx).data,
            'settings': SiteSettingsSerializer(settings_obj).data if settings_obj else None,
        })


class PublicEnquiryCreateView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        data = request.data.copy()
        data['status'] = 'new'
        serializer = EnquirySerializer(data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class AdminCategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAdminUser]


class AdminProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related('category').all()
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class AdminVideoMediaViewSet(viewsets.ModelViewSet):
    queryset = VideoMedia.objects.all()
    serializer_class = VideoMediaSerializer
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class AdminGalleryPhotoViewSet(viewsets.ModelViewSet):
    queryset = GalleryPhoto.objects.all()
    serializer_class = GalleryPhotoSerializer
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class AdminSiteSettingsViewSet(viewsets.ModelViewSet):
    queryset = SiteSettings.objects.all()
    serializer_class = SiteSettingsSerializer
    permission_classes = [permissions.IsAdminUser]

    @action(detail=False, methods=['get', 'put', 'patch'])
    def current(self, request):
        obj, _ = SiteSettings.objects.get_or_create(pk=1)
        if request.method == 'GET':
            return Response(SiteSettingsSerializer(obj).data)
        serializer = SiteSettingsSerializer(obj, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class AdminEnquiryViewSet(viewsets.ModelViewSet):
    queryset = Enquiry.objects.all()
    serializer_class = EnquirySerializer
    permission_classes = [permissions.IsAdminUser]
