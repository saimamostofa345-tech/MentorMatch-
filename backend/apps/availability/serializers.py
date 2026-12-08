from rest_framework import serializers
from datetime import date
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from .models import AvailabilityRule, AvailabilityException

class AvailabilityRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = AvailabilityRule
        fields = [
            'id', 'mentor', 'weekday', 'start_time',
            'end_time', 'timezone', 'effective_from',
            'effective_until', 'is_active', 'created_at'
        ]
        read_only_fields = ['id', 'mentor', 'created_at']

    def validate_timezone(self, value):
        try:
            ZoneInfo(value)
        except (ZoneInfoNotFoundError, ValueError):
            raise serializers.ValidationError(f"'{value}' is not a valid IANA timezone string.")
        return value

    def validate(self, attrs):
        start = attrs.get('start_time')
        end = attrs.get('end_time')
        if start and end and end <= start:
            raise serializers.ValidationError({"end_time": "End time must be strictly after start time."})
        return attrs

class AvailabilityExceptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = AvailabilityException
        fields = [
            'id', 'mentor', 'start_at', 'end_at',
            'type', 'reason', 'created_at'
        ]
        read_only_fields = ['id', 'mentor', 'created_at']

    def validate(self, attrs):
        start = attrs.get('start_at')
        end = attrs.get('end_at')
        if start and end and end <= start:
            raise serializers.ValidationError({"end_at": "End timestamp must be strictly after start timestamp."})
        return attrs

class SlotQuerySerializer(serializers.Serializer):
    start_date = serializers.DateField(required=True)
    end_date = serializers.DateField(required=True)
    timezone = serializers.CharField(required=False, default='UTC')
    session_type_id = serializers.UUIDField(required=False, allow_null=True)

    def validate_timezone(self, value):
        try:
            ZoneInfo(value)
        except (ZoneInfoNotFoundError, ValueError):
            raise serializers.ValidationError(f"'{value}' is not a valid IANA timezone string.")
        return value

    def validate(self, attrs):
        if attrs['end_date'] < attrs['start_date']:
            raise serializers.ValidationError({"end_date": "end_date cannot precede start_date."})
        if (attrs['end_date'] - attrs['start_date']).days > 31:
            raise serializers.ValidationError({"end_date": "Maximum availability query window is 31 days."})
        return attrs

