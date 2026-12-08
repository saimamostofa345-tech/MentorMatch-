from django.urls import path
from .views import MenteeMeProfileView

urlpatterns = [
    path('me/', MenteeMeProfileView.as_view(), name='mentee-me-profile'),
]

