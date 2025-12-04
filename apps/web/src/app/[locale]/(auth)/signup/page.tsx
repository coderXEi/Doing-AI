import Image from "next/image";
import { useTranslations } from "next-intl";

import { FcGoogle } from "react-icons/fc";

import { Link } from '@/i18n/routing';

import { Background } from "@/components/background";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const Signup = () => {
  const t = useTranslations('signup');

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
                <p className="text-muted-foreground">
                  {t('subtitle')}
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  <Input type="text" placeholder={t('name')} required />
                  <Input type="email" placeholder={t('email')} required />
                  <div>
                    <Input
                      type="password"
                      placeholder={t('password')}
                      required
                    />
                    <p className="text-muted-foreground mt-1 text-sm">
                      {t('passwordHint')}
                    </p>
                  </div>
                  <Button type="submit" className="mt-2 w-full">
                    {t('createAccount')}
                  </Button>
                  <Button variant="outline" className="w-full">
                    <FcGoogle className="mr-2 size-5" />
                    {t('signUpWithGoogle')}
                  </Button>
                </div>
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
