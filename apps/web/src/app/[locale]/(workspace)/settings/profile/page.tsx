'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useUser } from '@/provider/workspace';
import { Avatar, Button, Card, Form, Input, message, Upload } from 'antd';
import { Loader2, Plus } from 'lucide-react';
import type { UploadChangeParam, UploadFile } from 'antd/es/upload';
import * as api from '@/services/user';

interface ProfileFormData {
  avatar: string;
  nickName: string;
  userName: string;
  email: string;
  phonenumber: string;
}

export default function ProfilePage() {
  const t = useTranslations('workspace.settings.profile');
  const user = useUser();
  const [form] = Form.useForm<ProfileFormData>();
  const [loading, setLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);

  const [fileList, setFileList] = useState<UploadFile[]>([]);

  const defaultAvatarUrl =
    user?.avatar ||
    'https://img.clerk.com/eyJ0eXBlIjoicHJveHkiLCJzcmMiOiJodHRwczovL2ltYWdlcy5jbGVyay5kZXYvb2F1dGhfZ2l0aHViL2ltZ18zMVJQeVNaTWNueUN3dnIxdkh2U3ZEczV5R0YifQ';

  useEffect(() => {
    form.setFieldsValue({
      avatar: defaultAvatarUrl,
      nickName: user?.nickName || '',
      userName: user?.userName || '',
      email: user?.email || '',
      phonenumber: user?.phonenumber || '',
    });
  }, [user, form, defaultAvatarUrl]);

  const handleAvatarChange = (info: UploadChangeParam) => {
    const newFileList = info.fileList.slice(-1);
    setFileList(newFileList);

    if (info.file.status === 'uploading') {
      setAvatarLoading(true);
      return;
    }
    if (info.file.status === 'done') {
      setAvatarLoading(false);
      const newAvatarUrl =
        info.file.response?.url ||
        info.file.url ||
        URL.createObjectURL(info.file.originFileObj as Blob);
      form.setFieldValue('avatar', newAvatarUrl);
      message.success(t('avatarUpdateSuccess'));
    } else if (info.file.status === 'error') {
      setAvatarLoading(false);
      message.error(t('avatarUpdateError'));
    }
  };

  const uploadButton = (
    <div className="flex flex-col items-center justify-center">
      {avatarLoading ? <Loader2 className="animate-spin" size={24} /> : <Plus size={24} />}
      <div className="mt-2 text-sm">{t('uploadAvatar')}</div>
    </div>
  );

  const handleSubmit = async (values: ProfileFormData) => {
    setLoading(true);
    try {
      await api.updateProfile({
        nickName: values.nickName,
        email: values.email,
        phonenumber: values.phonenumber,
        avatar: values.avatar,
      });
      message.success(t('updateSuccess'));
    } catch (error: any) {
      message.error(t('updateError'));
    } finally {
      setLoading(false);
    }
  };

  const currentAvatarUrl = form.getFieldValue('avatar') || defaultAvatarUrl;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          {t('title')}
        </h2>
        <p className="text-neutral-500 dark:text-neutral-400 mt-1">{t('description')}</p>
      </div>

      <Card title={t('basicInfo')} className="border-neutral-200 dark:border-neutral-700">
        <Form form={form} layout="vertical" onFinish={handleSubmit} className="max-w-lg">
          <Form.Item label={t('avatar')} name="avatar" className="avatar-form-item">
            <div className="flex items-center gap-6">
              <Upload
                name="avatar"
                listType="picture-circle"
                className="avatar-uploader"
                showUploadList={false}
                accept="image/*"
                fileList={fileList}
                onChange={handleAvatarChange}
                customRequest={async ({ onSuccess, onError, file }) => {
                  try {
                    const res = await api.uploadAvatar(file as File);
                    const url = (res as any)?.data?.imgUrl;
                    if (url) {
                      form.setFieldValue('avatar', url);
                    }
                    onSuccess?.({ url });
                  } catch (error) {
                    onError?.(error as Error);
                  }
                }}
              >
                {currentAvatarUrl ? (
                  <Avatar
                    src={currentAvatarUrl}
                    size={96}
                    className="border-4 border-neutral-100 dark:border-neutral-800"
                  />
                ) : (
                  uploadButton
                )}
              </Upload>
              <div>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  {t('clickAvatarToChange')}
                </p>
                <p className="text-xs text-neutral-400 mt-1">{t('avatarFormat')}</p>
              </div>
            </div>
          </Form.Item>

          <Form.Item
            label={t('nickName')}
            name="nickName"
            rules={[{ required: true, message: t('nickNameRequired') }]}
          >
            <Input placeholder={t('nickNamePlaceholder')} />
          </Form.Item>

          <Form.Item
            label={t('userName')}
            name="userName"
            rules={[{ required: true, message: t('userNameRequired') }]}
          >
            <Input disabled placeholder={t('userNamePlaceholder')} />
          </Form.Item>

          <Form.Item
            label={t('email')}
            name="email"
            rules={[
              { required: true, message: t('emailRequired') },
              { type: 'email', message: t('emailInvalid') },
            ]}
          >
            <Input type="email" placeholder={t('emailPlaceholder')} />
          </Form.Item>

          <Form.Item
            label={t('phone')}
            name="phonenumber"
            rules={[
              {
                type: 'tel',
                message: t('phoneInvalid'),
              },
            ]}
          >
            <Input type="tel" placeholder={t('phonePlaceholder')} />
          </Form.Item>

          <Form.Item className="mb-0">
            <Button type="primary" htmlType="submit" loading={loading} className="w-full sm:w-auto">
              {t('save')}
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
