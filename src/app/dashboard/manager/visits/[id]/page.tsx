import { BookingManageDetail } from "@/components/dashboard/booking-manage-detail";

export default function ManagerVisitDetailPage() {
  return (
    <BookingManageDetail
      backHref="/dashboard/manager/visits"
      backLabel="Back to visit requests"
    />
  );
}
