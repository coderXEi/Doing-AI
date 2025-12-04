"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";

import { FcGoogle } from "react-icons/fc";

import { Link } from "@/i18n/routing";

import { Background } from "@/components/background";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

import { useForm } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { toast } from "sonner";
import * as srv from "@/services";
import type { CreateUserPayload } from "@/types/api";

const Login = () => {
  const t = useTranslations("login");

  const form = useForm<any>({
    defaultValues: {
      userName: "",
      password: "",
      captchaDisabled: true,
    },
  });

  const router = useRouter();
  const searchParams = useSearchParams();

  const handleSubmit = async (values: any) => {
    try {
      const res = await srv.login({
        ...values,
      });

      if (!res.data) {
        // toast.error(t("tryAgain"));
        return;
      }

      toast.success(t("success"));

      localStorage.setItem("token", res.data.token);

      const redirectUrl = searchParams?.get("redirect") || "/wiki";
      router.push(redirectUrl);
    } catch (err) {
      // toast.error(t("error"));
    }
  };

  return (
    <Background>
      <section className="py-28 lg:pt-44 lg:pb-32">
        <div className="container">
          <div className="flex flex-col gap-4">
            <Card className="mx-auto w-full max-w-sm">
              <CardHeader className="flex flex-col items-center space-y-0">
                <Image
                  src="/logo.png"
                  alt="logo"
                  width={60}
                  height={60}
                  className="mb-7 dark:invert"
                />
                <p className="mb-2 text-2xl font-bold">{t("title")}</p>
                <p className="text-muted-foreground">{t("subtitle")}</p>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  <Form {...form}>
                    <form
                      onSubmit={form.handleSubmit(handleSubmit)}
                      className="space-y-4"
                    >
                      <FormField
                        control={form.control}
                        rules={{ required: t("username") }}
                        name="userName"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input {...field} placeholder={t("username")} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="password"
                        rules={{ required: t("password") }}
                        render={({ field }) => (
                          <FormItem className="mt-2">
                            <FormControl>
                              <Input
                                {...field}
                                type="password"
                                placeholder={t("password")}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <div className="flex justify-between">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="remember"
                            className="border-muted-foreground"
                          />
                          <label
                            htmlFor="remember"
                            className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            {t("rememberMe")}
                          </label>
                        </div>
                        <a
                          href="#"
                          className="text-primary text-sm font-medium"
                        >
                          {t("forgotPassword")}
                        </a>
                      </div>
                      <Button type="submit" className="mt-2 w-full">
                        {t("login")}
                      </Button>
                    </form>
                  </Form>
                  {/* <Button type="submit" className="mt-2 w-full">
                    {t("createAccount")}
                  </Button> */}
                  <Button variant="outline" className="w-full">
                    <FcGoogle className="mr-2 size-5" />
                    {t("signUpWithGoogle")}
                  </Button>
                </div>
                <div className="text-muted-foreground mx-auto mt-8 flex justify-center gap-1 text-sm">
                  <p>{t("noAccount")}</p>
                  <Link href="/signup" className="text-primary font-medium">
                    {t("signUp")}
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </Background>
  );
};

export default Login;
