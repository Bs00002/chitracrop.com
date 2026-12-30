from django.contrib.auth import authenticate, get_user_model
from django.db.models import Count
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .import_export import (
    commit_import_rows,
    export_products_response,
    preview_import_rows,
    template_response,
)
from .models import (
    AdminActivityLog,
    AdminSecurity,
    Article,
    Category,
    CropProfile,
    Enquiry,
    GalleryPhoto,
    Product,
    ProductImage,
    SiteSettings,
    VideoMedia,
    WebsiteContent,
)
from .serializers import (
    AdminActivityLogSerializer,
    AdminUserSerializer,
    ArticleSerializer,
    CategorySerializer,
    CropProfileSerializer,
    EnquirySerializer,
    GalleryPhotoSerializer,
    ProductImageSerializer,
    ProductSerializer,
    SiteSettingsSerializer,
    VideoMediaSerializer,
    WebsiteContentSerializer,
)


def get_user_role(user):
    if not user or not user.is_authenticated or not user.is_staff:
        return None
    if user.is_superuser:
        return 'super_admin'
    sec = getattr(user, 'admin_security', None)
    return sec.role if sec else 'super_admin'


def log_activity(user, action_name, module, object_repr='', details=''):
    if not user or not user.is_authenticated:
        return
    AdminActivityLog.objects.create(
        user=user,
        username=user.username,
        action=action_name,
        module=module,
        object_repr=str(object_repr)[:220],
        details=str(details)[:500],
    )


class IsSuperAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
            and get_user_role(request.user) == 'super_admin'
        )


class IsCatalogEditorOrSuper(permissions.BasePermission):
    def has_permission(self, request, view):
        role = get_user_role(request.user)
        if role in ('super_admin', 'catalog_editor'):
            return True
        if role == 'enquiry_manager' and request.method in permissions.SAFE_METHODS:
            return True
        return False


class IsEnquiryManagerOrSuper(permissions.BasePermission):
    def has_permission(self, request, view):
        role = get_user_role(request.user)
        return role in ('super_admin', 'enquiry_manager', 'catalog_editor')


class ActivityLoggingMixin:
    activity_module = 'Item'

    def perform_create(self, serializer):
        obj = serializer.save()
        log_activity(self.request.user, 'CREATE', self.activity_module, str(obj))

    def perform_update(self, serializer):
        obj = serializer.save()
        log_activity(self.request.user, 'UPDATE', self.activity_module, str(obj))

    def perform_destroy(self, instance):
        name = str(instance)
        instance.delete()
        log_activity(self.request.user, 'DELETE', self.activity_module, name)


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
        sec = getattr(user, 'admin_security', None)
        role = get_user_role(user)
        log_activity(user, 'LOGIN', 'Auth', user.username)
        return Response({
            'token': token.key,
            'username': user.username,
            'is_superuser': user.is_superuser,
            'role': role,
            'must_change_password': bool(sec.must_change_password) if sec else False,
        })


class AdminLogoutView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request):
        log_activity(request.user, 'LOGOUT', 'Auth', request.user.username)
        if request.auth:
            request.auth.delete()
        return Response({'detail': 'Logged out securely.'})


class AdminMeView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        sec = getattr(request.user, 'admin_security', None)
        return Response({
            'username': request.user.username,
            'is_staff': request.user.is_staff,
            'is_superuser': request.user.is_superuser,
            'role': get_user_role(request.user),
            'must_change_password': bool(sec.must_change_password) if sec else False,
        })


class AdminChangePasswordView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request):
        current_password = request.data.get('current_password') or ''
        new_password = request.data.get('new_password') or ''
        if not request.user.check_password(current_password):
            return Response({'detail': 'Current password is incorrect.'}, status=status.HTTP_400_BAD_REQUEST)
        if len(new_password) < 10:
            return Response({'detail': 'New password must be at least 10 characters.'}, status=status.HTTP_400_BAD_REQUEST)
        if new_password == current_password:
            return Response({'detail': 'New password must differ from current password.'}, status=status.HTTP_400_BAD_REQUEST)

        request.user.set_password(new_password)
        request.user.save()
        sec, _ = AdminSecurity.objects.get_or_create(user=request.user)
        sec.must_change_password = False
        sec.password_changed_at = timezone.now()
        sec.save()

        Token.objects.filter(user=request.user).delete()
        new_token = Token.objects.create(user=request.user)
        log_activity(request.user, 'PASSWORD_CHANGE', 'Auth', request.user.username)
        return Response({
            'detail': 'Password updated successfully.',
            'token': new_token.key,
            'must_change_password': False,
        })


