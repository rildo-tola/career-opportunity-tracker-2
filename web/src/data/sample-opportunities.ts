import type { NavItem, Opportunity, StatMetric } from "@/types/opportunity";

export const DASHBOARD_NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview" },
  { id: "internships", label: "Internships" },
  { id: "freelance", label: "Freelance Leads" },
  { id: "settings", label: "Settings" },
];

/**
 * Sample opportunities used to populate the initial frontend dashboard.
 * These are static placeholder records (not connected to a database).
 */
export const SAMPLE_OPPORTUNITIES: Opportunity[] = [
  {
    id: "opp-1",
    type: "Internship",
    organizationName: "Northwind Cloud",
    title: "Software Engineering Intern (Frontend)",
    location: "London, UK",
    workArrangement: "Hybrid",
    deadline: "2026-12-18",
    status: "Interview",
    updatedAtLabel: "Updated 2 days ago",
  },
  {
    id: "opp-2",
    type: "Freelance",
    organizationName: "Greenleaf Bakery",
    title: "Custom Ordering Website Redesign",
    location: "Remote",
    workArrangement: "Remote",
    deadline: "2026-12-15",
    status: "Proposal Sent",
    updatedAtLabel: "Updated 3 days ago",
  },
  {
    id: "opp-3",
    type: "Internship",
    organizationName: "Kestrel FinTech",
    title: "Junior Full-Stack Developer Intern",
    location: "Manchester, UK",
    workArrangement: "On-site",
    deadline: "2026-12-22",
    status: "Applied",
    updatedAtLabel: "Updated 4 days ago",
  },
  {
    id: "opp-4",
    type: "Internship",
    organizationName: "CivicData Labs",
    title: "Product Engineering Intern",
    location: "Bristol, UK",
    workArrangement: "Remote",
    deadline: null,
    status: "Offer",
    updatedAtLabel: "Updated 5 days ago",
  },
  {
    id: "opp-5",
    type: "Freelance",
    organizationName: "Studio Alder",
    title: "Portfolio & Case Study Web App",
    location: "Remote",
    workArrangement: "Remote",
    deadline: "2026-12-20",
    status: "Contacted",
    updatedAtLabel: "Updated 1 week ago",
  },
  {
    id: "opp-6",
    type: "Internship",
    organizationName: "Brightpath Robotics",
    title: "Web Platform Summer Intern",
    location: "Cambridge, UK",
    workArrangement: "Hybrid",
    deadline: "2027-01-10",
    status: "Preparing",
    updatedAtLabel: "Updated 1 week ago",
  },
];

/**
 * Computes summary card figures directly from the sample opportunities array
 * so the displayed counts stay consistent with the sample list.
 */
export function buildSampleStats(opportunities: Opportunity[]): StatMetric[] {
  const total = opportunities.length;
  const submitted = opportunities.filter((item) =>
    [
      "Applied",
      "Assessment",
      "Interview",
      "Offer",
      "Proposal Sent",
      "Meeting",
      "Won",
    ].includes(item.status)
  ).length;
  const interviews = opportunities.filter(
    (item) => item.status === "Interview" || item.status === "Meeting"
  ).length;
  const offers = opportunities.filter(
    (item) => item.status === "Offer" || item.status === "Won"
  ).length;

  return [
    {
      id: "total",
      label: "Total Opportunities",
      value: total,
      helperText: "Sample internship & freelance records",
    },
    {
      id: "submitted",
      label: "Applications Submitted",
      value: submitted,
      helperText: "Includes applied & proposal stages",
    },
    {
      id: "interviews",
      label: "Interviews",
      value: interviews,
      helperText: "Active interview or client meetings",
    },
    {
      id: "offers",
      label: "Offers",
      value: offers,
      helperText: "Offers received or projects won",
    },
  ];
}
