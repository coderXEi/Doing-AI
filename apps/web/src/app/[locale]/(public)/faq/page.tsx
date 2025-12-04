import React from "react";
import { useTranslations } from "next-intl";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Background } from "@/components/background";
import { Testimonials } from "@/components/blocks/testimonials";
import { DashedLine } from "@/components/dashed-line";
import { Link } from '@/i18n/routing';
import { cn } from "@/lib/utils";

const FAQPage = () => {
  const t = useTranslations('faq');

  const categories = [
    {
      title: "Support",
      questions: [
        {
          question: "How do I get started?",
          answer: "You can get started by signing up for a free account and exploring our features.",
        },
        {
          question: "What features are included?",
          answer: "Our platform includes project management, team collaboration, and analytics tools.",
        },
        {
          question: "How can I contact support?",
          answer: "You can reach our support team through the contact form or email us directly.",
        },
      ],
    },
    {
      title: "Account",
      questions: [
        {
          question: "How do I change my password?",
          answer: "You can change your password in your account settings.",
        },
        {
          question: "Can I delete my account?",
          answer: "Yes, you can delete your account from the account settings page.",
        },
      ],
    },
    {
      title: "Other",
      questions: [
        {
          question: "Do you offer refunds?",
          answer: "Yes, we offer refunds within 30 days of purchase.",
        },
        {
          question: "Is my data secure?",
          answer: "Yes, we use industry-standard encryption to protect your data.",
        },
      ],
    },
  ];

  return (
    <Background>
      <section className={cn("py-28 lg:py-32 lg:pt-44 lg:pb-32")}>
        <div className="container max-w-5xl">
          <div className={cn("mx-auto grid gap-16 max-w-xl lg:grid-cols-1 text-center")}>
            <div className="space-y-4">
              <h1 className="text-2xl tracking-tight md:text-4xl lg:text-5xl">
                {t('title')}
              </h1>
              <p className="text-muted-foreground max-w-md leading-snug lg:mx-auto">
                {/* 如果您找不到所需内容，<Link href="/contact" className="underline underline-offset-4">{t('getInTouch')}</Link>。 */}
              </p>
            </div>

            <div className="grid gap-6 text-start">
              {categories.map((category, categoryIndex) => (
                <div key={category.title} className="">
                  <h3 className="text-muted-foreground border-b py-4">
                    {category.title}
                  </h3>
                  <Accordion type="single" collapsible className="w-full">
                    {category.questions.map((item, i) => (
                      <AccordionItem key={i} value={`${categoryIndex}-${i}`}>
                        <AccordionTrigger>{item.question}</AccordionTrigger>
                        <AccordionContent className="text-muted-foreground">
                          {item.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <DashedLine className="mx-auto max-w-xl" />
      <Testimonials dashedLineClassName="hidden" />
    </Background>
  );
};

export default FAQPage;
