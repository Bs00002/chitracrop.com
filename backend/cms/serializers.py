from django.contrib.auth import get_user_model
from rest_framework import serializers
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


class CategorySerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='code', read_only=True)
    db_id = serializers.IntegerField(source='id', read_only=True)
    shortName = serializers.CharField(source='short_name', read_only=True)
    product_count = serializers.IntegerField(source='products.count', read_only=True)
    resolved_image = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            'db_id', 'id', 'code', 'slug', 'name', 'shortName', 'short_name',
            'description', 'image', 'image_url', 'resolved_image',
            'accent', 'order', 'is_active', 'product_count',
        ]

    def get_resolved_image(self, obj):
        request = self.context.get('request')
        if obj.image:
            url = obj.image.url
            return request.build_absolute_uri(url) if request else url
        return obj.image_url or ''


class ProductImageSerializer(serializers.ModelSerializer):
    resolved_image = serializers.SerializerMethodField()

    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'image_url', 'resolved_image', 'alt_text', 'order']

    def get_resolved_image(self, obj):
        request = self.context.get('request')
        if obj.image:
            url = obj.image.url
            return request.build_absolute_uri(url) if request else url
        return obj.image_url or ''


class ProductSerializer(serializers.ModelSerializer):
    category_code = serializers.CharField(source='category.code', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    resolved_image = serializers.SerializerMethodField()
    extra_images = ProductImageSerializer(many=True, read_only=True)
    technicalName = serializers.CharField(source='technical_name', required=False, allow_blank=True)
    activeIngredient = serializers.CharField(source='active_ingredient', required=False, allow_blank=True)
    applicationMethod = serializers.CharField(source='application_method', required=False, allow_blank=True)
    packSizes = serializers.JSONField(source='pack_sizes', required=False)
    targetCrops = serializers.JSONField(source='target_crops', required=False)
    targetPests = serializers.JSONField(source='target_pests', required=False)
    keyFeatures = serializers.JSONField(source='key_features', required=False)
    keyBenefits = serializers.JSONField(source='key_benefits', required=False)
    customSpecs = serializers.JSONField(source='custom_specs', required=False)

    class Meta:
        model = Product
        fields = [
            'id', 'slug', 'sku', 'name', 'brand', 'category', 'category_code', 'category_slug',
            'subcategory', 'status', 'featured', 'image', 'image_url', 'resolved_image', 'extra_images',
            'technicalName', 'activeIngredient', 'composition', 'formulation', 'concentration',
            'technical_grade', 'physical_appearance', 'mode_of_action', 'product_type',
            'overview', 'description', 'usage_instructions', 'applicationMethod',
            'application_frequency', 'dose', 'compatibility', 'precautions',
            'storage_instructions', 'shelf_life', 'packaging_type', 'unit_of_measurement',
            'stock_quantity', 'batch_number', 'manufacturing_date', 'expiry_date',
            'packSizes', 'targetCrops', 'targetPests', 'keyFeatures', 'keyBenefits',
            'customSpecs', 'faqs',
            'seo_title', 'seo_description', 'focus_keyword', 'secondary_keywords',
            'image_alt', 'canonical_url', 'og_title', 'og_description',
            'is_active', 'created_at', 'updated_at',
        ]

    def validate_sku(self, value):
        cleaned = (value or '').strip()
        if not cleaned:
            raise serializers.ValidationError('Product SKU / Code is required.')
        qs = Product.objects.filter(sku__iexact=cleaned)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError(f'SKU "{cleaned}" is already used by another product.')
        return cleaned

    def get_resolved_image(self, obj):
        request = self.context.get('request')
        if obj.image:
            url = obj.image.url
            return request.build_absolute_uri(url) if request else url
        return obj.image_url or None


class VideoMediaSerializer(serializers.ModelSerializer):
    resolved_video = serializers.SerializerMethodField()
    resolved_poster = serializers.SerializerMethodField()

    class Meta:
        model = VideoMedia
        fields = [
            'id', 'media_type', 'title_en', 'title_hi', 'tag_en', 'tag_hi',
            'location_en', 'location_hi', 'product_tag',
            'summary_en', 'summary_hi', 'full_report_en', 'full_report_hi',
            'video_file', 'video_url', 'resolved_video',
            'poster_file', 'poster_url', 'resolved_poster',
            'order', 'is_active', 'created_at',
        ]

    def get_resolved_video(self, obj):
        request = self.context.get('request')
        if obj.video_file:
            url = obj.video_file.url
            return request.build_absolute_uri(url) if request else url
        return obj.video_url or ''

    def get_resolved_poster(self, obj):
        request = self.context.get('request')
        if obj.poster_file:
            url = obj.poster_file.url
            return request.build_absolute_uri(url) if request else url
        return obj.poster_url or ''


class GalleryPhotoSerializer(serializers.ModelSerializer):
    resolved_image = serializers.SerializerMethodField()

    class Meta:
        model = GalleryPhoto
        fields = [
            'id', 'title_en', 'title_hi', 'description', 'category',
            'image_file', 'image_url', 'resolved_image', 'order', 'is_active', 'created_at',
        ]

    def get_resolved_image(self, obj):
        request = self.context.get('request')
        if obj.image_file:
            url = obj.image_file.url
            return request.build_absolute_uri(url) if request else url
        return obj.image_url or ''


class ArticleSerializer(serializers.ModelSerializer):
    resolved_cover = serializers.SerializerMethodField()

    class Meta:
        model = Article
        fields = [
            'id', 'title', 'slug', 'category', 'excerpt', 'content', 'author',
            'crop', 'product_name', 'cover_image', 'cover_image_url', 'resolved_cover',
            'video_url', 'poster_url', 'tags', 'meta_title', 'meta_description',
            'is_published', 'published_at', 'created_at', 'updated_at',
        ]

    def get_resolved_cover(self, obj):
        request = self.context.get('request')
        if obj.cover_image:
            url = obj.cover_image.url
            return request.build_absolute_uri(url) if request else url
        return obj.cover_image_url or obj.poster_url or ''


class CropProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CropProfile
        fields = '__all__'


class WebsiteContentSerializer(serializers.ModelSerializer):
    class Meta:
        model = WebsiteContent
        fields = '__all__'


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = '__all__'


class EnquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = Enquiry
        fields = [
            'id', 'name', 'phone', 'email', 'city', 'crop',
            'enquiry_type', 'product_name', 'language', 'source',
            'message', 'internal_notes', 'status', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class AdminActivityLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = AdminActivityLog
        fields = ['id', 'username', 'action', 'module', 'object_repr', 'details', 'created_at']


class AdminUserSerializer(serializers.ModelSerializer):
    role = serializers.CharField(source='admin_security.role', default='super_admin', required=False)
    must_change_password = serializers.BooleanField(source='admin_security.must_change_password', read_only=True)
    password = serializers.CharField(write_only=True, required=False, min_length=10)

    class Meta:
        model = get_user_model()
        fields = ['id', 'username', 'email', 'is_active', 'is_superuser', 'role', 'must_change_password', 'password', 'last_login', 'date_joined']
        read_only_fields = ['id', 'last_login', 'date_joined']

    def create(self, validated_data):
        sec_data = validated_data.pop('admin_security', {})
        password = validated_data.pop('password', None)
        role = sec_data.get('role', 'catalog_editor')
        User = get_user_model()
        user = User.objects.create(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            is_staff=True,
            is_superuser=(role == 'super_admin'),
            is_active=validated_data.get('is_active', True),
        )
        if password:
            user.set_password(password)
            user.save()
        AdminSecurity.objects.create(user=user, role=role, must_change_password=True)
        return user

    def update(self, instance, validated_data):
        sec_data = validated_data.pop('admin_security', {})
        password = validated_data.pop('password', None)
        for attr in ['email', 'is_active']:
            if attr in validated_data:
                setattr(instance, attr, validated_data[attr])
        role = sec_data.get('role')
        if role:
            instance.is_superuser = (role == 'super_admin')
        if password:
            instance.set_password(password)
        instance.save()
        sec, _ = AdminSecurity.objects.get_or_create(user=instance)
        if role:
            sec.role = role
            sec.save()
        return instance
