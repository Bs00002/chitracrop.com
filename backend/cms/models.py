from django.conf import settings
from django.core.validators import FileExtensionValidator
from django.db import models
from django.utils.text import slugify

IMAGE_VALIDATOR = FileExtensionValidator(allowed_extensions=['jpg', 'jpeg', 'png', 'webp'])
VIDEO_VALIDATOR = FileExtensionValidator(allowed_extensions=['mp4', 'webm', 'mov'])


class Category(models.Model):
    code = models.CharField(max_length=40, unique=True, help_text='e.g. INSECTICIDE, FUNGICIDE')
    slug = models.SlugField(max_length=60, unique=True)
    name = models.CharField(max_length=120)
    short_name = models.CharField(max_length=80)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to='categories/', blank=True, null=True, validators=[IMAGE_VALIDATOR])
    image_url = models.CharField(max_length=300, blank=True)
    accent = models.CharField(max_length=20, default='#1f6b35')
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['order', 'name']
        verbose_name_plural = 'Categories'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.short_name or self.code)
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.short_name} ({self.code})'


class Product(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('draft', 'Draft'),
    ]

    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='products')
    name = models.CharField(max_length=160)
    sku = models.CharField(max_length=80, unique=True, blank=True, null=True)
    slug = models.SlugField(max_length=180, unique=True)
    brand = models.CharField(max_length=120, blank=True, default='Chitra Crop Science')
    subcategory = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    featured = models.BooleanField(default=False)
    image = models.ImageField(upload_to='products/', blank=True, null=True, validators=[IMAGE_VALIDATOR])
    image_url = models.CharField(max_length=300, blank=True, help_text='Static fallback path like /products/ccs 303.jpeg')
    technical_name = models.CharField(max_length=240, blank=True)
    active_ingredient = models.CharField(max_length=240, blank=True)
    composition = models.TextField(blank=True)
    formulation = models.CharField(max_length=120, blank=True)
    concentration = models.CharField(max_length=120, blank=True)
    technical_grade = models.CharField(max_length=120, blank=True)
    physical_appearance = models.CharField(max_length=160, blank=True)
    mode_of_action = models.TextField(blank=True)
    product_type = models.CharField(max_length=120, blank=True)
    overview = models.TextField(blank=True)
    description = models.TextField(blank=True)
    usage_instructions = models.TextField(blank=True)
    application_method = models.CharField(max_length=180, blank=True)
    application_frequency = models.CharField(max_length=160, blank=True)
    dose = models.CharField(max_length=200, blank=True)
    compatibility = models.TextField(blank=True)
    precautions = models.TextField(blank=True)
    storage_instructions = models.TextField(blank=True)
    shelf_life = models.CharField(max_length=100, blank=True)
    packaging_type = models.CharField(max_length=80, blank=True)
    unit_of_measurement = models.CharField(max_length=40, blank=True)
    stock_quantity = models.PositiveIntegerField(blank=True, null=True)
    batch_number = models.CharField(max_length=80, blank=True)
    manufacturing_date = models.CharField(max_length=40, blank=True)
    expiry_date = models.CharField(max_length=40, blank=True)
    pack_sizes = models.JSONField(default=list, blank=True)
    target_crops = models.JSONField(default=list, blank=True)
    target_pests = models.JSONField(default=list, blank=True)
    key_features = models.JSONField(default=list, blank=True)
    key_benefits = models.JSONField(default=list, blank=True)
    custom_specs = models.JSONField(default=list, blank=True)
    faqs = models.JSONField(default=list, blank=True)
    seo_title = models.CharField(max_length=180, blank=True)
    seo_description = models.TextField(blank=True)
    focus_keyword = models.CharField(max_length=140, blank=True)
    secondary_keywords = models.CharField(max_length=300, blank=True)
    image_alt = models.CharField(max_length=220, blank=True)
    canonical_url = models.CharField(max_length=300, blank=True)
    og_title = models.CharField(max_length=180, blank=True)
    og_description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-featured', 'name']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        if self.sku == '':
            self.sku = None
        self.is_active = self.status == 'active'
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='extra_images')
    image = models.ImageField(upload_to='products/gallery/', blank=True, null=True, validators=[IMAGE_VALIDATOR])
    image_url = models.CharField(max_length=300, blank=True)
    alt_text = models.CharField(max_length=200, blank=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', 'id']

    def __str__(self):
        return f'{self.product.name} Image #{self.id}'


class VideoMedia(models.Model):
    MEDIA_TYPES = [
        ('field_report', 'Farmer Field Inspection (Reviews)'),
        ('farmer_reel', 'Vertical Farmer Reel (Reviews)'),
        ('gallery_reel', 'Product / Brand Reel (Gallery)'),
    ]
    media_type = models.CharField(max_length=24, choices=MEDIA_TYPES, default='gallery_reel')
    title_en = models.CharField(max_length=220)
    title_hi = models.CharField(max_length=220, blank=True)
    tag_en = models.CharField(max_length=120, blank=True)
    tag_hi = models.CharField(max_length=120, blank=True)
    location_en = models.CharField(max_length=160, blank=True)
    location_hi = models.CharField(max_length=160, blank=True)
    product_tag = models.CharField(max_length=120, blank=True)
    summary_en = models.TextField(blank=True)
    summary_hi = models.TextField(blank=True)
    full_report_en = models.TextField(blank=True)
    full_report_hi = models.TextField(blank=True)
    video_file = models.FileField(upload_to='videos/', blank=True, null=True, validators=[VIDEO_VALIDATOR])
    video_url = models.CharField(max_length=300, blank=True)
    poster_file = models.ImageField(upload_to='posters/', blank=True, null=True, validators=[IMAGE_VALIDATOR])
    poster_url = models.CharField(max_length=300, blank=True)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', '-created_at']

    def __str__(self):
        return f'[{self.media_type}] {self.title_en}'


class GalleryPhoto(models.Model):
    title_en = models.CharField(max_length=200)
    title_hi = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=100, default='Social Creative')
    image_file = models.ImageField(upload_to='gallery/', blank=True, null=True, validators=[IMAGE_VALIDATOR])
    image_url = models.CharField(max_length=300, blank=True)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', '-created_at']

    def __str__(self):
        return self.title_en


