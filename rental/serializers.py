from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Car, Booking, Payment


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'is_staff']
        read_only_fields = ['id', 'is_staff']


class CarSerializer(serializers.ModelSerializer):
    fuel_type_display = serializers.CharField(source='get_fuel_type_display', read_only=True)
    
    class Meta:
        model = Car
        fields = ['id', 'name', 'brand', 'registration_number', 'seat_count', 
                  'fuel_type', 'fuel_type_display', 'daily_rate', 'image', 
                  'description', 'is_available']
        read_only_fields = ['id']


class BookingSerializer(serializers.ModelSerializer):
    car = CarSerializer(read_only=True)
    car_id = serializers.IntegerField(write_only=True)
    user = UserSerializer(read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Booking
        fields = ['id', 'user', 'car', 'car_id', 'start_date', 'end_date', 
                  'pickup_location', 'drop_location', 'status', 'status_display', 
                  'total_amount', 'created_at']
        read_only_fields = ['id', 'user', 'total_amount', 'created_at']


class PaymentSerializer(serializers.ModelSerializer):
    booking = BookingSerializer(read_only=True)
    booking_id = serializers.IntegerField(write_only=True)
    method_display = serializers.CharField(source='get_method_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Payment
        fields = ['id', 'booking', 'booking_id', 'amount', 'method', 'method_display',
                  'status', 'status_display', 'transaction_id', 'paid_at']
        read_only_fields = ['id', 'transaction_id', 'paid_at']

