from decimal import Decimal

from django.contrib import messages
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.core.paginator import Paginator
from django.db.models import Q
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone

from .forms import RegisterForm, BookingForm
from .models import Booking, Car, Payment


def home(request):
    cars = Car.objects.filter(is_available=True)[:6]
    return render(request, "rental/user/home.html", {"cars": cars})


def register_view(request):
    if request.method == "POST":
        form = RegisterForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, "Registration successful. Please log in.")
            return redirect("login")
    else:
        form = RegisterForm()
    return render(request, "rental/user/register.html", {"form": form})


def login_view(request):
    if request.method == "POST":
        username = request.POST.get("username")
        password = request.POST.get("password")
        user = authenticate(request, username=username, password=password)
        if user:
            login(request, user)
            return redirect("home")
        messages.error(request, "Invalid username or password.")
    return render(request, "rental/user/login.html")


@login_required
def logout_view(request):
    logout(request)
    return redirect("home")


def car_list(request):
    cars_qs = Car.objects.filter(is_available=True)
    query = request.GET.get("q")
    fuel = request.GET.get("fuel")
    if query:
        cars_qs = cars_qs.filter(Q(name__icontains=query) | Q(brand__icontains=query))
    if fuel:
        cars_qs = cars_qs.filter(fuel_type=fuel)
    paginator = Paginator(cars_qs, 9)
    page_number = request.GET.get("page")
    cars = paginator.get_page(page_number)
    return render(request, "rental/user/car_list.html", {"cars": cars})


def car_detail(request, pk):
    car = get_object_or_404(Car, pk=pk)
    return render(request, "rental/user/car_detail.html", {"car": car})


@login_required
def booking_create(request, pk):
    car = get_object_or_404(Car, pk=pk)
    if request.method == "POST":
        form = BookingForm(request.POST)
        if form.is_valid():
            booking = form.save(commit=False)
            if booking.end_date <= booking.start_date:
                messages.error(request, "End date must be after start date.")
            else:
                overlap = Booking.objects.filter(
                    car=car,
                    start_date__lte=booking.end_date,
                    end_date__gte=booking.start_date,
                ).exclude(status="CANCELLED")
                if overlap.exists():
                    messages.error(
                        request,
                        "This car is already booked for the selected dates.",
                    )
                else:
                    num_days = (booking.end_date - booking.start_date).days
                    booking.user = request.user
                    booking.car = car
                    booking.total_amount = Decimal(num_days) * car.daily_rate
                    booking.status = "PENDING"
                    booking.save()
                    messages.success(
                        request, "Booking created. Please proceed to payment."
                    )
                    return redirect("booking_payment", pk=booking.pk)
    else:
        form = BookingForm()
    return render(request, "rental/user/booking_create.html", {"form": form, "car": car})


@login_required
def booking_payment(request, pk):
    booking = get_object_or_404(Booking, pk=pk, user=request.user)
    if request.method == "POST":
        method = request.POST.get("method", "CASH")
        payment, _ = Payment.objects.get_or_create(
            booking=booking,
            defaults={"amount": booking.total_amount, "method": method},
        )
        payment.method = method
        payment.status = "PAID"
        payment.save()

        booking.status = "APPROVED"
        booking.save()

        messages.success(request, "Payment successful. Your booking is approved.")
        return redirect("my_bookings")

    return render(request, "rental/user/booking_payment.html", {"booking": booking})


@login_required
def my_bookings(request):
    bookings = Booking.objects.filter(user=request.user).select_related("car").order_by(
        "-created_at"
    )
    today = timezone.now().date()
    upcoming = bookings.filter(start_date__gte=today).order_by("start_date").first()
    context = {
        "bookings": bookings,
        "total_bookings": bookings.count(),
        "upcoming_booking": upcoming,
    }
    return render(request, "rental/user/booking_list.html", context)


