from django.urls import path
from .views import SessionTypeListCreateView, SessionTypeDetailView

urlpatterns = [
    path('', SessionTypeListCreateView.as_view(), name='session-type-list-create'),
    path('<uuid:id>/', SessionTypeDetailView.as_view(), name='session-type-detail'),
]

