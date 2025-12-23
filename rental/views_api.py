from decimal import Decimal
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db.models import Q, Sum
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from rest_framework import status, viewsets, serializers
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Car, Booking, Payment
from .serializers import (
    CarSerializer, BookingSerializer, PaymentSerializer, UserSerializer
)


class CarViewSet(viewsets.ModelViewSet):
    queryset = Car.objects.all()
    serializer_class = CarSerializer
    permission_classes = [AllowAny]
    
    def get_queryset(self):
        queryset = Car.objects.all()
        is_available = self.request.query_params.get('available', None)
        search = self.request.query_params.get('search', None)
        fuel_type = self.request.query_params.get('fuel', None)
        
        if is_available == 'true':
            queryset = queryset.filter(is_available=True)
        
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(brand__icontains=search)
            )
        
        if fuel_type:
            queryset = queryset.filter(fuel_type=fuel_type)
        
        return queryset
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminUser()]
        return [AllowAny()]


class BookingViewSet(viewsets.ModelViewSet):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Booking.objects.select_related('car', 'user').all()
        return Booking.objects.filter(user=user).select_related('car')
    
    def perform_create(self, serializer):
        car_id = serializer.validated_data['car_id']
        car = Car.objects.get(pk=car_id)
        
        start_date = serializer.validated_data['start_date']
        end_date = serializer.validated_data['end_date']
        
        if end_date <= start_date:
            raise serializers.ValidationError("End date must be after start date.")
        
        # Check for overlapping bookings
        overlap = Booking.objects.filter(
            car=car,
            start_date__lte=end_date,
            end_date__gte=start_date,
        ).exclude(status='CANCELLED')
        
        if overlap.exists():
            raise serializers.ValidationError(
                "This car is already booked for the selected dates."
            )
        
        num_days = (end_date - start_date).days
        total_amount = Decimal(num_days) * car.daily_rate
        
        serializer.save(
            user=self.request.user,
            car=car,
            total_amount=total_amount,
            status='PENDING'
        )


class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Payment.objects.select_related('booking', 'booking__car', 'booking__user').all()
        return Payment.objects.filter(booking__user=user).select_related('booking', 'booking__car')
    
    def perform_create(self, serializer):
        booking_id = serializer.validated_data['booking_id']
        booking = Booking.objects.get(pk=booking_id)
        
        if booking.user != self.request.user:
            raise serializers.ValidationError("You can only pay for your own bookings.")
        
        payment = serializer.save(
            booking=booking,
            amount=booking.total_amount,
            status='PAID',
            transaction_id=f"TXN{booking_id}{int(timezone.now().timestamp())}",
            paid_at=timezone.now()
        )
        
        booking.status = 'APPROVED'
        booking.save()


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    username = request.data.get('username', '').strip()
    email = request.data.get('email', '').strip()
    password = request.data.get('password', '')
    
    # Validate required fields
    if not username:
        return Response(
            {'error': 'Username is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if not password:
        return Response(
            {'error': 'Password is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Validate password length
    if len(password) < 8:
        return Response(
            {'error': 'Password must be at least 8 characters long.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Check if username already exists
    if User.objects.filter(username=username).exists():
        return Response(
            {'error': 'Username already exists.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Check if email already exists (if provided)
    if email and User.objects.filter(email=email).exists():
        return Response(
            {'error': 'Email already exists.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        user = User.objects.create_user(
            username=username,
            email=email or '',
            password=password
        )
        return Response(
            {'message': 'User created successfully.', 'user_id': user.id},
            status=status.HTTP_201_CREATED
        )
    except ValueError as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )
    except Exception as e:
        import traceback
        error_msg = str(e)
        # Handle Django validation errors
        if hasattr(e, 'messages'):
            error_msg = ', '.join(e.messages)
        return Response(
            {'error': f'Registration failed: {error_msg}'},
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')
    
    user = authenticate(request, username=username, password=password)
    if user:
        from django.contrib.auth import login
        login(request, user)
        # Ensure session is saved
        request.session.save()
        response = Response({
            'message': 'Login successful.',
            'user': UserSerializer(user).data
        })
        return response
    return Response(
        {'error': 'Invalid credentials.'},
        status=status.HTTP_401_UNAUTHORIZED
    )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    from django.contrib.auth import logout
    logout(request)
    return Response({'message': 'Logout successful.'})


@api_view(['GET'])
@permission_classes([AllowAny])
def get_csrf_token(request):
    from django.middleware.csrf import get_token
    from django.views.decorators.csrf import ensure_csrf_cookie
    token = get_token(request)
    response = Response({'csrfToken': token})
    # Ensure CSRF cookie is set
    response.set_cookie('csrftoken', token, samesite='Lax', httponly=False)
    return response


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):
    # Debug: Check if user is authenticated
    if not request.user.is_authenticated:
        return Response(
            {'error': 'User not authenticated', 'session_key': request.session.session_key if hasattr(request.session, 'session_key') else None},
            status=status.HTTP_401_UNAUTHORIZED
        )
    return Response(UserSerializer(request.user).data)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_dashboard(request):
    total_cars = Car.objects.count()
    active_bookings = Booking.objects.exclude(
        status__in=['COMPLETED', 'CANCELLED']
    ).count()
    pending_bookings = Booking.objects.filter(status='PENDING').count()
    total_revenue = (
        Payment.objects.filter(status='PAID').aggregate(total=Sum('amount'))['total'] or 0
    )
    
    return Response({
        'total_cars': total_cars,
        'active_bookings': active_bookings,
        'pending_bookings': pending_bookings,
        'total_revenue': float(total_revenue)
    })


class UserViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdminUser]
