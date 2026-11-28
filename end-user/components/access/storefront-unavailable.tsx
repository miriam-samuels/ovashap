import { EmptyState } from "@/components/ui/empty-state";

export function StorefrontUnavailable() {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <EmptyState title="This storefront isn’t available">
        Check the link you were given, or contact the business that shared it.
      </EmptyState>
    </div>
  );
}
