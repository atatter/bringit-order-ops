import { redirect } from "next/navigation";

/**
 * The baseline app has no separate home/dashboard surface. The order
 * list is the primary entry point per the PRD.
 */
export default function Home() {
  redirect("/orders");
}
