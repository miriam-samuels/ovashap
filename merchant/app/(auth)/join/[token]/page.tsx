import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";

export default async function JoinPage(props: PageProps<"/join/[token]">) {
  const { token } = await props.params;
  redirect(`${ROUTES.auth.signUp}?token=${encodeURIComponent(token)}`);
}
