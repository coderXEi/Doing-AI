import React, { useState } from 'react';
import { Modal, Form, Input, Select, Button, Switch } from 'antd';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import type { ExtensionMarketplace } from '@/services/marketplace';

interface CreateExtensionModalProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (data: Partial<ExtensionMarketplace>) => Promise<void>;
}

export const CreateExtensionModal: React.FC<CreateExtensionModalProps> = ({
  visible,
  onClose,
  onCreate,
}) => {
  const t = useTranslations('workspace.marketplace.create');
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: any) => {
    try {
      setLoading(true);
      await onCreate(values);
      toast.success(t('submit'));
      form.resetFields();
      onClose();
    } catch (error) {
      console.error('Failed to create extension:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={visible} onCancel={onClose} title={t('title')} footer={null} width={600}>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          version: '1.0.0',
          featured: false,
          official: false,
          verified: false,
        }}
      >
        <Form.Item
          name="name"
          label={t('name')}
          rules={[{ required: true, message: 'Please enter extension name' }]}
        >
          <Input placeholder={t('name')} />
        </Form.Item>

        <Form.Item name="displayName" label={t('displayName')}>
          <Input placeholder={t('displayName')} />
        </Form.Item>

        <Form.Item name="description" label={t('description')}>
          <Input.TextArea placeholder={t('description')} rows={3} />
        </Form.Item>

        <div className="grid grid-cols-2 gap-4">
          <Form.Item name="category" label={t('category')}>
            <Select placeholder={t('category')}>
              <Select.Option value="utility">Utility</Select.Option>
              <Select.Option value="development">Development</Select.Option>
              <Select.Option value="productivity">Productivity</Select.Option>
              <Select.Option value="entertainment">Entertainment</Select.Option>
              <Select.Option value="education">Education</Select.Option>
              <Select.Option value="games">Games</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="version" label={t('version')}>
            <Input placeholder="1.0.0" />
          </Form.Item>
        </div>

        <Form.Item
          name="author"
          label={t('author')}
          rules={[{ required: true, message: 'Please enter author name' }]}
        >
          <Input placeholder={t('author')} />
        </Form.Item>

        <div className="grid grid-cols-2 gap-4">
          <Form.Item name="authorUrl" label={t('authorUrl')}>
            <Input placeholder="https://example.com" />
          </Form.Item>

          <Form.Item name="homepageUrl" label={t('homepageUrl')}>
            <Input placeholder="https://example.com" />
          </Form.Item>
        </div>

        <Form.Item name="repositoryUrl" label={t('repositoryUrl')}>
          <Input placeholder="https://github.com/example/extension" />
        </Form.Item>

        <div className="grid grid-cols-2 gap-4">
          <Form.Item name="license" label={t('license')}>
            <Select placeholder={t('license')}>
              <Select.Option value="MIT">MIT</Select.Option>
              <Select.Option value="Apache-2.0">Apache-2.0</Select.Option>
              <Select.Option value="GPL-3.0">GPL-3.0</Select.Option>
              <Select.Option value="BSD-3-Clause">BSD-3-Clause</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="tags" label={t('tags')}>
            <Select mode="tags" placeholder={t('tags')} style={{ width: '100%' }} />
          </Form.Item>
        </div>

        <div className="space-y-4">
          <Form.Item name="featured" valuePropName="checked" label={t('featured')}>
            <Switch />
          </Form.Item>

          <Form.Item name="official" valuePropName="checked" label={t('official')}>
            <Switch />
          </Form.Item>

          <Form.Item name="verified" valuePropName="checked" label={t('verified')}>
            <Switch />
          </Form.Item>
        </div>

        {/* AI Configuration Section */}
        <div className="space-y-4 border-t pt-4">
          <h3 className="text-lg font-semibold">{t('aiConfiguration')}</h3>

          <Form.Item name="systemPrompt" label={t('systemPrompt')}>
            <Input.TextArea
              placeholder="Enter system prompt for the AI..."
              rows={3}
              maxLength={2000}
              showCount
            />
          </Form.Item>

          <Form.Item name="skill" label={t('skills')}>
            <Input.TextArea
              placeholder="Describe the skills of this extension (e.g., 问答、翻译、编程)..."
              rows={2}
              maxLength={500}
              showCount
            />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="model" label={t('model')}>
              <Select placeholder="Select AI model">
                <Select.Option value="gpt-4">GPT-4</Select.Option>
                <Select.Option value="gpt-3.5-turbo">GPT-3.5 Turbo</Select.Option>
                <Select.Option value="claude-3">Claude 3</Select.Option>
                <Select.Option value="gemini-pro">Gemini Pro</Select.Option>
                <Select.Option value="custom">Custom</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item name="provider" label={t('provider')}>
              <Select placeholder="Select provider">
                <Select.Option value="OpenAI">OpenAI</Select.Option>
                <Select.Option value="Anthropic">Anthropic</Select.Option>
                <Select.Option value="Google">Google</Select.Option>
                <Select.Option value="Custom">Custom</Select.Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item name="systemRole" label={t('systemRole')}>
            <Input placeholder="e.g., AI Assistant, Code Helper" />
          </Form.Item>

          <Form.Item name="openingMessage" label={t('openingMessage')}>
            <Input.TextArea
              placeholder="Default opening message..."
              rows={2}
              maxLength={200}
              showCount
            />
          </Form.Item>

          <Form.Item name="openingQuestions" label={t('openingQuestions')}>
            <Select mode="tags" placeholder="Add opening questions..." style={{ width: '100%' }} />
          </Form.Item>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button onClick={onClose}>{t('cancel')}</Button>
          <Button type="primary" htmlType="submit" loading={loading}>
            {t('submit')}
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default CreateExtensionModal;
