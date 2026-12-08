from rest_framework import serializers
from .models import MentorProfile, Skill, MentorSkill, SessionType
from apps.core.serializers import UserSerializer

class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ['id', 'name', 'slug']

class MentorSkillSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='skill.name', read_only=True)
    slug = serializers.CharField(source='skill.slug', read_only=True)

    class Meta:
        model = MentorSkill
        fields = ['id', 'skill', 'name', 'slug', 'proficiency_level']
        read_only_fields = ['id', 'name', 'slug']

class SessionTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = SessionType
        fields = [
            'id', 'mentor', 'name', 'description',
            'duration_minutes', 'price_amount', 'currency',
            'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'mentor', 'created_at', 'updated_at']

class MentorProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    skills = MentorSkillSerializer(many=True, read_only=True)
    session_types = serializers.SerializerMethodField()

    class Meta:
        model = MentorProfile
        fields = [
            'id', 'user', 'headline', 'bio',
            'years_experience', 'verification_status',
            'skills', 'session_types', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'verification_status', 'created_at', 'updated_at']

    def get_session_types(self, obj):
        active_sessions = obj.session_types.filter(is_active=True)
        return SessionTypeSerializer(active_sessions, many=True).data

class MentorProfileListSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    skills = MentorSkillSerializer(many=True, read_only=True)
    active_session_count = serializers.SerializerMethodField()
    min_price = serializers.SerializerMethodField()

    class Meta:
        model = MentorProfile
        fields = [
            'id', 'user', 'headline', 'bio',
            'years_experience', 'verification_status',
            'skills', 'active_session_count', 'min_price'
        ]

    def get_active_session_count(self, obj):
        return obj.session_types.filter(is_active=True).count()

    def get_min_price(self, obj):
        first = obj.session_types.filter(is_active=True).order_by('price_amount').first()
        return str(first.price_amount) if first else "0.00"

