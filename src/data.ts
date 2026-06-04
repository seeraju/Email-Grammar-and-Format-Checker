import { EmailTask } from "./types";

export const SAMPLE_EMAILS = [
  {
    id: "sample-1",
    title: "Apology for Late Deliverable",
    recipient: "client.partner@acmecorp.com",
    subject: "delayed project files sorry!",
    targetTone: "professional",
    originalText: `Hey,

Im sorry for getting this to you late. The team was super busy and we kinda forgot to send the final files on friday. I know we missed the deadline big time but its ready now. My bad entirely. Please find it attached here.

Hope you arnt to mad at us and still want to work together. Let me know if there's any updates.

Thanks,
alex`,
    description: "Contains severe contractions, casual grammar ('My bad', 'super busy'), punctuation mistakes, spelling glitches ('arnt to mad'), and generic sign-off."
  },
  {
    id: "sample-2",
    title: "Project Budget Approval Request",
    recipient: "finance.director@globalcorp.com",
    subject: "budget update",
    targetTone: "persuasive",
    originalText: `Hi there director,

i am writing to ask if you can look at the Q3 budget again. we need more money for the new website. its very important because the old website is very slow and sucks. our competitors have better stuff. we need like 15000 dollars more so we can hire a freelancer to make it pretty.

i need you to approve this ASAP so we can start next week. what do you think?

Regard,
Steve from Marketing`,
    description: "Contains capitalization failures, unprofessional vocabulary ('sucks', 'pretty'), lack of financial persuasion elements, and poor greeting protocols."
  },
  {
    id: "sample-3",
    title: "Overdue Invoice Friendly Reminder",
    recipient: "billing@vendorpartner.net",
    subject: "pay your bills please",
    targetTone: "confident",
    originalText: `deal billing dept,

hope your doing well. this is Steve here. you didnt pay invoice #4059 yet. it was due like three weeks ago. i really need this cash soon to pay my own guys. can you look into this and let me know why you are taking so long?

send the money via bank transfer right now if possible.

cheers,
Steve`,
    description: "Contains typos ('deal' instead of 'dear', 'your' instead of 'you're'), excessive demanding statements, informal slang ('my own guys'), and unprofessional subjects."
  }
];

export const INITIAL_TASKS: EmailTask[] = [
  {
    id: "task-1",
    title: "Apology for Late Deliverable",
    recipient: "client.partner@acmecorp.com",
    originalText: SAMPLE_EMAILS[0].originalText,
    status: "Draft",
    priority: "High",
    lastModified: "2026-06-03T14:22:00Z",
    targetTone: "professional",
    correctionsCount: 8
  },
  {
    id: "task-2",
    title: "Project Budget Approval Request",
    recipient: "finance.director@globalcorp.com",
    originalText: SAMPLE_EMAILS[1].originalText,
    status: "In Review",
    priority: "High",
    lastModified: "2026-06-04T02:10:00Z",
    targetTone: "persuasive",
    correctionsCount: 11
  },
  {
    id: "task-3",
    title: "Overdue Invoice Friendly Reminder",
    recipient: "billing@vendorpartner.net",
    originalText: SAMPLE_EMAILS[2].originalText,
    status: "Draft",
    priority: "Medium",
    lastModified: "2026-06-02T10:05:00Z",
    targetTone: "confident",
    correctionsCount: 12
  },
  {
    id: "task-4",
    title: "Quarterly Team Update Draft",
    recipient: "all-team@midsizeorg.com",
    originalText: `Hi Team,\n\nI wanted to say thanks for the great work this quarter. We did lots of sales. Keep going.\n\nBest,\nSarah`,
    status: "Ready to Send",
    priority: "Low",
    lastModified: "2026-06-04T05:00:00Z",
    targetTone: "friendly",
    correctedText: `Dear Team,\n\nI want to express my sincere appreciation for your outstanding work throughout this quarter. Thanks to your collective efforts, we achieved significant sales growth. Let's keep up this great momentum.\n\nWarm regards,\nSarah`,
    correctionsCount: 4
  },
  {
    id: "task-5",
    title: "Draft Outline to Board",
    recipient: "board@academictrust.org",
    originalText: `Dear Board Members,\n\nPlease find attached the agenda for the upcoming meeting on June 15th. We will review our financial goals. let us know if you have questions.`,
    status: "Spelling Fixed",
    priority: "Medium",
    lastModified: "2026-06-01T09:12:00Z",
    targetTone: "professional",
    correctedText: `Dear Board Members,\n\nPlease find attached the agenda for our upcoming meeting on June 15th. We will review our financial projections. Please let us know if you have any questions.\n\nSincerely,\nExecutive Office`,
    correctionsCount: 2
  }
];
