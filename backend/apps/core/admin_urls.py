from django.urls import path
from .admin_views import MentorVerificationListView, MentorVerifyActionView, AdminReportsView

urlpatterns = [
    path('mentor-verifications/', MentorVerificationListView.as_view(), name='admin-mentor-verifications'),
    path('mentors/<uuid:id>/verify/', MentorVerifyActionView.as_view(), name='admin-mentor-verify'),
    path('reports/', AdminReportsView.as_view(), name='admin-reports'),
]

