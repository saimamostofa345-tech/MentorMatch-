from django.urls import path
from .views import (
    MentorListView,
    MentorDetailView,
    MentorMeProfileView,
    MentorSkillListView,
    MentorMeSkillUpdateView
)
from apps.availability.views import MentorAvailabilitySlotsView

urlpatterns = [
    path('', MentorListView.as_view(), name='mentor-list'),
    path('me/', MentorMeProfileView.as_view(), name='mentor-me-profile'),
    path('me/skills/', MentorMeSkillUpdateView.as_view(), name='mentor-me-skills'),
    path('<uuid:id>/', MentorDetailView.as_view(), name='mentor-detail'),
    path('<uuid:id>/skills/', MentorSkillListView.as_view(), name='mentor-skills'),
    path('<uuid:id>/availability/', MentorAvailabilitySlotsView.as_view(), name='mentor-availability-slots'),
]
