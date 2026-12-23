import { BookingManageDetail } from "@/components/dashboard/booking-manage-detail";

export default function AdminBookingDetailPage() {
  return (
    <BookingManageDetail
      backHref="/dashboard/admin/bookings"
      backLabel="Back to all bookings"
    />
  );
}
