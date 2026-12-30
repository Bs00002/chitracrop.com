import getpass
import os
import secrets
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError

from cms.models import AdminSecurity


class Command(BaseCommand):
    help = 'Create initial admin user (default: chitracrop) from INITIAL_ADMIN_PASSWORD env var or interactive prompt, forcing password change on first login.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--generate',
            action='store_true',
            help='Generate a one-time random temporary password if INITIAL_ADMIN_PASSWORD is not set.',
        )

    def handle(self, *args, **options):
        User = get_user_model()
        username = (os.environ.get('INITIAL_ADMIN_USERNAME') or 'chitracrop').strip()
        email = (os.environ.get('INITIAL_ADMIN_EMAIL') or 'chitracropscience@gmail.com').strip()
        password = os.environ.get('INITIAL_ADMIN_PASSWORD') or ''
        generated = False

        if not password:
            if options['generate']:
                password = secrets.token_urlsafe(14)
                generated = True
            else:
                password = getpass.getpass(f'Enter temporary initial password for "{username}" (min 10 chars): ')
                confirm = getpass.getpass('Confirm temporary password: ')
                if password != confirm:
                    raise CommandError('Passwords do not match.')

        if len(password) < 10:
            raise CommandError('Initial admin password must be at least 10 characters.')

        user, created = User.objects.get_or_create(
            username=username,
            defaults={'email': email, 'is_staff': True, 'is_superuser': True},
        )
        user.email = email
        user.is_staff = True
        user.is_superuser = True
        user.set_password(password)
        user.save()

        sec, _ = AdminSecurity.objects.get_or_create(user=user)
        sec.must_change_password = True
        sec.save()

        self.stdout.write(
            self.style.SUCCESS(
                f'Admin user "{username}" {"created" if created else "updated"} with must_change_password=True.'
            )
        )
        if generated:
            self.stdout.write(self.style.WARNING(f'One-time temporary password (change on first login): {password}'))
