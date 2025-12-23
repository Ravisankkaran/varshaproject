from django.contrib.admin.views.decorators import staff_member_required
from django.core.paginator import Paginator
from django.db.models import Sum
from django.shortcuts import get_object_or_404, redirect, render

from .forms import CarForm
from .models import Booking, Car, Payment


@staff_member_required
def dashboard(request):
    total_cars = Car.objects.count()
    active_bookings = Booking.objects.exclude(
        status__in=["COMPLETED", "CANCELLED"]
    ).count()
    pending_bookings = Booking.objects.filter(status="PENDING").count()
    total_revenue = (
        Payment.objects.filter(status="PAID").aggregate(total=Sum("amount"))["total"]
        or 0
    )

    context = {
        "total_cars": total_cars,
        "active_bookings": active_bookings,
        "pending_bookings": pending_bookings,
        "total_revenue": total_revenue,
    }
    return render(request, "rental/admin/dashboard.html", context)


@staff_member_required
def car_list_admin(request):
    cars = Car.objects.all()
    return render(request, "rental/admin/car_list.html", {"cars": cars})


@staff_member_required
def car_create(request):
    if request.method == "POST":
        form = CarForm(request.POST, request.FILES)
        if form.is_valid():
            form.save()
            return redirect("admin_car_list")
    else:
        form = CarForm()
    return render(request, "rental/admin/car_form.html", {"form": form})


@staff_member_required
def car_update(request, pk):
    car = get_object_or_404(Car, pk=pk)
    if request.method == "POST":
        form = CarForm(request.POST, request.FILES, instance=car)
        if form.is_valid():
            form.save()
            return redirect("admin_car_list")
    else:
        form = CarForm(instance=car)
    return render(request, "rental/admin/car_form.html", {"form": form})


@staff_member_required
def car_delete(request, pk):
    car = get_object_or_404(Car, pk=pk)
    if request.method == "POST":
        car.delete()
        return redirect("admin_car_list")
    return render(request, "rental/admin/car_confirm_delete.html", {"car": car})


@staff_member_required
def booking_list_admin(request):
    bookings_qs = Booking.objects.select_related("car", "user").order_by("-created_at")
    status = request.GET.get("status")
    if status:
        bookings_qs = bookings_qs.filter(status=status)
    paginator = Paginator(bookings_qs, 15)
    page_number = request.GET.get("page")
    bookings = paginator.get_page(page_number)
    return render(request, "rental/admin/booking_list.html", {"bookings": bookings})


@staff_member_required
def booking_detail_admin(request, pk):
    booking = get_object_or_404(Booking, pk=pk)
    if request.method == "POST":
        new_status = request.POST.get("status")
        if new_status in dict(Booking.STATUS_CHOICES):
            booking.status = new_status
            booking.save()
            return redirect("admin_booking_detail", pk=booking.pk)
    return render(request, "rental/admin/booking_detail.html", {"booking": booking})


