import { ventureAssociation } from "@/lib/content/ventures";

export function CompanyRole() {
  return <div className="role"><div><p>{ventureAssociation.title}</p><p>{ventureAssociation.organisation}</p></div><p>{ventureAssociation.summary}</p></div>;
}
