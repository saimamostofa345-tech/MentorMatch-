from rest_framework import serializers
from .models import Booking, BookingStatus
from apps.mentors.serializers import SessionTypeSerializer
from apps.core.serializers import UserSerializer

class BookingCreateSerializer(serializers.Serializer):
    mentor_id = serializers.UUIDField(required=True)
    session_type_id = serializers.UUIDField(required=True)
    start_at = serializers.DateTimeField(required=True)
    end_at = serializers.DateTimeField(required=True)
    idempotency_key = serializers.CharField(required=True, max_length=120)

    def validate(self, attrs):
        if attrs['end_at'] <= attrs['start_at']:
            raise serializers.ValidationError({"end_at": "end_at must be strictly after start_at."})
        return attrs

class BookingSerializer(serializers.ModelSerializer):
    session_type = SessionTypeSerializer(read_only=True)
    mentor_name = serializers.CharField(source='mentor.user.full_name', read_only=True)
    mentor_email = serializers.EmailField(source='mentor.user.email', read_only=True)
    mentee_name = serializers.CharField(source='mentee.user.full_name', read_only=True)
    mentee_email = serializers.EmailField(source='mentee.user.email', read_only=True)
    has_scorecard = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = [
            'id', 'mentor', 'mentee', 'session_type',
            'mentor_name', 'mentor_email', 'mentee_name', 'mentee_email',
            'start_at', 'end_at', 'status', 'meeting_provider',
            'idempotency_key', 'cancellation_reason', 'has_scorecard',
            'created_at', 'updated_at', 'cancelled_at'
        ]
        read_only_fields = fields

    def get_has_scorecard(self, obj):
        return hasattr(obj, 'scorecard')

class BookingCancelSerializer(serializers.Serializer):
    reason = serializers.CharField(required=False, allow_blank=True, default='')

class BookingRescheduleSerializer(serializers.Serializer):
    start_at = serializers.DateTimeField(required=True)
    end_at = serializers.DateTimeField(required=True)

    def validate(self, attrs):
        if attrs['end_at'] <= attrs['start_at']:
            raise serializers.ValidationError({"end_at": "end_at must be strictly after start_at."})
        return attrs

