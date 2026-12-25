import { redirect } from "next/navigation";
export default async function RegisterPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string" && (key.startsWith("utm_") || key === "ref")) query.set(key, value);
  }
  redirect(`/partner/apply${query.size ? `?${query}` : ""}`);
}
