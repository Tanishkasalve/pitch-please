import { cookies } from "next/headers";
import { state } from "../lib/db";
import Show from "./show";
export default async function Home() {
  const token = (await cookies()).get("pitch-session")?.value || "";
  return <Show initial={await state(token)} />;
}
