import csv
import io
import json
from django.db import transaction
from django.http import HttpResponse
from django.utils.text import slugify
import openpyxl

from .models import Category, Product

EXPORT_COLUMNS = [
    'sku', 'name', 'slug', 'brand', 'category_code', 'subcategory', 'product_type',
    'status', 'featured', 'technical_name', 'active_ingredient', 'composition',
    'formulation', 'concentration', 'technical_grade', 'physical_appearance',
    'mode_of_action', 'overview', 'description', 'usage_instructions', 'dose',
    'application_method', 'application_frequency', 'compatibility', 'precautions',
    'storage_instructions', 'shelf_life', 'packaging_type', 'unit_of_measurement',
    'pack_sizes', 'target_crops', 'target_pests', 'key_features', 'key_benefits',
    'stock_quantity', 'batch_number', 'manufacturing_date', 'expiry_date',
    'image_url', 'seo_title', 'seo_description', 'focus_keyword',
    'secondary_keywords', 'image_alt', 'canonical_url', 'og_title',
    'og_description', 'custom_specs_json',
]

SAMPLE_ROW = [
    'CCS-SAMPLE-001', 'Sample Bio Booster', 'sample-bio-booster', 'Chitra Crop Science',
    'FERTILIZER', 'Bio-Stimulant', 'Liquid Bio-Fertilizer', 'draft', 'false',
    'Seaweed Extract + Amino Acid', 'Ascophyllum nodosum 20%', 'Seaweed Extract 20% w/w',
    'Liquid', '20%', 'Agri Grade', 'Dark Brown Liquid',
    'Enhances root proliferation and nutrient uptake',
    'Organic bio-stimulant for vigorous root growth and flowering.',
    'Full detailed product description goes here.',
    'Mix 2 ml per liter of water and spray during early morning or evening.',
    '2 ml / Liter water', 'Foliar Spray / Drip', 'Every 15 days',
    'Compatible with most neutral agrochemicals',
    'Keep out of reach of children. Store away from direct sunlight.',
    'Store in cool, dry place below 35°C.', '24 Months',
    'Bottle', 'ml', '250 ml, 500 ml, 1 Liter', 'Pomegranate, Cotton, Groundnut',
    'Nutrient stress, Poor flowering', 'Rapid root growth | Improves fruit setting',
    'Higher yield quality | Stress tolerance', '100', 'B-2026-01', '2026-01', '2028-01',
    '', 'Sample Bio Booster | Chitra Crop Science',
    'Sample Bio Booster liquid bio-stimulant for stronger roots and higher crop yield.',
    'Sample Bio Booster', 'bio stimulant, seaweed fertilizer',
    'Sample Bio Booster - Chitra Crop Science', '', '', '',
    json.dumps([{'name': 'pH Range', 'value': '6.0 - 7.0', 'order': 1, 'visible': True}]),
]


def _product_to_row(p):
    return [
        p.sku or '',
        p.name or '',
        p.slug or '',
        p.brand or 'Chitra Crop Science',
        p.category.code if p.category else '',
        p.subcategory or '',
        p.product_type or '',
        p.status or ('active' if p.is_active else 'inactive'),
        'true' if p.featured else 'false',
        p.technical_name or '',
        p.active_ingredient or '',
        p.composition or '',
        p.formulation or '',
        p.concentration or '',
        p.technical_grade or '',
        p.physical_appearance or '',
        p.mode_of_action or '',
        p.overview or '',
        p.description or '',
        p.usage_instructions or '',
        p.dose or '',
        p.application_method or '',
        p.application_frequency or '',
        p.compatibility or '',
        p.precautions or '',
        p.storage_instructions or '',
        p.shelf_life or '',
        p.packaging_type or '',
        p.unit_of_measurement or '',
        ', '.join(p.pack_sizes or []),
        ', '.join(p.target_crops or []),
        ', '.join(p.target_pests or []),
        ' | '.join(p.key_features or []),
        ' | '.join(p.key_benefits or []),
        '' if p.stock_quantity is None else str(p.stock_quantity),
        p.batch_number or '',
        p.manufacturing_date or '',
        p.expiry_date or '',
        p.image_url or '',
        p.seo_title or '',
        p.seo_description or '',
        p.focus_keyword or '',
        p.secondary_keywords or '',
        p.image_alt or '',
        p.canonical_url or '',
        p.og_title or '',
        p.og_description or '',
        json.dumps(p.custom_specs or []),
    ]


