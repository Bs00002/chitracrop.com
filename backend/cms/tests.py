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
