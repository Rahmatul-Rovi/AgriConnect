import Link from "next/link";
import { ChevronDown, MessageCircleQuestion, ArrowRight } from "lucide-react";
import SectionHeading from "./SectionHeading";

const faqs = [
  {
    q: "How do I place an order?",
    a: "Browse products, add them to your cart and go to checkout. You need a free account to place an order, and you can sign up with email or Google in under a minute.",
  },
  {
    q: "Can I buy from different sellers in one order?",
    a: "Yes. Your cart can hold products from many stores. Each seller prepares and ships their own part, and you can track every item separately from the My Orders page.",
  },
  {
    q: "How do I pay?",
    a: "Currently we support cash on delivery. You pay in cash when you receive your products, so there is no need to share any card or bank details.",
  },
  {
    q: "What are the delivery charges?",
    a: "Delivery costs ৳70 inside Dhaka and ৳120 outside Dhaka. The charge applies per seller, because each seller delivers their own products. You see the exact amount at checkout before you place the order.",
  },
  {
    q: "Can I cancel an order?",
    a: "A seller can cancel an item before it is shipped, and the stock goes back to the shop. If you want to change or cancel something, contact the seller or our support as early as possible.",
  },
  {
    q: "How can I become a seller?",
    a: "Create an account, click Become a Seller in the menu and fill in a short application. Our admin reviews it, and you get a notification once your store is approved.",
  },
  {
    q: "What does AgriConnect charge sellers?",
    a: "Sellers pay a small commission only when an order is delivered. There is no joining fee, and every seller can see exactly how their earnings are calculated on their dashboard.",
  },
];

export default function FAQ() {
  return (
    <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        {/* Left */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow="FAQ"
            title="Questions? We have answers"
            subtitle="Everything you need to know about buying and selling on AgriConnect."
          />

          <div className="mt-8 rounded-3xl border border-primary-100 bg-primary-50/60 p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 text-white">
              <MessageCircleQuestion className="h-6 w-6" />
            </span>
            <p className="mt-4 font-semibold text-ink">Still have a question?</p>
            <p className="mt-1 text-sm text-ink-muted">
              Browse the marketplace or apply to sell. Our team reviews every new store personally.
            </p>
            <Link
              href="/become-seller"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary-700 hover:gap-3 hover:underline"
            >
              Apply as a seller <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Right: accordion */}
        <div className="space-y-3">
          {faqs.map((f, i) => (
            <details
              key={f.q}
              name="faq"
              open={i === 0}
              className="group rounded-2xl border border-line bg-white transition-colors open:border-primary-300 open:shadow-lg open:shadow-primary-900/5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700 transition-transform duration-300 group-open:rotate-180 group-open:bg-primary-600 group-open:text-white">
                  <ChevronDown className="h-5 w-5" />
                </span>
              </summary>
              <p className="px-5 pb-5 leading-relaxed text-ink-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}