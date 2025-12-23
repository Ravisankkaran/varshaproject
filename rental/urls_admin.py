from django.urls import path
from . import views_admin as admin_views


urlpatterns = [
    path('', admin_views.dashboard, name='admin_dashboard'),
    path('cars/', admin_views.car_list_admin, name='admin_car_list'),
    path('cars/add/', admin_views.car_create, name='admin_car_create'),
    path('cars/<int:pk>/edit/', admin_views.car_update, name='admin_car_update'),
    path('cars/<int:pk>/delete/', admin_views.car_delete, name='admin_car_delete'),
    path('bookings/', admin_views.booking_list_admin, name='admin_booking_list'),
    path('bookings/<int:pk>/', admin_views.booking_detail_admin, name='admin_booking_detail'),
]


