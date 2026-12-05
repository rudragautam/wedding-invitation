import { Invitation } from "@/components/Invitation";
import { homeInvite } from "@/data/invites";

/** The plain address: shows the events set under "home" in content/invites.json. */
export default function Home() {
  return <Invitation events={homeInvite} />;
}
