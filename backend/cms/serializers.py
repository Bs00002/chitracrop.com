from rest_framework import serializers
from .models import Category, Product, VideoMedia, GalleryPhoto, SiteSettings, Enquiry


class CategorySerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='code', read_only=True)
    db_id = serializers.IntegerField(source='id', read_only=True)
    shortName = serializers.CharField(source='short_name', read_only=True)
    product_count = serializers.IntegerField(source='products.count', read_only=True)

    class Meta:
        model = Category
        fields = ['db_id', 'id', 'code', 'slug', 'name', 'shortName', 'short_name', 'description', 'accent', 'order', 'is_active', 'product_count']


class ProductSerializer(serializers.ModelSerializer):
    category_code = serializers.CharField(source='category.code', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    resolved_image = serializers.SerializerMethodField()
    technicalName = serializers.CharField(source='technical_name', required=False, allow_blank=True)
    activeIngredient = serializers.CharField(source='active_ingredient', required=False, allow_blank=True)
    applicationMethod = serializers.CharField(source='application_method', required=False, allow_blank=True)
    packSizes = serializers.JSONField(source='pack_sizes', required=False)
    targetCrops = serializers.JSONField(source='target_crops', required=False)
    targetPests = serializers.JSONField(source='target_pests', required=False)
    keyBenefits = serializers.JSONField(source='key_benefits', required=False)

    class Meta:
        model = Product
        fields = [
            'id', 'slug', 'name', 'category', 'category_code', 'category_slug', 'subcategory',
            'featured', 'image', 'image_url', 'resolved_image',
            'technicalName', 'activeIngredient', 'composition', 'formulation', 'product_type',
            'overview', 'description', 'applicationMethod', 'dose',
            'packSizes', 'targetCrops', 'targetPests', 'keyBenefits', 'faqs',
            'is_active', 'created_at', 'updated_at',
        ]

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
        fields = ['id', 'title_en', 'title_hi', 'category', 'image_file', 'image_url', 'resolved_image', 'order', 'is_active', 'created_at']

    def get_resolved_image(self, obj):
        request = self.context.get('request')
        if obj.image_file:
            url = obj.image_file.url
            return request.build_absolute_uri(url) if request else url
        return obj.image_url or ''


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
