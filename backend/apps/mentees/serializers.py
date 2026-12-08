from rest_framework import serializers
from .models import MenteeProfile
from apps.core.serializers import UserSerializer

class MenteeProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = MenteeProfile
        fields = [
            'id', 'user', 'experience_level',
            'career_goals', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