class Article(models.Model):
    title = models.CharField(max_length=240)
    slug = models.SlugField(max_length=240, unique=True)
    category = models.CharField(max_length=100, default='Crop Guide')
    excerpt = models.TextField(blank=True)
    content = models.TextField(blank=True)
    author = models.CharField(max_length=120, default='Chitra Crop Science Agronomy Desk')
    crop = models.CharField(max_length=120, blank=True)
    product_name = models.CharField(max_length=160, blank=True)
    cover_image = models.ImageField(upload_to='articles/', blank=True, null=True, validators=[IMAGE_VALIDATOR])
    cover_image_url = models.CharField(max_length=300, blank=True)
    video_url = models.CharField(max_length=300, blank=True)
    poster_url = models.CharField(max_length=300, blank=True)
    tags = models.JSONField(default=list, blank=True)
    meta_title = models.CharField(max_length=180, blank=True)
    meta_description = models.TextField(blank=True)
    is_published = models.BooleanField(default=True)
    published_at = models.CharField(max_length=40, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at', 'title']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)[:240]
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class CropProfile(models.Model):
    crop_id = models.SlugField(max_length=80, unique=True)
    name = models.CharField(max_length=160)
    season = models.CharField(max_length=120, blank=True)
    focus = models.TextField(blank=True)
    challenges = models.JSONField(default=list, blank=True)
    recommended_slugs = models.JSONField(default=list, blank=True)
    irrigation = models.TextField(blank=True)
    nutrition = models.TextField(blank=True)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', 'name']

    def __str__(self):
        return self.name


class WebsiteContent(models.Model):
    section_key = models.SlugField(max_length=80, unique=True)
    title = models.CharField(max_length=200)
    subtitle = models.TextField(blank=True)
    data = models.JSONField(default=dict, blank=True)
    is_active = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['section_key']

    def __str__(self):
        return f'{self.section_key}: {self.title}'


class SiteSettings(models.Model):
    company_name = models.CharField(max_length=150, default='Chitra Crop Science')
    tagline = models.CharField(max_length=200, default='Rooted in Trust, Growing Indian Agriculture')
    phone_formatted = models.CharField(max_length=40, default='+91 80004 50380')
    whatsapp_number = models.CharField(max_length=20, default='918000450380')
    email = models.EmailField(default='chitracropscience@gmail.com')
    secondary_email = models.EmailField(default='chitracropscience22@gmail.com', blank=True)
    flipbook_url = models.URLField(blank=True, default='https://heyzine.com/flip-book/5df208ed7e.html')
    google_review_url = models.URLField(blank=True, default='https://g.page/r/CX-IL9c5KG3KEBM/review')
    instagram_url = models.URLField(blank=True, default='https://www.instagram.com/chitracropscience')
    facebook_url = models.URLField(blank=True, default='https://www.facebook.com/people/Chitra-crop-science')
    linkedin_url = models.URLField(blank=True, default='https://in.linkedin.com/company/chitra-crop-science')
    indiamart_url = models.URLField(blank=True, default='https://www.indiamart.com/chitracropscience/profile.html')
    gstin = models.CharField(max_length=30, default='24AARFC8181B1ZF')
    udyam_no = models.CharField(max_length=40, default='UDYAM-GJ-01-0276517')
    iso_label = models.CharField(max_length=120, default='ISO 9001:2015 Certified Company')
    mission = models.TextField(blank=True)
    vision = models.TextField(blank=True)
    values = models.TextField(blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Site Settings'
        verbose_name_plural = 'Site Settings'

    def __str__(self):
        return f'{self.company_name} Settings'


class Enquiry(models.Model):
    STATUS_CHOICES = [
        ('new', 'New'),
        ('contacted', 'Contacted'),
        ('closed', 'Closed'),
    ]
    name = models.CharField(max_length=120)
    phone = models.CharField(max_length=40)
    email = models.EmailField(blank=True)
    city = models.CharField(max_length=150, blank=True)
    crop = models.CharField(max_length=120, blank=True)
    enquiry_type = models.CharField(max_length=80, default='Product Information')
    product_name = models.CharField(max_length=160, blank=True)
    language = models.CharField(max_length=10, default='en')
    source = models.CharField(max_length=30, default='website')
    message = models.TextField()
    internal_notes = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Enquiries'

    def __str__(self):
        return f'{self.name} ({self.phone}) - {self.enquiry_type}'


class AdminSecurity(models.Model):
    ROLE_CHOICES = [
        ('super_admin', 'Super Admin'),
        ('catalog_editor', 'Catalog & Content Editor'),
        ('enquiry_manager', 'Enquiry Manager'),
    ]
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='admin_security')
    role = models.CharField(max_length=30, choices=ROLE_CHOICES, default='super_admin')
    must_change_password = models.BooleanField(default=True)
    password_changed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f'{self.user.username} ({self.role}, must_change={self.must_change_password})'


class AdminActivityLog(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    username = models.CharField(max_length=150)
    action = models.CharField(max_length=40)
    module = models.CharField(max_length=60)
    object_repr = models.CharField(max_length=220, blank=True)
    details = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.username} {self.action} {self.module}: {self.object_repr}'