class BootstrapPublicView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        cats = Category.objects.filter(is_active=True)
        prods = Product.objects.filter(is_active=True).select_related('category').prefetch_related('extra_images')
        videos = VideoMedia.objects.filter(is_active=True)
        photos = GalleryPhoto.objects.filter(is_active=True)
        articles = Article.objects.filter(is_published=True)
        crops = CropProfile.objects.filter(is_active=True)
        contents = WebsiteContent.objects.filter(is_active=True)
        settings_obj = SiteSettings.objects.first()

        ctx = {'request': request}
        content_map = {c.section_key: WebsiteContentSerializer(c).data for c in contents}
        return Response({
            'categories': CategorySerializer(cats, many=True, context=ctx).data,
            'products': ProductSerializer(prods, many=True, context=ctx).data,
            'videos': VideoMediaSerializer(videos, many=True, context=ctx).data,
            'photos': GalleryPhotoSerializer(photos, many=True, context=ctx).data,
            'articles': ArticleSerializer(articles, many=True, context=ctx).data,
            'crops': CropProfileSerializer(crops, many=True).data,
            'content': content_map,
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


class AdminDashboardStatsView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        products_qs = Product.objects.select_related('category')
        total_faqs = sum(len(p.faqs or []) for p in Product.objects.only('faqs'))
        by_cat = list(
            Category.objects.annotate(count=Count('products')).values('code', 'short_name', 'count', 'accent')
        )
        enq_by_status = {
            row['status']: row['count']
            for row in Enquiry.objects.values('status').annotate(count=Count('id'))
        }
        recent_products = ProductSerializer(
            products_qs.order_by('-created_at')[:5], many=True, context={'request': request}
        ).data
        latest_enquiries = EnquirySerializer(Enquiry.objects.all()[:5], many=True).data
        recent_activities = AdminActivityLogSerializer(AdminActivityLog.objects.all()[:10], many=True).data

        return Response({
            'counts': {
                'products': products_qs.count(),
                'categories': Category.objects.count(),
                'gallery_photos': GalleryPhoto.objects.count(),
                'videos': VideoMedia.objects.count(),
                'enquiries': Enquiry.objects.count(),
                'faqs': total_faqs,
                'articles': Article.objects.count(),
                'crops': CropProfile.objects.count(),
            },
            'products_by_category': by_cat,
            'enquiries_by_status': enq_by_status,
            'recent_products': recent_products,
            'latest_enquiries': latest_enquiries,
            'recent_activities': recent_activities,
        })


class AdminCategoryViewSet(ActivityLoggingMixin, viewsets.ModelViewSet):
    activity_module = 'Category'
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsCatalogEditorOrSuper]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class AdminProductViewSet(ActivityLoggingMixin, viewsets.ModelViewSet):
    activity_module = 'Product'
    queryset = Product.objects.select_related('category').prefetch_related('extra_images').all()
    serializer_class = ProductSerializer
    permission_classes = [IsCatalogEditorOrSuper]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    @action(detail=True, methods=['post'], url_path='upload-images')
    def upload_images(self, request, pk=None):
        product = self.get_object()
        files = request.FILES.getlist('images')
        if not files:
            return Response({'detail': 'No images provided.'}, status=status.HTTP_400_BAD_REQUEST)
        created = []
        base_order = product.extra_images.count()
        for idx, f in enumerate(files):
            img_obj = ProductImage.objects.create(
                product=product,
                image=f,
                alt_text=f'{product.name} - Chitra Crop Science',
                order=base_order + idx,
            )
            created.append(ProductImageSerializer(img_obj, context={'request': request}).data)
        log_activity(request.user, 'UPLOAD_IMAGES', 'Product', product.name, f'{len(created)} image(s)')
        return Response({'uploaded': created}, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['delete'], url_path='delete-image/(?P<image_id>[0-9]+)')
    def delete_image(self, request, pk=None, image_id=None):
        product = self.get_object()
        img_obj = ProductImage.objects.filter(product=product, id=image_id).first()
        if not img_obj:
            return Response({'detail': 'Image not found.'}, status=status.HTTP_404_NOT_FOUND)
        img_obj.delete()
        log_activity(request.user, 'DELETE_IMAGE', 'Product', product.name, f'Image #{image_id}')
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=['post'], url_path='duplicate')
    def duplicate(self, request, pk=None):
        orig = self.get_object()
        base_sku = f'{orig.sku or f"CCS-{orig.id:04d}"}-COPY'
        sku = base_sku
        n = 2
        while Product.objects.filter(sku__iexact=sku).exists():
            sku = f'{base_sku}-{n}'
            n += 1
        base_slug = f'{orig.slug}-copy'
        slug = base_slug
        n = 2
        while Product.objects.filter(slug=slug).exists():
            slug = f'{base_slug}-{n}'
            n += 1
        clone = Product.objects.create(
            category=orig.category,
            name=f'{orig.name} (Copy)',
            sku=sku,
            slug=slug,
            brand=orig.brand,
            subcategory=orig.subcategory,
            status='draft',
            featured=False,
            image=orig.image,
            image_url=orig.image_url,
            technical_name=orig.technical_name,
            active_ingredient=orig.active_ingredient,
            composition=orig.composition,
            formulation=orig.formulation,
            concentration=orig.concentration,
            technical_grade=orig.technical_grade,
            physical_appearance=orig.physical_appearance,
            mode_of_action=orig.mode_of_action,
            product_type=orig.product_type,
            overview=orig.overview,
            description=orig.description,
            usage_instructions=orig.usage_instructions,
            application_method=orig.application_method,
            application_frequency=orig.application_frequency,
            dose=orig.dose,
            compatibility=orig.compatibility,
            precautions=orig.precautions,
            storage_instructions=orig.storage_instructions,
            shelf_life=orig.shelf_life,
            packaging_type=orig.packaging_type,
            unit_of_measurement=orig.unit_of_measurement,
            pack_sizes=list(orig.pack_sizes or []),
            target_crops=list(orig.target_crops or []),
            target_pests=list(orig.target_pests or []),
            key_features=list(orig.key_features or []),
            key_benefits=list(orig.key_benefits or []),
            custom_specs=list(orig.custom_specs or []),
            faqs=list(orig.faqs or []),
            seo_title=orig.seo_title,
            seo_description=orig.seo_description,
            focus_keyword=orig.focus_keyword,
            secondary_keywords=orig.secondary_keywords,
            image_alt=orig.image_alt,
            og_title=orig.og_title,
            og_description=orig.og_description,
        )
        log_activity(request.user, 'DUPLICATE', 'Product', clone.name, f'From #{orig.id}')
        return Response(ProductSerializer(clone, context={'request': request}).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'], url_path='bulk-action')
    def bulk_action(self, request):
        ids = request.data.get('ids') or []
        action_type = (request.data.get('action') or '').strip()
        if not ids:
            return Response({'detail': 'No products selected.'}, status=status.HTTP_400_BAD_REQUEST)
        qs = Product.objects.filter(id__in=ids)
        count = qs.count()
        if action_type == 'activate':
            qs.update(status='active', is_active=True)
        elif action_type == 'deactivate':
            qs.update(status='inactive', is_active=False)
        elif action_type == 'draft':
            qs.update(status='draft', is_active=False)
        elif action_type == 'set_category':
            cat_id = request.data.get('category_id')
            cat = Category.objects.filter(id=cat_id).first()
            if not cat:
                return Response({'detail': 'Valid category_id is required.'}, status=status.HTTP_400_BAD_REQUEST)
            qs.update(category=cat)
        else:
            return Response({'detail': 'Unsupported bulk action.'}, status=status.HTTP_400_BAD_REQUEST)
        log_activity(request.user, f'BULK_{action_type.upper()}', 'Product', f'{count} products')
        return Response({'updated': count})

    @action(detail=False, methods=['get'], url_path='export')
    def export_data(self, request):
        fmt = (request.query_params.get('file_format') or request.query_params.get('format') or 'csv').lower()
        scope = (request.query_params.get('scope') or 'all').lower()
        qs = Product.objects.select_related('category').order_by('id')

        if scope == 'selected':
            ids_raw = request.query_params.get('ids', '')
            ids = [int(x) for x in ids_raw.split(',') if x.strip().isdigit()]
            qs = qs.filter(id__in=ids)
        elif scope == 'category':
            cat_id = request.query_params.get('category')
            if cat_id:
                qs = qs.filter(category_id=cat_id)
        elif scope == 'brand':
            brand = (request.query_params.get('brand') or '').strip()
            if brand:
                qs = qs.filter(brand__iexact=brand)
        elif scope == 'active':
            qs = qs.filter(status='active')
        elif scope == 'inactive':
            qs = qs.filter(status__in=['inactive', 'draft'])

        log_activity(request.user, 'EXPORT', 'Product', f'{qs.count()} products ({fmt})')
        return export_products_response(qs, fmt=fmt)

    @action(detail=False, methods=['get'], url_path='import-template')
    def import_template(self, request):
        fmt = (request.query_params.get('file_format') or request.query_params.get('format') or 'csv').lower()
        return template_response(fmt=fmt)

    @action(detail=False, methods=['post'], url_path='import-preview')
    def import_preview(self, request):
        uploaded = request.FILES.get('file')
        if not uploaded:
            return Response({'detail': 'Please select a CSV or Excel (.xlsx) file.'}, status=status.HTTP_400_BAD_REQUEST)
        preview = preview_import_rows(uploaded)
        return Response(preview)

    @action(detail=False, methods=['post'], url_path='import-confirm')
    def import_confirm(self, request):
        rows = request.data.get('rows') or []
        update_existing = bool(request.data.get('update_existing', False))
        if not rows:
            return Response({'detail': 'No validated rows provided.'}, status=status.HTTP_400_BAD_REQUEST)
        summary = commit_import_rows(rows, update_existing=update_existing)
        log_activity(
            request.user,
            'IMPORT',
            'Product',
            f"Created {summary['created']}, Updated {summary['updated']}, Skipped {summary['skipped']}",
        )
        return Response(summary, status=status.HTTP_200_OK)


class AdminVideoMediaViewSet(ActivityLoggingMixin, viewsets.ModelViewSet):
    activity_module = 'Video'
    queryset = VideoMedia.objects.all()
    serializer_class = VideoMediaSerializer
    permission_classes = [IsCatalogEditorOrSuper]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class AdminGalleryPhotoViewSet(ActivityLoggingMixin, viewsets.ModelViewSet):
    activity_module = 'GalleryPhoto'
    queryset = GalleryPhoto.objects.all()
    serializer_class = GalleryPhotoSerializer
    permission_classes = [IsCatalogEditorOrSuper]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    @action(detail=False, methods=['post'], url_path='bulk-upload')
    def bulk_upload(self, request):
        files = request.FILES.getlist('images')
        category = request.data.get('category', 'Social Creative')
        if not files:
            return Response({'detail': 'No image files uploaded.'}, status=status.HTTP_400_BAD_REQUEST)
        created = []
        base_order = GalleryPhoto.objects.count()
        for idx, f in enumerate(files):
            title = request.data.get('title_en') or f.name.rsplit('.', 1)[0].replace('-', ' ').replace('_', ' ').title()
            photo = GalleryPhoto.objects.create(
                title_en=title[:200],
                category=category,
                image_file=f,
                order=base_order + idx,
            )
            created.append(GalleryPhotoSerializer(photo, context={'request': request}).data)
        log_activity(request.user, 'BULK_UPLOAD', 'GalleryPhoto', f'{len(created)} photos', category)
        return Response({'uploaded': created}, status=status.HTTP_201_CREATED)


class AdminArticleViewSet(ActivityLoggingMixin, viewsets.ModelViewSet):
    activity_module = 'Article'
    queryset = Article.objects.all()
    serializer_class = ArticleSerializer
    permission_classes = [IsCatalogEditorOrSuper]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class AdminCropProfileViewSet(ActivityLoggingMixin, viewsets.ModelViewSet):
    activity_module = 'CropProfile'
    queryset = CropProfile.objects.all()
    serializer_class = CropProfileSerializer
    permission_classes = [IsCatalogEditorOrSuper]


class AdminWebsiteContentViewSet(ActivityLoggingMixin, viewsets.ModelViewSet):
    activity_module = 'WebsiteContent'
    queryset = WebsiteContent.objects.all()
    serializer_class = WebsiteContentSerializer
    permission_classes = [IsCatalogEditorOrSuper]


class AdminSiteSettingsViewSet(ActivityLoggingMixin, viewsets.ModelViewSet):
    activity_module = 'SiteSettings'
    queryset = SiteSettings.objects.all()
    serializer_class = SiteSettingsSerializer
    permission_classes = [IsCatalogEditorOrSuper]

    @action(detail=False, methods=['get', 'put', 'patch'])
    def current(self, request):
        obj, _ = SiteSettings.objects.get_or_create(id=1)
        if request.method == 'GET':
            return Response(self.get_serializer(obj).data)
        serializer = self.get_serializer(obj, data=request.data, partial=(request.method == 'PATCH'))
        serializer.is_valid(raise_exception=True)
        serializer.save()
        log_activity(request.user, 'UPDATE', 'SiteSettings', obj.company_name)
        return Response(serializer.data)


class AdminEnquiryViewSet(ActivityLoggingMixin, viewsets.ModelViewSet):
    activity_module = 'Enquiry'
    queryset = Enquiry.objects.all()
    serializer_class = EnquirySerializer
    permission_classes = [IsEnquiryManagerOrSuper]


class AdminFaqView(APIView):
    permission_classes = [IsCatalogEditorOrSuper]

    def get(self, request):
        q = (request.query_params.get('q') or '').strip().lower()
        items = []
        for p in Product.objects.only('id', 'name', 'slug', 'faqs').order_by('name'):
            for idx, faq in enumerate(p.faqs or []):
                question = faq.get('question') or faq.get('q') or ''
                answer = faq.get('answer') or faq.get('a') or ''
                if q and q not in p.name.lower() and q not in question.lower() and q not in answer.lower():
                    continue
                items.append({
                    'product_id': p.id,
                    'product_name': p.name,
                    'product_slug': p.slug,
                    'faq_index': idx,
                    'question': question,
                    'answer': answer,
                })
        return Response({'total': len(items), 'results': items})

    def post(self, request):
        product_id = request.data.get('product_id')
        action_type = request.data.get('action', 'add')  # add | update | delete
        faq_index = request.data.get('faq_index')
        question = (request.data.get('question') or '').strip()
        answer = (request.data.get('answer') or '').strip()

        product = Product.objects.filter(id=product_id).first()
        if not product:
            return Response({'detail': 'Product not found.'}, status=status.HTTP_404_NOT_FOUND)

        faqs = list(product.faqs or [])
        if action_type == 'add':
            if not question or not answer:
                return Response({'detail': 'Question and answer are required.'}, status=status.HTTP_400_BAD_REQUEST)
            faqs.append({'question': question, 'answer': answer})
            log_activity(request.user, 'CREATE', 'FAQ', product.name, question[:120])
        elif action_type == 'update':
            if faq_index is None or not (0 <= int(faq_index) < len(faqs)):
                return Response({'detail': 'Invalid FAQ index.'}, status=status.HTTP_400_BAD_REQUEST)
            faqs[int(faq_index)] = {'question': question, 'answer': answer}
            log_activity(request.user, 'UPDATE', 'FAQ', product.name, question[:120])
        elif action_type == 'delete':
            if faq_index is None or not (0 <= int(faq_index) < len(faqs)):
                return Response({'detail': 'Invalid FAQ index.'}, status=status.HTTP_400_BAD_REQUEST)
            removed = faqs.pop(int(faq_index))
            log_activity(request.user, 'DELETE', 'FAQ', product.name, str(removed.get('question', ''))[:120])
        else:
            return Response({'detail': 'Invalid FAQ action.'}, status=status.HTTP_400_BAD_REQUEST)

        product.faqs = faqs
        product.save(update_fields=['faqs', 'updated_at'])
        return Response({'product_id': product.id, 'faqs': product.faqs})


class AdminUserViewSet(ActivityLoggingMixin, viewsets.ModelViewSet):
    activity_module = 'AdminUser'
    queryset = get_user_model().objects.filter(is_staff=True).select_related('admin_security').order_by('id')
    serializer_class = AdminUserSerializer
    permission_classes = [IsSuperAdmin]

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.id == request.user.id:
            return Response({'detail': 'You cannot delete your own active account.'}, status=status.HTTP_400_BAD_REQUEST)
        return super().destroy(request, *args, **kwargs)


class AdminActivityLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AdminActivityLog.objects.all()[:150]
    serializer_class = AdminActivityLogSerializer
    permission_classes = [IsSuperAdmin]


class AdminMediaLibraryView(APIView):
    permission_classes = [IsCatalogEditorOrSuper]

    def get(self, request):
        ctx = {'request': request}
        photos = GalleryPhotoSerializer(GalleryPhoto.objects.all(), many=True, context=ctx).data
        videos = VideoMediaSerializer(VideoMedia.objects.all(), many=True, context=ctx).data
        products = [
            {'id': p.id, 'name': p.name, 'image': p.image.url if p.image else p.image_url}
            for p in Product.objects.only('id', 'name', 'image', 'image_url')
            if p.image or p.image_url
        ]
        return Response({
            'photos': photos,
            'videos': videos,
            'product_images': products,
        })