def build_csv_response(rows, filename):
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(EXPORT_COLUMNS)
    for r in rows:
        writer.writerow(r)
    resp = HttpResponse(buf.getvalue().encode('utf-8-sig'), content_type='text/csv; charset=utf-8')
    resp['Content-Disposition'] = f'attachment; filename="{filename}"'
    return resp


def build_xlsx_response(rows, filename):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = 'Products'
    ws.append(EXPORT_COLUMNS)
    for r in rows:
        ws.append(r)
    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)
    resp = HttpResponse(
        buf.getvalue(),
        content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    )
    resp['Content-Disposition'] = f'attachment; filename="{filename}"'
    return resp


def export_products_response(queryset, fmt='csv'):
    rows = [_product_to_row(p) for p in queryset]
    if fmt == 'xlsx':
        return build_xlsx_response(rows, 'chitra-products-export.xlsx')
    return build_csv_response(rows, 'chitra-products-export.csv')


def template_response(fmt='csv'):
    if fmt == 'xlsx':
        return build_xlsx_response([SAMPLE_ROW], 'chitra-products-import-template.xlsx')
    return build_csv_response([SAMPLE_ROW], 'chitra-products-import-template.csv')


def _read_raw_rows(uploaded_file):
    name = (uploaded_file.name or '').lower()
    if name.endswith('.xlsx'):
        wb = openpyxl.load_workbook(uploaded_file, data_only=True)
        ws = wb.active
        all_rows = list(ws.iter_rows(values_only=True))
        if not all_rows:
            return []
        headers = [str(h or '').strip().lower() for h in all_rows[0]]
        records = []
        for idx, row_vals in enumerate(all_rows[1:], start=2):
            if not any(v is not None and str(v).strip() != '' for v in row_vals):
                continue
            item = {headers[i]: ('' if row_vals[i] is None else str(row_vals[i]).strip()) for i in range(min(len(headers), len(row_vals)))}
            item['_row_num'] = idx
            records.append(item)
        return records

    raw_text = uploaded_file.read().decode('utf-8-sig', errors='replace')
    reader = csv.DictReader(io.StringIO(raw_text))
    records = []
    for idx, row in enumerate(reader, start=2):
        cleaned = {str(k or '').strip().lower(): str(v or '').strip() for k, v in row.items() if k}
        if not any(cleaned.values()):
            continue
        cleaned['_row_num'] = idx
        records.append(cleaned)
    return records


def _split_list(val, sep=','):
    if not val:
        return []
    return [x.strip() for x in val.replace('\n', sep).split(sep) if x.strip()]


