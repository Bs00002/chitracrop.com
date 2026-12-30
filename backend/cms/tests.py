from django.contrib.auth import get_user_model
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import Category, Enquiry, Product, SiteSettings


class CmsSecurityAndCrudTests(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.admin_user = User.objects.create_user(
            username='admin_test',
            email='admin@chitracropscience.in',
            password='StrongPassword123!',
            is_staff=True,
            is_superuser=True,
        )
        self.normal_user = User.objects.create_user(
            username='farmer_user',
            email='farmer@example.com',
            password='FarmerPassword123!',
            is_staff=False,
        )
        self.category = Category.objects.create(
            code='INSECTICIDE',
            slug='insecticide',
            name='Insecticides',
            short_name='Insecticides',
        )
        SiteSettings.objects.create(company_name='Chitra Crop Science')

    def test_unauthenticated_admin_endpoints_rejected(self):
        endpoints = [
            '/api/admin/me/',
            '/api/admin/categories/',
            '/api/admin/products/',
            '/api/admin/videos/',
            '/api/admin/photos/',
            '/api/admin/settings/',
            '/api/admin/enquiries/',
        ]
        for url in endpoints:
            resp = self.client.get(url)
            self.assertEqual(resp.status_code, 401, f'Expected 401 for {url}, got {resp.status_code}')

    def test_non_staff_user_forbidden_on_admin_api(self):
        # Non-staff cannot log in to admin endpoint
        login_resp = self.client.post('/api/admin/login/', {
            'username': 'farmer_user',
            'password': 'FarmerPassword123!',
        }, format='json')
        self.assertEqual(login_resp.status_code, 401)

        # Even with a token, non-staff is blocked by IsAdminUser (403)
        token = Token.objects.create(user=self.normal_user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')
        resp = self.client.get('/api/admin/products/')
        self.assertEqual(resp.status_code, 403)

    def test_admin_login_crud_and_logout(self):
        login_resp = self.client.post('/api/admin/login/', {
            'username': 'admin_test',
            'password': 'StrongPassword123!',
        }, format='json')
        self.assertEqual(login_resp.status_code, 200)
        token = login_resp.data['token']
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token}')

        # Verify /api/admin/me/
        me_resp = self.client.get('/api/admin/me/')
        self.assertEqual(me_resp.status_code, 200)
        self.assertTrue(me_resp.data['is_staff'])

        # Create Category
        cat_resp = self.client.post('/api/admin/categories/', {
            'code': 'FUNGICIDE',
            'slug': 'fungicide',
            'name': 'Fungicides',
            'short_name': 'Fungicides',
        }, format='json')
        self.assertEqual(cat_resp.status_code, 201, cat_resp.data)
        cat_id = cat_resp.data['db_id']

        # Create Product
        prod_resp = self.client.post('/api/admin/products/', {
            'category': cat_id,
            'name': 'TEST GUARD',
            'sku': 'CCS-TEST-01',
            'slug': 'test-guard',
            'dose': '200 ml / acre',
            'target_crops': ['Cotton', 'Chilli'],
            'pack_sizes': ['250 ml', '500 ml'],
        }, format='json')
        self.assertEqual(prod_resp.status_code, 201)
        prod_id = prod_resp.data['id']

        # Update Product
        patch_resp = self.client.patch(f'/api/admin/products/{prod_id}/', {
            'featured': True,
            'dose': '250 ml / acre',
        }, format='json')
        self.assertEqual(patch_resp.status_code, 200)
        self.assertTrue(patch_resp.data['featured'])

        # Delete Product & Category
        del_prod = self.client.delete(f'/api/admin/products/{prod_id}/')
        self.assertEqual(del_prod.status_code, 204)
        del_cat = self.client.delete(f'/api/admin/categories/{cat_id}/')
        self.assertEqual(del_cat.status_code, 204)

        # Logout invalidates token
        logout_resp = self.client.post('/api/admin/logout/')
        self.assertEqual(logout_resp.status_code, 200)
        after_resp = self.client.get('/api/admin/me/')
        self.assertEqual(after_resp.status_code, 401)

    def test_public_enquiry_forces_new_status_and_bootstrap_works(self):
        enq_resp = self.client.post('/api/enquiries/', {
            'name': 'Ramesh Patel',
            'phone': '9876543210',
            'city': 'Sanand',
            'message': 'Need dealership details',
            'status': 'closed',
        }, format='json')
        self.assertEqual(enq_resp.status_code, 201)
        self.assertEqual(enq_resp.data['status'], 'new')
        self.assertEqual(Enquiry.objects.count(), 1)

        boot_resp = self.client.get('/api/bootstrap/')
        self.assertEqual(boot_resp.status_code, 200)
        self.assertIn('categories', boot_resp.data)
        self.assertIn('products', boot_resp.data)
        self.assertIn('settings', boot_resp.data)


    def test_initial_admin_force_password_change(self):
        from django.core.management import call_command
        import os
        os.environ['INITIAL_ADMIN_USERNAME'] = 'chitracrop'
        os.environ['INITIAL_ADMIN_PASSWORD'] = 'TempInitPass#2026'
        try:
            call_command('setup_initial_admin')
        finally:
            os.environ.pop('INITIAL_ADMIN_PASSWORD', None)

        login_resp = self.client.post('/api/admin/login/', {
            'username': 'chitracrop',
            'password': 'TempInitPass#2026',
        }, format='json')
        self.assertEqual(login_resp.status_code, 200)
        self.assertTrue(login_resp.data['must_change_password'])

        token = login_resp.data['token']
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token}')
        chg_resp = self.client.post('/api/admin/change-password/', {
            'current_password': 'TempInitPass#2026',
            'new_password': 'NewSecureAdmin#2026!',
        }, format='json')
        self.assertEqual(chg_resp.status_code, 200)
        self.assertFalse(chg_resp.data['must_change_password'])
        self.assertNotEqual(chg_resp.data['token'], token)


    def test_articles_crops_content_faqs_stats_and_role_permissions(self):
        from .models import AdminActivityLog, AdminSecurity, Article, CropProfile, WebsiteContent

        # Login as super_admin
        login_resp = self.client.post('/api/admin/login/', {
            'username': 'admin_test',
            'password': 'StrongPassword123!',
        }, format='json')
        self.assertEqual(login_resp.status_code, 200)
        token = login_resp.data['token']
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token}')

        # Article CRUD
        art_resp = self.client.post('/api/admin/articles/', {
            'title': 'Test Pomegranate Guide',
            'slug': 'test-pomegranate-guide',
            'category': 'Crop Guide',
            'excerpt': 'Verified guide',
            'is_published': True,
        }, format='json')
        self.assertEqual(art_resp.status_code, 201)
        art_id = art_resp.data['id']
        self.assertEqual(Article.objects.count(), 1)
        self.assertEqual(self.client.delete(f'/api/admin/articles/{art_id}/').status_code, 204)

        # CropProfile CRUD
        crop_resp = self.client.post('/api/admin/crops/', {
            'crop_id': 'test-crop',
            'name': 'Test Crop',
            'season': 'Kharif',
            'challenges': ['Thrips'],
            'recommended_slugs': ['ccs-303'],
        }, format='json')
        self.assertEqual(crop_resp.status_code, 201)
        self.assertEqual(CropProfile.objects.count(), 1)

        # WebsiteContent CRUD
        wc_resp = self.client.post('/api/admin/content/', {
            'section_key': 'test_banner',
            'title': 'Test Banner',
            'data': {'headline': 'Hello'},
        }, format='json')
        self.assertEqual(wc_resp.status_code, 201)
        self.assertEqual(WebsiteContent.objects.count(), 1)

        # FAQ Add/Update/Delete on a created Product
        prod_resp = self.client.post('/api/admin/products/', {
            'category': self.category.id,
            'name': 'FAQ TEST PROD',
            'slug': 'faq-test-prod',
        }, format='json')
        pid = prod_resp.data['id']
        faq_add = self.client.post('/api/admin/faqs/', {
            'product_id': pid,
            'action': 'add',
            'question': 'How to apply?',
            'answer': 'Follow label.',
        }, format='json')
        self.assertEqual(faq_add.status_code, 200)
        self.assertEqual(len(faq_add.data['faqs']), 1)

        # Stats & Activity Log check
        stats_resp = self.client.get('/api/admin/stats/')
        self.assertEqual(stats_resp.status_code, 200)
        self.assertEqual(stats_resp.data['counts']['faqs'], 1)
        self.assertGreater(AdminActivityLog.objects.count(), 0)

        # Role-based permission check: enquiry_manager cannot edit products or users
        User = get_user_model()
        enq_mgr = User.objects.create_user(
            username='enq_mgr',
            password='EnqPassword123!',
            is_staff=True,
            is_superuser=False,
        )
        AdminSecurity.objects.create(user=enq_mgr, role='enquiry_manager', must_change_password=False)
        mgr_token = Token.objects.create(user=enq_mgr)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {mgr_token.key}')
        self.assertEqual(self.client.get('/api/admin/enquiries/').status_code, 200)
        self.assertEqual(self.client.post('/api/admin/products/', {'name': 'X'}, format='json').status_code, 403)
        self.assertEqual(self.client.get('/api/admin/users/').status_code, 403)

    def test_agri_product_specs_duplicate_sku_and_import_export(self):
        from django.core.files.uploadedfile import SimpleUploadedFile

        token = Token.objects.create(user=self.admin_user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')
        cat_id = self.category.id

        # Create product with full agricultural & custom specs
        p_resp = self.client.post('/api/admin/products/', {
            'category': cat_id,
            'name': 'AGRI SHIELD',
            'sku': 'CCS-AGRI-001',
            'slug': 'agri-shield',
            'brand': 'Chitra Crop Science',
            'status': 'active',
            'formulation': 'SC',
            'concentration': '18.5% SC',
            'packaging_type': 'Bottle',
            'unit_of_measurement': 'ml',
            'customSpecs': [{'name': 'pH', 'value': '6.5', 'order': 1, 'visible': True}],
            'seo_title': 'Agri Shield | Chitra Crop Science',
            'seo_description': 'Broad spectrum crop protection.',
        }, format='json')
        self.assertEqual(p_resp.status_code, 201, p_resp.data)
        pid = p_resp.data['id']

        # Duplicate SKU rejected
        dup_sku_resp = self.client.post('/api/admin/products/', {
            'category': cat_id,
            'name': 'OTHER PROD',
            'sku': 'CCS-AGRI-001',
            'slug': 'other-prod',
        }, format='json')
        self.assertEqual(dup_sku_resp.status_code, 400)

        # Duplicate product as draft
        clone_resp = self.client.post(f'/api/admin/products/{pid}/duplicate/')
        self.assertEqual(clone_resp.status_code, 201)
        self.assertEqual(clone_resp.data['status'], 'draft')

        # Bulk action deactivate
        bulk_resp = self.client.post('/api/admin/products/bulk-action/', {
            'ids': [pid],
            'action': 'deactivate',
        }, format='json')
        self.assertEqual(bulk_resp.status_code, 200)
        self.assertEqual(bulk_resp.data['updated'], 1)

        # CSV & XLSX export
        csv_exp = self.client.get('/api/admin/products/export/?file_format=csv&scope=all')
        self.assertEqual(csv_exp.status_code, 200)
        self.assertIn('CCS-AGRI-001', csv_exp.content.decode('utf-8'))

        xlsx_exp = self.client.get('/api/admin/products/export/?file_format=xlsx&scope=all')
        self.assertEqual(xlsx_exp.status_code, 200)

        # CSV import preview & confirm
        csv_data = (
            'sku,name,category_code,status,dose,custom_specs_json\n'
            'CCS-IMP-101,Imported Bio Gold,INSECTICIDE,active,2 ml/L,"[{""name"":""Purity"",""value"":""98%"",""order"":1,""visible"":true}]"\n'
            'CCS-IMP-101,Duplicate Row,INSECTICIDE,active,2 ml/L,\n'
        ).encode('utf-8')
        upload = SimpleUploadedFile('products.csv', csv_data, content_type='text/csv')
        prev_resp = self.client.post('/api/admin/products/import-preview/', {'file': upload}, format='multipart')
        self.assertEqual(prev_resp.status_code, 200)
        self.assertEqual(prev_resp.data['valid_count'], 1)
        self.assertEqual(prev_resp.data['error_count'], 1)

        conf_resp = self.client.post('/api/admin/products/import-confirm/', {
            'rows': prev_resp.data['rows'],
            'update_existing': False,
        }, format='json')
        self.assertEqual(conf_resp.status_code, 200)
        self.assertEqual(conf_resp.data['created'], 1)
        self.assertTrue(Product.objects.filter(sku='CCS-IMP-101').exists())
