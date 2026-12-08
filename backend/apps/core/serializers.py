from rest_framework import serializers
from django.contrib.auth import authenticate
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from .models import User, UserRole

class UserSerializer(serializers.ModelSerializer):
    profile_id = serializers.SerializerMethodField()
    full_name = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'email', 'first_name', 'last_name', 'full_name',
            'role', 'timezone', 'is_active', 'date_joined',
            'profile_id'
        ]
        read_only_fields = ['id', 'full_name', 'date_joined', 'is_active', 'profile_id']

    def get_profile_id(self, obj):
        if obj.role == UserRole.MENTOR and hasattr(obj, 'mentor_profile'):
            return str(obj.mentor_profile.id)
        if obj.role == UserRole.MENTEE and hasattr(obj, 'mentee_profile'):
            return str(obj.mentee_profile.id)
        return None

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = [
            'id', 'email', 'password', 'first_name',
            'last_name', 'role', 'timezone'
        ]
        extra_kwargs = {
            'email': {'required': True},
            'role': {'required': True},
        }

    def validate_timezone(self, value):
        try:
            ZoneInfo(value)
        except (ZoneInfoNotFoundError, ValueError):
            raise serializers.ValidationError(f"'{value}' is not a valid IANA timezone string.")
        return value

    def create(self, validated_data):
        from apps.mentors.models import MentorProfile
        from apps.mentees.models import MenteeProfile

        password = validated_data.pop('password')
        user = User.objects.create_user(password=password, **validated_data)

        # Create linked domain profile
        if user.role == UserRole.MENTOR:
            MentorProfile.objects.create(user=user)
        elif user.role == UserRole.MENTEE:
            MenteeProfile.objects.create(user=user)

        return user

class UserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        if email and password:
            user = authenticate(email=email, password=password)
            if not user:
                raise serializers.ValidationError("Unable to log in with provided credentials.")
            if not user.is_active:
                raise serializers.ValidationError("User account is disabled.")
            attrs['user'] = user
            return attrs
        raise serializers.ValidationError("Must include 'email' and 'password'.")

