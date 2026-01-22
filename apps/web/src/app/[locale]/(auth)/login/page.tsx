'use client';

import React, { useState } from 'react';

import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { FcGoogle } from 'react-icons/fc';

import { Link } from '@/i18n/routing';
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';

import { useForm } from 'react-hook-form';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@bprogress/next';

import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { toast } from 'sonner';
import * as api from '@/services/user';
import { authClient } from '@/provider/workspace';

const Login = () => {
  const t = useTranslations('login');
  const [loading, setLoading] = useState(false);

  const form = useForm<any>({
    defaultValues: {
      userName: '',
      password: '',
      captchaDisabled: true,
    },
  });

  const router = useRouter();
  const searchParams = useSearchParams();

  const handleSubmit = async (values: any) => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await api.login({
        ...values,
      });

      if (!res.data) {
        setLoading(false);
        // toast.error(t("tryAgain"));
        return;
      }

      toast.success(t('success'), {
        position: 'top-center',
      });
      localStorage.setItem('token', res.data.token);
      setLoading(false);
      const redirectUrl = searchParams?.get('redirect') || '/wiki';
      router.push(redirectUrl);
    } catch (err) {
      setLoading(false);
      // toast.error(t("error"));
    }
  };

  const loginGoogle = async () => {
    await authClient.signIn.social({
      /**
       * The social provider ID
       * @example "github", "google", "apple"
       */
      provider: 'google',
      /**
       * A URL to redirect after the user authenticates with the provider
       * @default "/"
       */
      callbackURL: '/dashboard',
      /**
       * A URL to redirect if an error occurs during the sign in process
       */
      errorCallbackURL: '/error',
      /**
       * A URL to redirect if the user is newly registered
       */
      // newUserCallbackURL: '/welcome',
      // /**
      //  * disable the automatic redirect to the provider.
      //  * @default false
      //  */
      // disableRedirect: true,
    });
  };

  return (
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
              <p className="mb-2 text-2xl font-bold">{t('title')}</p>
              <p className="text-muted-foreground">{t('subtitle')}</p>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      rules={{ required: t('username') }}
                      name="userName"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input {...field} placeholder={t('username')} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="password"
                      rules={{ required: t('password') }}
                      render={({ field }) => (
                        <FormItem className="mt-2">
                          <FormControl>
                            <Input {...field} type="password" placeholder={t('password')} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <div className="flex justify-between">
                      <div className="flex items-center space-x-2">
                        <Checkbox id="remember" className="border-muted-foreground" />
                        <label
                          htmlFor="remember"
                          className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {t('rememberMe')}
                        </label>
                      </div>
                      <a href="#" className="text-primary text-sm font-medium">
                        {t('forgotPassword')}
                      </a>
                    </div>
                    <Button type="submit" className="mt-2 w-full">
                      {loading && (
                        <Spin
                          spinning={loading}
                          size="small"
                          indicator={<LoadingOutlined spin />}
                          styles={{
                            indicator: {
                              color: '#fff',
                              marginRight: 8,
                            },
                          }}
                        />
                      )}
                      {t('login')}
                    </Button>
                  </form>
                </Form>
                {/* <Button type="submit" className="mt-2 w-full">
                    {t("createAccount")}
                  </Button> */}
                <Button variant="secondary" className="w-full" onClick={loginGoogle}>
                  <FcGoogle className="mr-2 size-5" />
                  {t('signUpWithGoogle')}
                </Button>
              </div>
              <div className="text-muted-foreground mx-auto mt-8 flex justify-center gap-1 text-sm">
                <p>{t('noAccount')}</p>
                <Link href="/signup" className="text-primary font-medium">
                  {t('signUp')}
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default Login;
