from django.urls import path
from .views import (
    AvailabilityRuleListCreateView,
    AvailabilityRuleDetailView,
    AvailabilityExceptionListCreateView,
    AvailabilityExceptionDetailView,
    MentorAvailabilitySlotsView
)

urlpatterns = [
    path('rules/', AvailabilityRuleListCreateView.as_view(), name='availability-rule-list-create'),
    path('rules/<uuid:id>/', AvailabilityRuleDetailView.as_view(), name='availability-rule-detail'),
    path('exceptions/', AvailabilityExceptionListCreateView.as_view(), name='availability-exception-list-create'),
    path('exceptions/<uuid:id>/', AvailabilityExceptionDetailView.as_view(), name='availability-exception-detail'),
    path('mentors/<uuid:id>/', MentorAvailabilitySlotsView.as_view(), name='availability-mentor-slots'),
]

