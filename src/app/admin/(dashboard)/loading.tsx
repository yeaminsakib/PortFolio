import { LoadingRows } from "@/components/admin/ui";

export default function Loading() {
  return (
    <div>
      <div className="mb-6 h-8 w-56 animate-pulse rounded-lg bg-card" />
      <LoadingRows rows={6} />
    </div>
  );
}
