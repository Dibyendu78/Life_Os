from django.urls import path
from Account.views import register_view, login_view, logout_view, activate, check_auth_view

urlpatterns = [
    path('register/', register_view, name='register'),
    path('login/', login_view, name='login'),
    path('logout/', logout_view, name='logout'),
    path('activate/<uidb64>/<token>/', activate, name='activate'),
    path('check/', check_auth_view, name='check_auth'),
]
