from django.db import migrations


def backfill_product_sku_and_status(apps, schema_editor):
    Product = apps.get_model('cms', 'Product')
    for idx, prod in enumerate(Product.objects.order_by('id'), start=1):
        changed = False
        if not prod.sku:
            prod.sku = f'CCS-{prod.id:04d}'
            changed = True
        desired_status = 'active' if prod.is_active else 'inactive'
        if prod.status != desired_status:
            prod.status = desired_status
            changed = True
        if not prod.brand:
            prod.brand = 'Chitra Crop Science'
            changed = True
        if changed:
            prod.save(update_fields=['sku', 'status', 'brand'])


class Migration(migrations.Migration):

    dependencies = [
        ('cms', '0005_product_application_frequency_product_batch_number_and_more'),
    ]

    operations = [
        migrations.RunPython(backfill_product_sku_and_status, migrations.RunPython.noop),
    ]