def preview_import_rows(uploaded_file):
    raw_records = _read_raw_rows(uploaded_file)
    categories = Category.objects.all()
    cat_by_code = {c.code.upper(): c for c in categories}
    cat_by_name = {c.short_name.lower(): c for c in categories}
    cat_by_slug = {c.slug.lower(): c for c in categories}
    existing_skus = {p.sku.upper(): p for p in Product.objects.exclude(sku__isnull=True).exclude(sku='')}

    seen_skus = {}
    results = []
    valid_count = 0
    error_count = 0
    create_count = 0
    update_count = 0

    for rec in raw_records:
        row_num = rec.get('_row_num', 0)
        errors = []
        sku = rec.get('sku', '').strip()
        name = rec.get('name', '').strip()
        cat_raw = rec.get('category_code', '').strip()
        status_val = (rec.get('status', '') or 'active').strip().lower()

        if not name:
            errors.append('Missing required Product Name')
        if not sku:
            errors.append('Missing required Product SKU')
        else:
            sku_key = sku.upper()
            if sku_key in seen_skus:
                errors.append(f'Duplicate SKU "{sku}" in file (also on row {seen_skus[sku_key]})')
            else:
                seen_skus[sku_key] = row_num

        cat_obj = None
        if not cat_raw:
            errors.append('Missing Category Code')
        else:
            cat_obj = (
                cat_by_code.get(cat_raw.upper())
                or cat_by_name.get(cat_raw.lower())
                or cat_by_slug.get(cat_raw.lower())
            )
            if not cat_obj:
                errors.append(f'Unknown category "{cat_raw}"')

        if status_val not in ('active', 'inactive', 'draft'):
            errors.append(f'Invalid status "{status_val}" (use active, inactive, or draft)')

        custom_specs = []
        cs_raw = rec.get('custom_specs_json', '').strip()
        if cs_raw:
            try:
                parsed = json.loads(cs_raw)
                if not isinstance(parsed, list):
                    errors.append('custom_specs_json must be a JSON array')
                else:
                    custom_specs = parsed
            except json.JSONDecodeError:
                errors.append('Invalid JSON in custom_specs_json')

        stock_qty = None
        stock_raw = rec.get('stock_quantity', '').strip()
        if stock_raw:
            try:
                stock_qty = int(float(stock_raw))
                if stock_qty < 0:
                    errors.append('stock_quantity cannot be negative')
            except ValueError:
                errors.append('stock_quantity must be a whole number')

        existing_prod = existing_skus.get(sku.upper()) if sku else None
        action = 'update' if existing_prod else 'create'

        if errors:
            error_count += 1
        else:
            valid_count += 1
            if action == 'update':
                update_count += 1
            else:
                create_count += 1

        results.append({
            'row_num': row_num,
            'action': action,
            'valid': len(errors) == 0,
            'errors': errors,
            'data': {
                'sku': sku,
                'name': name,
                'slug': rec.get('slug', '').strip() or slugify(name),
                'brand': rec.get('brand', '').strip() or 'Chitra Crop Science',
                'category_id': cat_obj.id if cat_obj else None,
                'category_code': cat_obj.code if cat_obj else cat_raw,
                'subcategory': rec.get('subcategory', '').strip(),
                'product_type': rec.get('product_type', '').strip(),
                'status': status_val if status_val in ('active', 'inactive', 'draft') else 'active',
                'featured': rec.get('featured', '').strip().lower() in ('true', '1', 'yes'),
                'technical_name': rec.get('technical_name', '').strip(),
                'active_ingredient': rec.get('active_ingredient', '').strip(),
                'composition': rec.get('composition', '').strip(),
                'formulation': rec.get('formulation', '').strip(),
                'concentration': rec.get('concentration', '').strip(),
                'technical_grade': rec.get('technical_grade', '').strip(),
                'physical_appearance': rec.get('physical_appearance', '').strip(),
                'mode_of_action': rec.get('mode_of_action', '').strip(),
                'overview': rec.get('overview', '').strip(),
                'description': rec.get('description', '').strip(),
                'usage_instructions': rec.get('usage_instructions', '').strip(),
                'dose': rec.get('dose', '').strip(),
                'application_method': rec.get('application_method', '').strip(),
                'application_frequency': rec.get('application_frequency', '').strip(),
                'compatibility': rec.get('compatibility', '').strip(),
                'precautions': rec.get('precautions', '').strip(),
                'storage_instructions': rec.get('storage_instructions', '').strip(),
                'shelf_life': rec.get('shelf_life', '').strip(),
                'packaging_type': rec.get('packaging_type', '').strip(),
                'unit_of_measurement': rec.get('unit_of_measurement', '').strip(),
                'pack_sizes': _split_list(rec.get('pack_sizes', ''), ','),
                'target_crops': _split_list(rec.get('target_crops', ''), ','),
                'target_pests': _split_list(rec.get('target_pests', ''), ','),
                'key_features': _split_list(rec.get('key_features', ''), '|'),
                'key_benefits': _split_list(rec.get('key_benefits', ''), '|'),
                'stock_quantity': stock_qty,
                'batch_number': rec.get('batch_number', '').strip(),
                'manufacturing_date': rec.get('manufacturing_date', '').strip(),
                'expiry_date': rec.get('expiry_date', '').strip(),
                'image_url': rec.get('image_url', '').strip(),
                'seo_title': rec.get('seo_title', '').strip(),
                'seo_description': rec.get('seo_description', '').strip(),
                'focus_keyword': rec.get('focus_keyword', '').strip(),
                'secondary_keywords': rec.get('secondary_keywords', '').strip(),
                'image_alt': rec.get('image_alt', '').strip(),
                'canonical_url': rec.get('canonical_url', '').strip(),
                'og_title': rec.get('og_title', '').strip(),
                'og_description': rec.get('og_description', '').strip(),
                'custom_specs': custom_specs,
            },
        })

    return {
        'total_rows': len(results),
        'valid_count': valid_count,
        'error_count': error_count,
        'create_count': create_count,
        'update_count': update_count,
        'rows': results,
    }


