import type { FAQEntry } from '../_lib/verticals/types';

/** FAQs every vertical shows; a vertical's own come after them. */
export const baseFaqs: FAQEntry[] = [
  {
    question: 'How do I know if my workflow is a good AI agent candidate?',
    answer:
      'Good candidates are repetitive (weekly or daily), follow rules you could explain, pull data from several tools, and keep getting delayed because they are tedious. If you catch yourself saying "someone should really automate this", it probably is one.',
  },
  {
    question: 'Is my business the right size?',
    answer:
      "It depends on the workflow, not the headcount. If repetitive operations eat 10+ hours a week and slow your growth, we should talk. If you're still finding product-market fit, a spreadsheet may serve you better. For larger companies I'm a better fit for one department or one painful workflow than a company-wide rollout: we prove it there first.",
  },
  {
    question: 'What happens if the AI makes a mistake?',
    answer:
      'We design for it. Critical actions wait for your approval: the agent drafts the proposal, you send it. Everything else is logged with the reasoning behind each decision, so mistakes are easy to spot and fix, and you tune the approval thresholds over time.',
  },
  {
    question: 'Do the agents replace my employees?',
    answer:
      'No. They take over the tedious parts of the job. The agent reads and sorts 50 emails; your team closes the deal with the qualified lead.',
  },
  {
    question: 'What do you need from me to start?',
    answer:
      'Access to the tools we connect, 2–3 hours in the first week to walk me through the workflow and its edge cases, and a 20-minute check-in every 48 hours during the build.',
  },
  {
    question: 'Do I own the code?',
    answer:
      'Yes: the code, the documentation and the deployment instructions. Change it, hand it to another developer or shut it down. No lock-in.',
  },
  {
    question: 'What does it cost after launch?',
    answer:
      "Nothing to me. You pay your cloud provider for hosting ($30–200/month) and the AI provider for usage (usually $50–500/month, depending on volume), directly and without markup. I estimate both on the free call. If usage grows, I can help you cut it with cheaper models or more human checkpoints.",
  },
  {
    question: 'Do you offer refunds?',
    answer:
      "Yes. If after the free call and the architecture you decide it isn't right for you, you get 100% back. If the finished system fails to do what we scoped, you get your money back. Changing your mind mid-build we talk through case by case.",
  },
];
