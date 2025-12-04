import Image from "next/image";
import { useTranslations } from "next-intl";

import { ArrowRight } from "lucide-react";

import { DashedLine } from "../dashed-line";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";



export const Testimonials = ({
  className,
  dashedLineClassName,
}: {
  className?: string;
  dashedLineClassName?: string;
}) => {
  const t = useTranslations('home.testimonials');

  const items = [
    {
      quote: t('quotes.0'),
      author: t('authors.0.name'),
      role: t('authors.0.role'),
      company: t('authors.0.company'),
      image: "/testimonials/amy-chase.webp",
    },
    {
      quote: t('quotes.1'),
      author: t('authors.1.name'),
      role: t('authors.1.role'),
      company: t('authors.1.company'),
      image: "/testimonials/jonas-kotara.webp",
    },
    {
      quote: t('quotes.2'),
      author: t('authors.2.name'),
      role: t('authors.2.role'),
      company: t('authors.2.company'),
      image: "/testimonials/kevin-yam.webp",
    },
    {
      quote: t('quotes.3'),
      author: t('authors.3.name'),
      role: t('authors.3.role'),
      company: t('authors.3.company'),
      image: "/testimonials/kundo-marta.webp",
    },
    {
      quote: t('quotes.0'),
      author: t('authors.0.name'),
      role: t('authors.0.role'),
      company: t('authors.0.company'),
      image: "/testimonials/amy-chase.webp",
    },
    {
      quote: t('quotes.1'),
      author: t('authors.1.name'),
      role: t('authors.1.role'),
      company: t('authors.1.company'),
      image: "/testimonials/jonas-kotara.webp",
    },
    {
      quote: t('quotes.2'),
      author: t('authors.2.name'),
      role: t('authors.2.role'),
      company: t('authors.2.company'),
      image: "/testimonials/kevin-yam.webp",
    },
    {
      quote: t('quotes.3'),
      author: t('authors.3.name'),
      role: t('authors.3.role'),
      company: t('authors.3.company'),
      image: "/testimonials/kundo-marta.webp",
    },
  ];

  return (
    <>
      <section className={cn("overflow-hidden py-28 lg:py-32", className)}>
        <div className="container">
          <div className="space-y-4">
            <h2 className="text-2xl tracking-tight md:text-4xl lg:text-5xl">
              {t('title')}
            </h2>
            <p className="text-muted-foreground max-w-md leading-snug">
              {t('description')}
            </p>
            <Button variant="outline" className="shadow-md">
              {t('readStories')} <ArrowRight className="size-4" />
            </Button>
          </div>

          <div className="relative mt-8 -mr-[max(3rem,calc((100vw-80rem)/2+3rem))] md:mt-12 lg:mt-20">
            <Carousel
              opts={{
                align: "start",
                loop: true,
              }}
              className="w-full"
            >
              <CarouselContent className="">
                {items.map((testimonial, index) => (
                  <CarouselItem
                    key={index}
                    className="xl:basis-1/3.5 grow basis-4/5 sm:basis-3/5 md:basis-2/5 lg:basis-[28%] 2xl:basis-[24%]"
                  >
                    <Card className="bg-muted h-full overflow-hidden border-none">
                      <CardContent className="flex h-full flex-col p-0">
                        <div className="relative h-[288px] lg:h-[328px]">
                          <Image
                            src={testimonial.image}
                            alt={testimonial.author}
                            fill
                            className="object-cover object-top"
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between gap-10 p-6">
                          <blockquote className="font-display text-lg leading-none! font-medium md:text-xl lg:text-2xl">
                            {testimonial.quote}
                          </blockquote>
                          <div className="space-y-0.5">
                            <div className="text-primary font-semibold">
                              {testimonial.author}, {testimonial.role}
                            </div>
                            <div className="text-muted-foreground text-sm">
                              {testimonial.company}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="mt-8 flex gap-3">
                <CarouselPrevious className="bg-muted hover:bg-muted/80 static size-14.5 translate-x-0 translate-y-0 transition-colors [&>svg]:size-6 lg:[&>svg]:size-8" />
                <CarouselNext className="bg-muted hover:bg-muted/80 static size-14.5 translate-x-0 translate-y-0 transition-colors [&>svg]:size-6 lg:[&>svg]:size-8" />
              </div>
            </Carousel>
          </div>
        </div>
      </section>
      <DashedLine
        orientation="horizontal"
        className={cn("mx-auto max-w-[80%]", dashedLineClassName)}
      />
    </>
  );
};
