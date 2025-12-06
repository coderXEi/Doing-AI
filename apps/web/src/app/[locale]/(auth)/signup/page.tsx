'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState, useRef, useEffect } from 'react';

import { FcGoogle } from 'react-icons/fc';

import { Link } from '@/i18n/routing';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import { Background } from '@/components/background';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';

const Signup = () => {
  const t = useTranslations('signup');
  const [showEmailSuggestions, setShowEmailSuggestions] = useState(false);
  const [emailSuggestions, setEmailSuggestions] = useState<string[]>([]);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const emailDropdownRef = useRef<HTMLDivElement>(null);
  const mergeRefs =
    (...refs: any[]) =>
    (value: any) => {
      refs.forEach((ref) => {
        if (typeof ref === 'function') ref(value);
        else if (ref) (ref as any).current = value;
      });
    };
  // 定义注册表单验证 schema
  const signupSchema = z.object({
    name: z.string().min(1, t('nameRequired')),
    email: z.email(t('emailInvalid')),
    password: z
      .string()
      .min(8, t('passwordMinLength'))
      .regex(/(?=.*[a-z])/, t('passwordLowercase'))
      .regex(/(?=.*[A-Z])/, t('passwordUppercase'))
      .regex(/(?=.*\d)/, t('passwordNumber')),
  });

  type SignupFormData = z.infer<typeof signupSchema>;

  // 常见邮箱后缀
  const emailDomains = [
    'gmail.com',
    'yahoo.com',
    'hotmail.com',
    'outlook.com',
    'icloud.com',
    'qq.com',
    '163.com',
  ];

  // 初始化表单
  const form = useForm<SignupFormData>({
    // 待修复类型
    resolver: zodResolver(signupSchema as any),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
    // 添加mode选项启用实时验证
    mode: 'onChange',
  });

  // 处理表单提交
  const onSubmit = async (data: SignupFormData) => {
    try {
      // 这里可以添加注册逻辑
      console.log('Signup data:', data);
      // 提交成功后的处理
    } catch (error) {
      console.error('Signup error:', error);
    }
  };

  // 处理邮箱输入变化
  const handleEmailChange = (value: string) => {
    if (!value.includes('@')) {
      // 生成建议的完整邮箱地址
      const suggestions = emailDomains.map((domain) => `${value}@${domain}`);
      setEmailSuggestions(suggestions);
      setShowEmailSuggestions(value.length > 0);
    } else {
      // 如果已包含@，解析本地部分并生成建议
      const [localPart] = value.split('@');
      if (localPart) {
        const suggestions = emailDomains.map((domain) => `${localPart}@${domain}`);
        setEmailSuggestions(suggestions);
        setShowEmailSuggestions(true);
      } else {
        setShowEmailSuggestions(false);
      }
    }
  };

  // 选择邮箱建议
  const selectEmailSuggestion = (email: string) => {
    form.setValue('email', email, { shouldValidate: true, shouldDirty: true });
    setShowEmailSuggestions(false);
    // 聚焦到下一个字段
    form.setFocus('password');
  };

  // 点击外部关闭下拉框
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        emailDropdownRef.current &&
        !emailDropdownRef.current.contains(event.target as Node) &&
        emailInputRef.current &&
        !emailInputRef.current.contains(event.target as Node)
      ) {
        setShowEmailSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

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
                <p className="mb-2 text-2xl font-bold">{t('title')}</p>
                <p className="text-muted-foreground">{t('subtitle')}</p>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
                    {/* 姓名输入框 */}
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input {...field} placeholder={t('name')} className="w-full" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* 邮箱输入框和下拉建议 */}
                    <div className="relative" ref={emailDropdownRef}>
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input
                                {...field}
                                ref={mergeRefs(field.ref, emailInputRef)}
                                placeholder={t('email')}
                                className="w-full"
                                onFocus={() => handleEmailChange(field.value)}
                                onChange={(e) => {
                                  field.onChange(e);
                                  handleEmailChange(e.target.value);
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* 邮箱后缀下拉建议 */}
                      {showEmailSuggestions && emailSuggestions.length > 0 && (
                        <div
                          className="absolute z-10 mt-1 w-full rounded-md border border-gray-200 bg-white shadow-lg dark:border-gray-800 dark:bg-gray-900"
                          style={{ maxHeight: '200px', overflowY: 'auto', scrollbarWidth: 'thin' }}
                        >
                          {emailSuggestions.map((email, index) => (
                            <div
                              key={index}
                              className="cursor-pointer px-3 py-2 text-sm text-gray-900 hover:bg-gray-100 dark:text-gray-100 dark:hover:bg-gray-800"
                              onClick={() => selectEmailSuggestion(email)}
                            >
                              {email}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 密码输入框 */}
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input
                              {...field}
                              type="password"
                              placeholder={t('password')}
                              className="w-full"
                            />
                          </FormControl>
                          {/* <p className="text-muted-foreground mt-1 text-sm">{t('passwordHint')}</p> */}
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* 注册按钮 */}
                    <Button
                      type="submit"
                      className="mt-2 w-full"
                      disabled={!form.formState.isValid}
                    >
                      {t('createAccount')}
                    </Button>

                    {/* Google 注册按钮 */}
                    <Button variant="outline" className="w-full">
                      <FcGoogle className="mr-2 size-5" />
                      {t('signUpWithGoogle')}
                    </Button>
                  </form>
                </Form>

                {/* 登录链接 */}
                <div className="text-muted-foreground mx-auto mt-8 flex justify-center gap-1 text-sm">
                  <p>{t('haveAccount')}</p>
                  <Link href="/login" className="text-primary font-medium">
                    {t('logIn')}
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

export default Signup;
