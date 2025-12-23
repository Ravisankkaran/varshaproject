from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views_api import (
    CarViewSet, BookingViewSet, PaymentViewSet, UserViewSet,
    register_view, login_view, logout_view, current_user, admin_dashboard,
    get_csrf_token
)

router = DefaultRouter()
router.register(r'cars', CarViewSet, basename='car')
router.register(r'bookings', BookingViewSet, basename='booking')
router.register(r'payments', PaymentViewSet, basename='payment')
router.register(r'users', UserViewSet, basename='user')

urlpatterns = [
    path('', include(router.urls)),
    path('auth/csrf/', get_csrf_token, name='api_csrf'),
    path('auth/register/', register_view, name='api_register'),
    path('auth/login/', login_view, name='api_login'),
    path('auth/logout/', logout_view, name='api_logout'),
    path('auth/me/', current_user, name='api_current_user'),
    path('admin/dashboard/', admin_dashboard, name='api_admin_dashboard'),
]

