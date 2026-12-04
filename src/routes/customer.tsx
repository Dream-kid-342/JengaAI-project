import { createFileRoute } from "@tanstack/react-router";
import { CustomerPortalView } from "@/components/portal/CustomerPortalView";

export const Route = createFileRoute("/customer")({
  head: () => ({
    meta: [
      { title: "Customer Portal | GreenLedger Mombasa" },
      {
        name: "description",
        content:
          "Customer portal for tracking your waste collector's live Mombasa route, verified diversion records, and PDF receipts.",
      },
    ],
  }),
  component: CustomerPortalView,
});
