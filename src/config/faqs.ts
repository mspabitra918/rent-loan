import { site } from "@/config/site";
import { loanTermsText } from "@/lib/terms";

export type Faq = { question: string; answer: string };

const terms = loanTermsText();

/** Shown on the landing page. */
export const LANDING_FAQS: Faq[] = [
  {
    question: "Are you a direct lender?",
    answer: `Yes. ${site.companyName} makes the loan and is the company you repay. We do not pass your application around to a list of other lenders.`,
  },
  {
    question: "Will I be approved?",
    answer:
      "We cannot say until we have spoken with you and checked your details. Approval is not guaranteed.",
  },
  {
    question: "What happens after I apply?",
    answer:
      "We call you at the time you choose on the form. On the call we confirm who you are, go through your income and bank details, and explain the loan. You then hear our decision.",
  },
  {
    question: "Do you ask for my Social Security number?",
    answer:
      "Not on this form. Please do not type it into any box here or send it to us by text message.",
  },
  {
    question: "Which bank accounts can I use?",
    answer:
      "A checking or savings account in your name at a US bank or credit union. We cannot accept prepaid cards, or some online banks and banking apps.",
  },
];

/** Left out while applications do not need a texted code. */
export const PHONE_CODE_QUESTION = "Why do you need to confirm my mobile number?";

/** Added on the full FAQ page. */
export const MORE_FAQS: Faq[] = [
  {
    question: "What does a loan cost?",
    answer: `APR: ${terms.apr}. Fees: ${terms.fees}. Time to repay: ${terms.term}. Your loan agreement shows your exact cost before you sign.`,
  },
  {
    question: "Can I repay early?",
    answer: site.earlyRepaymentPolicy,
  },
  {
    question: "What if I cannot make a payment?",
    answer: `Call us on ${site.phone.display} before the due date so we can talk through what is possible. ${site.latePaymentPolicy}`,
  },
  {
    question: PHONE_CODE_QUESTION,
    answer:
      "So that we call the right person, and so nobody can apply using your number without you knowing.",
  },
  {
    question: "Why was my application stopped?",
    answer:
      "The most common reasons are that we do not lend in your state, that we cannot use the bank account or card you entered, or that we already have a recent application with the same phone number or email. The message on your screen says which one it was.",
  },
  {
    question: "How do I stop calls or texts?",
    answer:
      "Reply STOP to any text to stop texts. To stop calls, tell the person who calls you or contact us. Stopping marketing messages does not affect your application.",
  },
];
