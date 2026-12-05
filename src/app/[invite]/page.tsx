import { notFound } from "next/navigation";
import { Invitation } from "@/components/Invitation";
import { inviteFor, inviteLinks } from "@/data/invites";

/** One static page per guest link in content/invites.json (e.g. /nimantran). */
export function generateStaticParams() {
  return inviteLinks.map((l) => ({ invite: l.slug }));
}

export default async function GuestInvite({ params }: PageProps<"/[invite]">) {
  const { invite } = await params;
  const events = inviteFor(invite.toLowerCase());
  if (!events) notFound();
  return <Invitation events={events} />;
}
