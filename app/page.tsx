import { auth } from "@/auth";
import HomeClient from "./HomeClient";

export default async function Home() {
  const session = await auth();
  const user = session?.user
    ? {
        name: session.user.name ?? null,
        email: session.user.email ?? null,
        isPremium: (session.user as { isPremium?: boolean }).isPremium ?? false,
      }
    : null;

  return <HomeClient user={user} />;
}
