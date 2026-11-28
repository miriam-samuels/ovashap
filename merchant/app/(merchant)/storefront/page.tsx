import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";

export default function StorefrontPage() {
  redirect(ROUTES.storefront.branding);
}
