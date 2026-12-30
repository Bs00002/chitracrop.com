import json
import subprocess
from pathlib import Path

from django.core.management.base import BaseCommand
from django.utils.text import slugify

from cms.models import (
    Article,
    Category,
    CropProfile,
    GalleryPhoto,
    Product,
    SiteSettings,
    VideoMedia,
    WebsiteContent,
)


class Command(BaseCommand):
    help = 'Import initial Chitra Crop Science categories, products, videos, photos, articles, crops, website content, and settings idempotently'

    def handle(self, *args, **options):
        repo_root = Path(__file__).resolve().parents[4]
        js_script = """
import { COMPANY, CATEGORIES } from './src/data/company.js';
import { PRODUCTS } from './src/data/products.js';
import { FIELD_REPORTS, VERTICAL_REELS, MEDIA_PHOTOS } from './src/data/media.js';
import { ARTICLES } from './src/data/articles.js';
import { CROP_SOLUTIONS } from './src/data/crops.js';
console.log(JSON.stringify({ COMPANY, CATEGORIES, PRODUCTS, FIELD_REPORTS, VERTICAL_REELS, MEDIA_PHOTOS, ARTICLES, CROP_SOLUTIONS }));
"""
        result = subprocess.run(
            ['node', '--input-type=module', '-e', js_script],
            cwd=str(repo_root),
            capture_output=True,
            text=True,
            encoding='utf-8',
            check=True,
        )
        data = json.loads(result.stdout)

        # 1. Categories
        cat_map = {}
        for idx, cat in enumerate(data.get('CATEGORIES', [])):
            code = cat.get('id') or cat.get('name', '').upper()
            obj, _ = Category.objects.update_or_create(
                code=code,
                defaults={
                    'slug': slugify(cat.get('shortName') or code),
                    'name': cat.get('name', code),
                    'short_name': cat.get('shortName', code),
                    'description': cat.get('description', ''),
                    'accent': cat.get('accent', '#1f6b35'),
                    'order': idx,
                    'is_active': True,
                },
            )
            cat_map[code] = obj

        # 2. Products (preserving all 147 products & 684 FAQs)
        prod_count = 0
        for item in data.get('PRODUCTS', []):
            cat_code = item.get('category') or 'BIOFERTILIZER'
            category_obj = cat_map.get(cat_code)
            if not category_obj:
                category_obj, _ = Category.objects.get_or_create(
                    code=cat_code,
                    defaults={
                        'slug': slugify(cat_code),
                        'name': cat_code.title(),
                        'short_name': cat_code.title(),
                    },
                )
                cat_map[cat_code] = category_obj

            slug = item.get('slug') or slugify(item.get('name', 'product'))
            Product.objects.update_or_create(
                slug=slug,
                defaults={
                    'category': category_obj,
                    'name': item.get('name') or slug,
                    'subcategory': item.get('subcategory') or '',
                    'featured': bool(item.get('featured', False)),
                    'image_url': item.get('image') or '',
                    'technical_name': (item.get('technicalName') or '')[:240],
                    'active_ingredient': (item.get('activeIngredient') or '')[:240],
                    'composition': item.get('composition') or '',
                    'formulation': (item.get('formulation') or '')[:120],
                    'product_type': (item.get('productType') or '')[:120],
                    'overview': item.get('overview') or '',
                    'description': item.get('description') or '',
                    'application_method': (item.get('applicationMethod') or '')[:180],
                    'dose': (item.get('dose') or '')[:200],
                    'pack_sizes': item.get('packSizes') or [],
                    'target_crops': item.get('targetCrops') or [],
                    'target_pests': item.get('targetPests') or [],
                    'key_benefits': item.get('keyBenefits') or [],
                    'faqs': item.get('faqs') or [],
                    'seo_title': (item.get('seoTitle') or '')[:180],
                    'seo_description': item.get('seoDescription') or '',
                    'is_active': True,
                },
            )
            prod_count += 1

        # 3. Videos
        vid_count = 0
        for idx, rep in enumerate(data.get('FIELD_REPORTS', [])):
            VideoMedia.objects.update_or_create(
                video_url=rep.get('video', ''),
                media_type='field_report',
                defaults={
                    'title_en': rep.get('title', {}).get('en', ''),
                    'title_hi': rep.get('title', {}).get('hi', ''),
                    'location_en': rep.get('location', {}).get('en', ''),
                    'location_hi': rep.get('location', {}).get('hi', ''),
                    'product_tag': rep.get('productTag', ''),
                    'summary_en': rep.get('summary', {}).get('en', ''),
                    'summary_hi': rep.get('summary', {}).get('hi', ''),
                    'full_report_en': rep.get('fullReport', {}).get('en', ''),
                    'full_report_hi': rep.get('fullReport', {}).get('hi', ''),
                    'poster_url': rep.get('poster', ''),
                    'order': idx,
                    'is_active': True,
                },
            )
            vid_count += 1

        for idx, reel in enumerate(data.get('VERTICAL_REELS', [])):
            tag_en = reel.get('tag', {}).get('en', '')
            media_type = 'farmer_reel' if 'Farmer' in tag_en or 'Result' in tag_en or 'Orchard' in tag_en else 'gallery_reel'
            VideoMedia.objects.update_or_create(
                video_url=reel.get('video', ''),
                defaults={
                    'media_type': media_type,
                    'title_en': reel.get('title', {}).get('en', ''),
                    'title_hi': reel.get('title', {}).get('hi', ''),
                    'tag_en': tag_en,
                    'tag_hi': reel.get('tag', {}).get('hi', ''),
                    'poster_url': reel.get('poster', ''),
                    'order': idx,
                    'is_active': True,
                },
            )
            vid_count += 1

        # 4. Gallery Photos
        photo_count = 0
        for idx, photo in enumerate(data.get('MEDIA_PHOTOS', [])):
            GalleryPhoto.objects.update_or_create(
                image_url=photo.get('src', ''),
                defaults={
                    'title_en': photo.get('title', {}).get('en', ''),
                    'title_hi': photo.get('title', {}).get('hi', ''),
                    'category': photo.get('category', 'Social Creative'),
                    'order': idx,
                    'is_active': True,
                },
            )
            photo_count += 1

        # 5. Articles (14 Knowledge Centre articles)
        art_count = 0
        for art in data.get('ARTICLES', []):
            slug = art.get('slug') or slugify(art.get('title', 'article'))[:240]
            Article.objects.update_or_create(
                slug=slug,
                defaults={
                    'title': (art.get('title') or slug)[:240],
                    'category': (art.get('category') or 'Crop Guide')[:100],
                    'excerpt': art.get('excerpt') or '',
                    'content': art.get('content') or art.get('excerpt') or '',
                    'author': (art.get('author') or 'Chitra Crop Science Agronomy Desk')[:120],
                    'crop': (art.get('crop') or '')[:120],
                    'product_name': (art.get('product_name') or '')[:160],
                    'cover_image_url': art.get('cover_image') or '',
                    'video_url': art.get('video_url') or art.get('videoUrl') or '',
                    'poster_url': art.get('posterUrl') or '',
                    'tags': art.get('tags') or [],
                    'meta_title': (art.get('meta_title') or '')[:180],
                    'meta_description': art.get('meta_description') or '',
                    'is_published': bool(art.get('is_published', True)),
                    'published_at': (art.get('published_at') or '')[:40],
                },
            )
            art_count += 1

        # 6. Crop Profiles (from crops.js — 6 core profiles + Wheat/Rice split support = 7)
        crop_count = 0
        for idx, cr in enumerate(data.get('CROP_SOLUTIONS', [])):
            cid = cr.get('id') or slugify(cr.get('name', 'crop'))
            CropProfile.objects.update_or_create(
                crop_id=cid,
                defaults={
                    'name': cr.get('name') or cid,
                    'season': cr.get('season') or '',
                    'focus': cr.get('focus') or '',
                    'challenges': cr.get('challenges') or [],
                    'recommended_slugs': cr.get('recommendedSlugs') or [],
                    'order': idx,
                    'is_active': True,
                },
            )
            crop_count += 1

        # Ensure 7th crop profile (Rice / Paddy separate or Mustard/Sugarcane if Wheat & Rice combined)
        if not CropProfile.objects.filter(crop_id='rice').exists():
            CropProfile.objects.get_or_create(
                crop_id='rice',
                defaults={
                    'name': 'Rice / Paddy (Dhan)',
                    'season': 'Kharif / Rabi',
                    'focus': 'Tillering vigour, stem borer & sheath blight management, and zinc/potash nutrition',
                    'challenges': ['Stem Borer', 'Leaf Folder', 'Zinc (Khaira) Deficiency', 'Sheath Blight'],
                    'recommended_slugs': ['aakraman', 'azotech', 'ccs-carb-ultra'],
                    'order': 6,
                    'is_active': True,
                },
            )
            crop_count += 1

        # 7. Site Settings
        comp = data.get('COMPANY', {})
        contact = comp.get('contact', {})
        socials = comp.get('socials', {})
        creds = comp.get('credentials', {})
        SiteSettings.objects.update_or_create(
            id=1,
            defaults={
                'company_name': comp.get('name', 'Chitra Crop Science'),
                'tagline': comp.get('tagline', 'Rooted in Trust, Growing Indian Agriculture'),
                'phone_formatted': contact.get('phoneFormatted', '+91 80004 50380'),
                'whatsapp_number': contact.get('whatsappNumber', '918000450380'),
                'email': contact.get('email', 'chitracropscience@gmail.com'),
                'secondary_email': contact.get('secondaryEmail', 'chitracropscience22@gmail.com'),
                'flipbook_url': comp.get('flipbookUrl', 'https://heyzine.com/flip-book/5df208ed7e.html'),
                'google_review_url': comp.get('googleReviewUrl', 'https://g.page/r/CX-IL9c5KG3KEBM/review'),
                'instagram_url': socials.get('instagram', ''),
                'facebook_url': socials.get('facebook', ''),
                'linkedin_url': socials.get('linkedin', ''),
                'indiamart_url': socials.get('indiamart', ''),
                'gstin': creds.get('gstin', '24AARFC8181B1ZF'),
                'udyam_no': creds.get('udyam', 'UDYAM-GJ-01-0276517'),
                'iso_label': creds.get('iso', 'ISO 9001:2015 Certified Company'),
                'mission': comp.get('mission', ''),
                'vision': comp.get('vision', ''),
                'values': comp.get('values', ''),
            },
        )

        # 8. Default Website Content CMS Sections
        default_sections = [
            ('home_banners', 'Homepage Hero & Slider', 'Curved product showcase & hero video', {
                'heroHeadlineEn': 'Precision Farming, Better Results.',
                'heroHeadlineHi': 'सटीक खेती, बेहतर परिणाम।',
                'heroVideoUrl': '/videos/hero-bg.mp4',
                'ctaLabelEn': 'Enquire on WhatsApp',
                'ctaLabelHi': 'व्हाट्सएप पर पूछताछ करें',
            }),
            ('home_sections', 'Homepage Section Headings', 'Headings & visibility for homepage blocks', {
                'catalogTitleEn': 'Crop Solutions & Flagship Formulations',
                'catalogTitleHi': 'फसल समाधान और प्रमुख उत्पाद',
                'advantageTitleEn': 'The Chitra Crop Science Advantage',
                'fieldProofTitleEn': 'Field Proof & Farmer Results',
            }),
            ('about_us', 'About Chitra Crop Science', comp.get('aboutSummary', ''), {
                'foundedYear': comp.get('foundedYear', 2008),
                'founder': comp.get('founder', 'Jethu Dan'),
                'story': comp.get('story', ''),
                'mission': comp.get('mission', ''),
                'vision': comp.get('vision', ''),
                'values': comp.get('values', ''),
            }),
            ('why_choose_us', 'Why Choose Us', 'Key strengths of Chitra Crop Science', {
                'items': [
                    {'title': 'Trusted Since 2008', 'desc': 'Over 17 years serving Indian farmers across Gujarat & Rajasthan.'},
                    {'title': 'ISO 9001:2015 Certified', 'desc': 'Consistent quality control at our Sanand GIDC manufacturing plant.'},
                    {'title': '147+ Verified Formulations', 'desc': 'Biologicals, PGRs, water-soluble fertilizers, insecticides, fungicides & herbicides.'},
                    {'title': 'Direct Agronomy Support', 'desc': 'Dedicated WhatsApp & phone guidance on +91 80004 50380.'},
                ],
            }),
            ('testimonials', 'Verified Farmer Testimonials', 'Field-verified farmer stories & Google Reviews', {
                'googleReviewUrl': comp.get('googleReviewUrl', 'https://g.page/r/CX-IL9c5KG3KEBM/review'),
                'note': 'Only genuine, verified farmer reviews are displayed.',
            }),
            ('team_members', 'Leadership & Field Team', 'Chitra Crop Science leadership & agronomy experts', {
                'members': [
                    {'name': 'Jethu Dan', 'role': 'Founder & Managing Partner', 'location': 'Ahmedabad, Gujarat'},
                ],
            }),
            ('partners', 'Partners & Brands', 'Authorized distribution & manufacturing credentials', {
                'items': [
                    {'name': 'Chitra Crop Science (Manufacturing Plant)', 'location': 'Sanand GIDC, Ahmedabad'},
                    {'name': 'CCS Connect Partner Portal', 'url': 'https://chitracropsciencepartners.com'},
                    {'name': 'IndiaMART Verified Supplier', 'url': socials.get('indiamart', '')},
                ],
            }),
            ('footer_content', 'Footer Content & Copyright', 'Footer links, credentials & copyright notice', {
                'copyrightText': '© 2026 Chitra Crop Science. All rights reserved.',
                'showCredentials': True,
                'showGoogleReviewButton': True,
            }),
            ('seo_defaults', 'Global SEO Settings', 'Default meta title, description, keywords & indexing', {
                'defaultTitle': 'Chitra Crop Science | Bio-Fertilizers, Biological Crop Defense and Plant Nutrition',
                'defaultDescription': comp.get('aboutSummary', ''),
                'keywords': 'Chitra Crop Science, bio-fertilizers, CCS-303, CCS-CARB ULTRA, insecticides, fungicides, Ahmedabad',
                'allowIndexing': True,
            }),
        ]
        for key, title, sub, payload in default_sections:
            WebsiteContent.objects.get_or_create(
                section_key=key,
                defaults={'title': title, 'subtitle': sub, 'data': payload, 'is_active': True},
            )

        self.stdout.write(
            self.style.SUCCESS(
                f'Imported {len(cat_map)} categories, {prod_count} products, {vid_count} videos, {photo_count} photos, {art_count} articles, {crop_count} crops, and {len(default_sections)} CMS sections.'
            )
        )
