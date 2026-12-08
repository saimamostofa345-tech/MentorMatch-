import uuid
from django.db import migrations, models
import django.db.models.deletion

class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ('mentors', '0001_initial'),
        ('mentees', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='Booking',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('start_at', models.DateTimeField(db_index=True)),
                ('end_at', models.DateTimeField(db_index=True)),
                ('status', models.CharField(choices=[('PENDING', 'Pending Confirmation'), ('CONFIRMED', 'Confirmed'), ('CANCELLED', 'Cancelled'), ('EXPIRED', 'Expired'), ('COMPLETED', 'Completed'), ('NO_SHOW', 'No Show')], db_index=True, default='CONFIRMED', max_length=20)),
                ('meeting_provider', models.CharField(default='JITSI', max_length=50)),
                ('meeting_url', models.CharField(blank=True, default='', max_length=500)),
                ('idempotency_key', models.CharField(db_index=True, max_length=120, unique=True)),
                ('cancellation_reason', models.TextField(blank=True, default='')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('cancelled_at', models.DateTimeField(blank=True, null=True)),
                ('mentee', models.ForeignKey(on_delete=django.db.models.deletion.RESTRICT, related_name='attended_bookings', to='mentees.menteeprofile')),
                ('mentor', models.ForeignKey(on_delete=django.db.models.deletion.RESTRICT, related_name='hosted_bookings', to='mentors.mentorprofile')),
                ('session_type', models.ForeignKey(on_delete=django.db.models.deletion.RESTRICT, related_name='bookings', to='mentors.sessiontype')),
            ],
            options={
                'ordering': ['-start_at'],
            },
        ),
        migrations.AddIndex(
            model_name='booking',
            index=models.Index(fields=['mentor', 'status', 'start_at'], name='bookings_bo_mentor__9ba0ef_idx'),
        ),
        migrations.AddIndex(
            model_name='booking',
            index=models.Index(fields=['mentee', 'status', 'start_at'], name='bookings_bo_mentee__6e6bb2_idx'),
        ),
        migrations.AddConstraint(
            model_name='booking',
            constraint=models.CheckConstraint(check=models.Q(('end_at__gt', models.F('start_at'))), name='booking_end_after_start'),
        ),
        migrations.RunSQL(
            sql="""
            DO $$
            BEGIN
                IF current_setting('server_version_num')::int > 0 THEN
                    CREATE EXTENSION IF NOT EXISTS btree_gist;
                    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'no_overlapping_mentor_bookings') THEN
                        ALTER TABLE bookings_booking
                        ADD CONSTRAINT no_overlapping_mentor_bookings
                        EXCLUDE USING gist (
                            mentor_id WITH =,
                            tsrange(start_at, end_at, '[)') WITH &&
                        )
                        WHERE (status IN ('PENDING', 'CONFIRMED'));
                    END IF;
                    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'no_overlapping_mentee_bookings') THEN
                        ALTER TABLE bookings_booking
                        ADD CONSTRAINT no_overlapping_mentee_bookings
                        EXCLUDE USING gist (
                            mentee_id WITH =,
                            tsrange(start_at, end_at, '[)') WITH &&
                        )
                        WHERE (status IN ('PENDING', 'CONFIRMED'));
                    END IF;
                END IF;
            EXCEPTION WHEN OTHERS THEN
                NULL;
            END $$;
            """,
            reverse_sql="""
            ALTER TABLE bookings_booking DROP CONSTRAINT IF EXISTS no_overlapping_mentor_bookings;
            ALTER TABLE bookings_booking DROP CONSTRAINT IF EXISTS no_overlapping_mentee_bookings;
            """
        ),
    ]

