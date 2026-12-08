from rest_framework import permissions

class IsMentor(permissions.BasePermission):
    """Allows access only to authenticated users with MENTOR role."""

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.role == 'MENTOR'
        )

class IsMentee(permissions.BasePermission):
    """Allows access only to authenticated users with MENTEE role."""

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.role == 'MENTEE'
        )

class IsPlatformAdmin(permissions.BasePermission):
    """Allows access only to platform administrators."""

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (request.user.role == 'ADMIN' or request.user.is_staff or request.user.is_superuser)
        )

class IsOwnerMentor(permissions.BasePermission):
    """Object-level permission allowing only the owner mentor to edit/delete."""

    def has_object_permission(self, request, view, obj):
        if hasattr(obj, 'mentor'):
            return obj.mentor.user_id == request.user.id
        if hasattr(obj, 'user_id'):
            return obj.user_id == request.user.id
        return False

class IsBookingParticipant(permissions.BasePermission):
    """Object-level permission allowing only the booking's mentor or mentee to view."""

    def has_object_permission(self, request, view, obj):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.role == 'ADMIN' or user.is_staff:
            return True
        return (obj.mentor.user_id == user.id) or (obj.mentee.user_id == user.id)

