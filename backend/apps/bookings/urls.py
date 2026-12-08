from django.urls import path
from .views import (
    BookingListCreateView,
    BookingDetailView,
    BookingCancelView,
    BookingRescheduleView,
    BookingConfirmView,
    BookingCompleteView,
    BookingNoShowView,
    BookingMeetingView
)
from apps.scorecards.views import BookingScorecardView

urlpatterns = [
    path('', BookingListCreateView.as_view(), name='booking-list-create'),
    path('<uuid:id>/', BookingDetailView.as_view(), name='booking-detail'),
    path('<uuid:id>/cancel/', BookingCancelView.as_view(), name='booking-cancel'),
    path('<uuid:id>/reschedule/', BookingRescheduleView.as_view(), name='booking-reschedule'),
    path('<uuid:id>/confirm/', BookingConfirmView.as_view(), name='booking-confirm'),
    path('<uuid:id>/complete/', BookingCompleteView.as_view(), name='booking-complete'),
    path('<uuid:id>/no-show/', BookingNoShowView.as_view(), name='booking-no-show'),
    path('<uuid:id>/meeting/', BookingMeetingView.as_view(), name='booking-meeting'),
    path('<uuid:booking_id>/scorecard/', BookingScorecardView.as_view(), name='booking-scorecard'),
]
