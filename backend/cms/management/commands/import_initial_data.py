import json
import subprocess
from pathlib import Path

from django.core.management.base import BaseCommand
from django.utils.text import slugify

from cms.models import Category, GalleryPhoto, Product, SiteSettings, VideoMedia


class Command(BaseCommand):
    help = 'Import initial Chitra Crop Science categories, products, videos, photos, and settings from src/data/*.js'

    def handle(self, *args, **options):
        repo_root = Path(__file__).resolve().parents[4]
        js_script = """
import { COMPANY, CATEGORIES } from './src/data/company.js';
import { PRODUCTS } from './src/data/products.js';
import { FIELD_REPORTS, VERTICAL_REELS, MEDIA_PHOTOS } from './src/data/media.js';
console.log(JSON.stringify({ COMPANY, CATEGORIES, PRODUCTS, FIELD_REPORTS, VERTICAL_REELS, MEDIA_PHOTOS }));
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

        # 2. Products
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
                    'is_active': True,
                },
            )
            prod_count += 1

        # 3. Videos (Field Reports + Vertical Reels)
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

        # 5. Site Settings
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

        self.stdout.write(
            self.style.SUCCESS(
                f'Imported {len(cat_map)} categories, {prod_count} products, {vid_count} videos, {photo_count} photos, and SiteSettings.'
            )
        )
