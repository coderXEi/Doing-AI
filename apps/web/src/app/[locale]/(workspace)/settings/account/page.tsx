'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Card, Form, Input, message } from 'antd';
import { Lock, Loader2 } from 'lucide-react';
import * as api from '@/services/user';
import { useRouter } from '@bprogress/next';

interface PasswordFormData {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function AccountPage() {
  const t = useTranslations('workspace.settings.account');
  const [form] = Form.useForm<PasswordFormData>();
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (values: PasswordFormData) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error(t('passwordMismatch'));
      return;
    }

    setLoading(true);
    try {
      const res: any = await api.updatePassword({
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      });
      if (res?.code === 200) {
        message.success(t('passwordUpdateSuccess'));
        setTimeout(() => {
          router.push('/wiki');
        }, 500);
      } else {
        message.error(res?.msg || t('passwordUpdateError'));
      }
    } catch (error: any) {
      // `request` 拦截器会以 `{ code, msg }` 作为 reject 值，兼容原始 axios 错误结构
      const errorMsg =
        error?.msg || error?.response?.data?.msg || error?.message || t('passwordUpdateError');
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          {t('title')}
        </h2>
        <p className="text-neutral-500 dark:text-neutral-400 mt-1">{t('description')}</p>
      </div>

      <Card title={t('changePassword')} className="border-neutral-200 dark:border-neutral-700">
        <Form form={form} layout="vertical" onFinish={handleSubmit} className="max-w-md">
          <Form.Item
            label={t('oldPassword')}
            name="oldPassword"
            rules={[{ required: true, message: t('oldPasswordRequired') }]}
          >
            <Input.Password
              placeholder={t('oldPasswordPlaceholder')}
              prefix={<Lock size={16} className="text-neutral-400" />}
            />
          </Form.Item>

          <Form.Item
            label={t('newPassword')}
            name="newPassword"
            dependencies={['oldPassword']}
            rules={[
              { required: true, message: t('newPasswordRequired') },
              { min: 6, message: t('passwordMinLength') },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('oldPassword') !== value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error(t('passwordSameAsOld')));
                },
              }),
            ]}
          >
            <Input.Password
              placeholder={t('newPasswordPlaceholder')}
              prefix={<Lock size={16} className="text-neutral-400" />}
            />
          </Form.Item>

          <Form.Item
            label={t('confirmPassword')}
            name="confirmPassword"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: t('confirmPasswordRequired') },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error(t('passwordMismatch')));
                },
              }),
            ]}
          >
            <Input.Password
              placeholder={t('confirmPasswordPlaceholder')}
              prefix={<Lock size={16} className="text-neutral-400" />}
            />
          </Form.Item>

          <Form.Item className="mb-0">
            <Button type="primary" htmlType="submit" loading={loading} className="w-full sm:w-auto">
              {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
              {t('submit')}
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
