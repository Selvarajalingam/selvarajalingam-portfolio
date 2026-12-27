import type { PortfolioContent } from "@/lib/content/schema";

export function ResumeLinks({ resume }: { resume: PortfolioContent["resume"] }) {
  if (!resume) return <p className="lead-copy">Resume updating. A current PDF will be available here when it&apos;s ready.</p>;
  return <><p className="lead-copy">{resume.label}</p><p className="actions" style={{ marginTop: 22 }}><a className="btn solid" href={resume.src} target="_blank" rel="noopener noreferrer">View PDF<span className="sr-only"> (opens in a new tab)</span></a><a className="go" href={resume.src} download>Download PDF</a></p></>;
}
