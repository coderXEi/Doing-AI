'use client';

import React, { useRef, useState } from 'react';

import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';

import { Link } from '@/i18n/routing';
import { Spin, Divider } from 'antd';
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

const SignIn = () => {
  const t = useTranslations('signin');
  const [signinLoading, setSigninLoading] = useState(false);
  const [socialProvider, setSocialProvider] = useState<'google' | 'github' | null>(null);

  const form = useForm<any>({
    defaultValues: {
      userName: '',
      password: '',
      captchaDisabled: true,
    },
  });

  const router = useRouter();
  const searchParams = useSearchParams();

  const clearAuth = async () => {
    await authClient.signOut();
    localStorage.removeItem('token');
    document.cookie = 'token=; path=/; max-age=0; SameSite=Lax';
  };

  const onSignIn = async (values: any) => {
    if (signinLoading) return;
    await clearAuth();
    setSigninLoading(true);
    try {
      const res = await api.login({
        ...values,
      });
      if (!res.data) {
        setSigninLoading(false);
        // toast.error(t("tryAgain"));
        return;
      }
      toast.success(t('success'), {
        position: 'top-center',
      });
      localStorage.setItem('token', res.data.token);
      document.cookie = `token=${res.data.token}; path=/; max-age=604800; SameSite=Lax`;

      setSigninLoading(false);
      const redirectUrl = searchParams?.get('redirect') || '/wiki';
      router.push(redirectUrl);
    } catch (err) {
      setSigninLoading(false);
      // toast.error(t("error"));
    }
  };

  const onSignInSocial = async (provider: 'google' | 'github') => {
    if (socialProvider) return;
    await clearAuth();
    setSocialProvider(provider);
    try {
      await authClient.signIn.social({
        provider,
        callbackURL: '/wiki',
        errorCallbackURL: '/error',
      });
      toast.success(t('success'), {
        position: 'top-center',
      });
    } finally {
      setSocialProvider(null);
    }
  };

  const isBlocking = signinLoading || socialProvider !== null;

  return (
    <section className="w-full flex-1 flex items-center justify-center h-screen overflow-hidden">
      <div className="container">
        <div className="flex flex-col gap-4">
          <Card className="mx-auto w-full max-w-sm">
            <CardHeader className="flex flex-col items-center space-y-0">
              <Image src="/logo.png" alt="logo" width={60} height={60} className="mb-7" />
              <p className="mb-2 text-2xl font-bold">{t('title')}</p>
              <p className="text-muted-foreground">{t('subtitle')}</p>
            </CardHeader>
            <CardContent>
              <div className="grid">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSignIn)} className="space-y-4">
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
                    <Button type="submit" className="mt-2 w-full" disabled={isBlocking}>
                      {signinLoading && (
                        <Spin
                          spinning={signinLoading}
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
                      {t('signIn')}
                    </Button>
                  </form>
                </Form>
                <Divider plain>{t('or')}</Divider>
                <div className="grid gap-3">
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={() => onSignInSocial('google')}
                    disabled={isBlocking}
                  >
                    {socialProvider === 'google' ? (
                      <Spin
                        spinning={socialProvider === 'google'}
                        size="small"
                        indicator={<LoadingOutlined spin />}
                        styles={{
                          indicator: {
                            marginRight: 8,
                          },
                        }}
                      />
                    ) : (
                      <FcGoogle className="mr-2 size-5" />
                    )}
                    {t('signUpWithGoogle')}
                  </Button>
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={() => onSignInSocial('github')}
                    disabled={isBlocking}
                  >
                    {socialProvider === 'github' ? (
                      <Spin
                        spinning={socialProvider === 'github'}
                        size="small"
                        indicator={<LoadingOutlined spin />}
                        styles={{
                          indicator: {
                            marginRight: 8,
                          },
                        }}
                      />
                    ) : (
                      <FaGithub className="mr-2 size-5" />
                    )}
                    {t('signUpWithGithub')}
                  </Button>
                </div>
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

export default SignIn;
