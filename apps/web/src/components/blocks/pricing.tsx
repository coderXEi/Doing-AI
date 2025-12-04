"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";



export const Pricing = ({ className }: { className?: string }) => {
  const [isAnnual, setIsAnnual] = useState(true);
  const t = useTranslations('home.pricing');

  const plans = [
    {
      name: t('plans.free.name'),
      monthlyPrice: t('plans.free.price'),
      yearlyPrice: t('plans.free.price'),
      description: t('plans.free.description'),
      features: t('plans.free.features').split('|'),
    },
    {
      name: t('plans.startup.name'),
      monthlyPrice: t('plans.startup.monthlyPrice'),
      yearlyPrice: t('plans.startup.yearlyPrice'),
      features: t('plans.startup.features').split('|'),
    },
    {
      name: t('plans.enterprise.name'),
      monthlyPrice: t('plans.enterprise.monthlyPrice'),
      yearlyPrice: t('plans.enterprise.yearlyPrice'),
      features: t('plans.enterprise.features').split('|'),
    },
  ];

  return (
    <section className={cn("py-28 lg:py-32", className)}>
      <div className="container max-w-5xl">
        <div className="space-y-4 text-center">
          <h2 className="text-2xl tracking-tight md:text-4xl lg:text-5xl">
            {t('title')}
          </h2>
          <p className="text-muted-foreground mx-auto max-w-xl leading-snug text-balance">
            {t('description')}
          </p>
        </div>

        <div className="mt-8 grid items-start gap-5 text-start md:mt-12 md:grid-cols-3 lg:mt-20">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={`${
                plan.name === "Startup"
                  ? "outline-primary origin-top outline-4"
                  : ""
              }`}
            >
              <CardContent className="flex flex-col gap-7 px-6 py-5">
                <div className="space-y-2">
                  <h3 className="text-foreground font-semibold">{plan.name}</h3>
                  <div className="space-y-1">
                    <div className="text-muted-foreground text-lg font-medium">
                      {isAnnual ? plan.yearlyPrice : plan.monthlyPrice}{" "}
                      {plan.name !== "Free" && (
                        <span className="text-muted-foreground">
                          {t('perUser')}/
                          {isAnnual ? t('perYear') : t('perMonth')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {plan.name !== "Free" ? (
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={isAnnual}
                      onCheckedChange={() => setIsAnnual(!isAnnual)}
                      aria-label="Toggle annual billing"
                    />
                    <span className="text-sm font-medium">{t('billedAnnually')}</span>
                  </div>
                ) : (
                  <span className="text-muted-foreground text-sm">
                    {plan.description}
                  </span>
                )}

                <div className="space-y-3">
                  {plan.features.map((feature) => (
                    <div
                      key={feature}
                      className="text-muted-foreground flex items-center gap-1.5"
                    >
                      <Check className="size-5 shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button
                  className="w-fit"
                  variant={plan.name === t('plans.startup.name') ? "default" : "outline"}
                >
                  {t('getStarted')}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
