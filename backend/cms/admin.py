from django.contrib import admin
from django.utils.html import format_html
from .models import Category, Product, VideoMedia, GalleryPhoto, SiteSettings, Enquiry

admin.site.site_header = 'Chitra Crop Science — Secure Admin Panel'
admin.site.site_title = 'Chitra Crop Science Admin'
admin.site.index_title = 'Website Content, Products, Media & Enquiries'


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('short_name', 'code', 'slug', 'order', 'is_active')
    list_editable = ('order', 'is_active')
    search_fields = ('name', 'short_name', 'code')
    prepopulated_fields = {'slug': ('short_name',)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('thumb', 'name', 'category', 'formulation', 'featured', 'is_active', 'updated_at')
    list_filter = ('category', 'featured', 'is_active')
    list_editable = ('featured', 'is_active')
    search_fields = ('name', 'technical_name', 'active_ingredient', 'composition')
    prepopulated_fields = {'slug': ('name',)}

    def thumb(self, obj):
        src = obj.image.url if obj.image else obj.image_url
        if src:
            return format_html('<img src="{}" style="height:36px;width:auto;border-radius:6px;" />', src)
        return '—'
    thumb.short_description = 'Image'


@admin.register(VideoMedia)
class VideoMediaAdmin(admin.ModelAdmin):
    list_display = ('title_en', 'media_type', 'product_tag', 'order', 'is_active')
    list_filter = ('media_type', 'is_active')
    list_editable = ('order', 'is_active')
    search_fields = ('title_en', 'title_hi', 'product_tag', 'location_en')


@admin.register(GalleryPhoto)
class GalleryPhotoAdmin(admin.ModelAdmin):
    list_display = ('title_en', 'category', 'order', 'is_active')
    list_filter = ('category', 'is_active')
    list_editable = ('order', 'is_active')
    search_fields = ('title_en', 'title_hi', 'category')


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ('company_name', 'phone_formatted', 'email', 'gstin', 'updated_at')


@admin.register(Enquiry)
class EnquiryAdmin(admin.ModelAdmin):
    list_display = ('name', 'phone', 'city', 'crop', 'product_name', 'language', 'source', 'status', 'created_at')
    list_filter = ('status', 'source', 'language', 'enquiry_type')
    list_editable = ('status',)
    search_fields = ('name', 'phone', 'email', 'crop', 'product_name', 'message')
    readonly_fields = ('created_at',)


from .models import AdminActivityLog, Article, CropProfile, ProductImage, WebsiteContent


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = ('product', 'alt_text', 'order', 'created_at')


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'crop', 'is_published', 'created_at')
    list_filter = ('category', 'is_published')
    search_fields = ('title', 'crop', 'product_name')


@admin.register(CropProfile)
class CropProfileAdmin(admin.ModelAdmin):
    list_display = ('name', 'crop_id', 'season', 'order', 'is_active')
    list_editable = ('order', 'is_active')


@admin.register(WebsiteContent)
class WebsiteContentAdmin(admin.ModelAdmin):
    list_display = ('section_key', 'title', 'is_active', 'updated_at')


@admin.register(AdminActivityLog)
class AdminActivityLogAdmin(admin.ModelAdmin):
    list_display = ('username', 'action', 'module', 'object_repr', 'created_at')
    list_filter = ('action', 'module')
    readonly_fields = ('user', 'username', 'action', 'module', 'object_repr', 'details', 'created_at')