def _unique_slug(base_slug, exclude_pk=None):
    slug = base_slug or 'product'
    candidate = slug
    counter = 2
    qs = Product.objects.all()
    if exclude_pk:
        qs = qs.exclude(pk=exclude_pk)
    while qs.filter(slug=candidate).exists():
        candidate = f'{slug}-{counter}'
        counter += 1
    return candidate


@transaction.atomic
def commit_import_rows(rows, update_existing=False):
    created = 0
    updated = 0
    skipped = 0

    for row in rows:
        if not row.get('valid'):
            skipped += 1
            continue
        d = row['data']
        sku = d['sku']
        existing = Product.objects.filter(sku__iexact=sku).first()
        if existing and not update_existing:
            skipped += 1
            continue

        payload = {
            'sku': sku,
            'name': d['name'],
            'brand': d['brand'],
            'category_id': d['category_id'],
            'subcategory': d['subcategory'],
            'product_type': d['product_type'],
            'status': d['status'],
            'featured': d['featured'],
            'technical_name': d['technical_name'],
            'active_ingredient': d['active_ingredient'],
            'composition': d['composition'],
            'formulation': d['formulation'],
            'concentration': d['concentration'],
            'technical_grade': d['technical_grade'],
            'physical_appearance': d['physical_appearance'],
            'mode_of_action': d['mode_of_action'],
            'overview': d['overview'],
            'description': d['description'],
            'usage_instructions': d['usage_instructions'],
            'dose': d['dose'],
            'application_method': d['application_method'],
            'application_frequency': d['application_frequency'],
            'compatibility': d['compatibility'],
            'precautions': d['precautions'],
            'storage_instructions': d['storage_instructions'],
            'shelf_life': d['shelf_life'],
            'packaging_type': d['packaging_type'],
            'unit_of_measurement': d['unit_of_measurement'],
            'pack_sizes': d['pack_sizes'],
            'target_crops': d['target_crops'],
            'target_pests': d['target_pests'],
            'key_features': d['key_features'],
            'key_benefits': d['key_benefits'],
            'stock_quantity': d['stock_quantity'],
            'batch_number': d['batch_number'],
            'manufacturing_date': d['manufacturing_date'],
            'expiry_date': d['expiry_date'],
            'image_url': d['image_url'],
            'seo_title': d['seo_title'],
            'seo_description': d['seo_description'],
            'focus_keyword': d['focus_keyword'],
            'secondary_keywords': d['secondary_keywords'],
            'image_alt': d['image_alt'],
            'canonical_url': d['canonical_url'],
            'og_title': d['og_title'],
            'og_description': d['og_description'],
            'custom_specs': d['custom_specs'],
        }

        if existing:
            for k, v in payload.items():
                setattr(existing, k, v)
            existing.slug = _unique_slug(d['slug'], exclude_pk=existing.pk)
            existing.save()
            updated += 1
        else:
            payload['slug'] = _unique_slug(d['slug'])
            Product.objects.create(**payload)
            created += 1

    return {'created': created, 'updated': updated, 'skipped': skipped}
