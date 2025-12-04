import { useTranslations } from "next-intl";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { Link } from '@/i18n/routing';



export const FAQ = ({
  headerTag = "h2",
  className,
  className2,
}: {
  headerTag?: "h1" | "h2";
  className?: string;
  className2?: string;
}) => {
  const t = useTranslations('home.faq');

  const categories = [
    {
      title: t('categories.support'),
      questions: [
        {
          question: t('questions.0.question'),
          answer: t('questions.0.answer'),
        },
        {
          question: t('questions.1.question'),
          answer: t('questions.1.answer'),
        },
        {
          question: t('questions.2.question'),
          answer: t('questions.2.answer'),
        },
      ],
    },
    {
      title: t('categories.account'),
      questions: [
        {
          question: t('questions.1.question'),
          answer: t('questions.1.answer'),
        },
        {
          question: t('questions.2.question'),
          answer: t('questions.2.answer'),
        },
      ],
    },
    {
      title: t('categories.other'),
      questions: [
        {
          question: t('questions.1.question'),
          answer: t('questions.1.answer'),
        },
        {
          question: t('questions.2.question'),
          answer: t('questions.2.answer'),
        },
      ],
    },
  ];

  return (
    <section className={cn("py-28 lg:py-32", className)}>
      <div className="container max-w-5xl">
        <div className={cn("mx-auto grid gap-16 lg:grid-cols-2", className2)}>
          <div className="space-y-4">
            {headerTag === "h1" ? (
              <h1 className="text-2xl tracking-tight md:text-4xl lg:text-5xl">
                {t('title')}
              </h1>
            ) : (
              <h2 className="text-2xl tracking-tight md:text-4xl lg:text-5xl">
                {t('title')}
              </h2>
            )}
            <p className="text-muted-foreground max-w-md leading-snug lg:mx-auto">
                  <Link href="/contact" className="underline underline-offset-4">
                   {t('getInTouch')}
                  </Link>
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
  );
};
