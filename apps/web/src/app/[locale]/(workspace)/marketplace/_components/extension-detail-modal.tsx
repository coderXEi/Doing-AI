import React from 'react';
import { Modal, Button, Divider, Tag } from 'antd';
import { useTranslations } from 'next-intl';
import {
  Download,
  Plus,
  Trash2,
  Star,
  Github,
  ExternalLink,
  Package,
  Calendar,
  User,
  Link as LinkIcon,
  Shield,
  Award,
  CheckCircle,
} from 'lucide-react';
import type { ExtensionMarketplace } from '@/services/marketplace';

interface ExtensionDetailModalProps {
  extension: ExtensionMarketplace | null;
  visible: boolean;
  onClose: () => void;
  onInstall?: (extension: ExtensionMarketplace) => void;
  onUninstall?: (extension: ExtensionMarketplace) => void;
}

export const ExtensionDetailModal: React.FC<ExtensionDetailModalProps> = ({
  extension,
  visible,
  onClose,
  onInstall,
  onUninstall,
}) => {
  const t = useTranslations('workspace.marketplace.detail');
  const tExtension = useTranslations('workspace.marketplace.extension');
  const handleInstall = async () => {
    if (!extension) return;
    onInstall?.(extension);
  };

  const handleUninstall = async () => {
    if (!extension) return;
    onUninstall?.(extension);
  };

  const getStatusColor = (status?: string) => {
    if (!status) return 'default';
    switch (status) {
      case 'active':
        return 'green';
      case 'inactive':
        return 'red';
      case 'draft':
        return 'orange';
      case 'archived':
        return 'gray';
      default:
        return 'default';
    }
  };

  const getStatusText = (status?: string) => {
    if (!status) return 'Unknown';
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  if (!extension) return null;
  const skills = Array.isArray(extension.skills)
    ? extension.skills.filter(
        (item): item is string => typeof item === 'string' && item.trim().length > 0,
      )
    : [];
  const skillText = extension.skill?.trim();

  return (
    <Modal
      open={visible}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          {t('close')}
        </Button>,
        onUninstall ? (
          <Button key="uninstall" danger onClick={handleUninstall}>
            <Trash2 className="w-4 h-4 mr-2" />
            {tExtension('uninstall')}
          </Button>
        ) : (
          <Button key="install" type="primary" onClick={handleInstall}>
            <Plus className="w-4 h-4 mr-2" />
            {tExtension('install')}
          </Button>
        ),
      ]}
      width={800}
      className="extension-detail-modal"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start gap-6">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-inner border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800">
            <Package className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>

          <div className="flex-1">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-neutral-100 mb-2">
                  {extension.displayName || extension.name}
                </h2>
                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-neutral-400">
                  <span className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    {extension.author || 'Unknown Author'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Package className="w-4 h-4" />
                    {tExtension('version')} {extension.version}
                  </span>
                  <Tag color={getStatusColor(extension.status)}>
                    {getStatusText(extension.status)}
                  </Tag>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {extension.repositoryUrl && (
                  <Button
                    icon={<Github className="w-4 h-4" />}
                    onClick={() => window.open(extension.repositoryUrl, '_blank')}
                    className="text-gray-600 dark:text-neutral-400"
                  />
                )}
              </div>
            </div>

            {/* Badges */}
            <div className="flex items-center gap-2 mb-4">
              {extension.featured && (
                <Tag color="gold" icon={<Award className="w-3 h-3" />}>
                  {tExtension('featured')}
                </Tag>
              )}
              {extension.official && (
                <Tag color="blue" icon={<Shield className="w-3 h-3" />}>
                  {tExtension('official')}
                </Tag>
              )}
              {extension.verified && (
                <Tag color="green" icon={<CheckCircle className="w-3 h-3" />}>
                  {tExtension('verified')}
                </Tag>
              )}
            </div>

            {/* Description */}
            <p className="text-gray-700 dark:text-neutral-300 leading-relaxed">
              {extension.description || t('noDescription')}
            </p>

            {/* Statistics */}
            <div className="flex items-center gap-6 text-sm mt-4">
              <div className="flex items-center gap-1 text-gray-600 dark:text-neutral-400">
                <Download className="w-4 h-4" />
                <span className="font-medium">
                  {extension.downloadCount ?? extension.usageCount ?? 0}
                </span>
                <span>{tExtension('downloads')}</span>
              </div>
              <div className="flex items-center gap-1 text-gray-600 dark:text-neutral-400">
                <Star className="w-4 h-4" />
                <span className="font-medium">
                  {extension.rating && typeof extension.rating === 'number'
                    ? extension.rating.toFixed(1)
                    : extension.rating || '0.0'}
                </span>
                <span>({extension.ratingCount || 0} Reviews)</span>
              </div>
              <div className="flex items-center gap-1 text-gray-600 dark:text-neutral-400">
                <Calendar className="w-4 h-4" />
                <span>
                  {extension.createdAt
                    ? new Date(extension.createdAt).toLocaleDateString()
                    : 'Unknown'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <Divider />

        {/* Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Information Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-neutral-100 mb-4 flex items-center gap-2">
              <Package className="w-5 h-5" />
              Information
            </h3>

            <div className="bg-gray-50 dark:bg-neutral-800 rounded-lg p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-600 dark:text-neutral-400">
                  Name
                </span>
                <span className="text-gray-900 dark:text-neutral-100">{extension.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-600 dark:text-neutral-400">
                  Display Name
                </span>
                <span className="text-gray-900 dark:text-neutral-100">
                  {extension.displayName || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-600 dark:text-neutral-400">
                  Category
                </span>
                <span className="text-gray-900 dark:text-neutral-100">
                  {extension.category || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-600 dark:text-neutral-400">
                  License
                </span>
                <span className="text-gray-900 dark:text-neutral-100">
                  {extension.license || 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Links Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-neutral-100 mb-4 flex items-center gap-2">
              <LinkIcon className="w-5 h-5" />
              Links
            </h3>

            <div className="bg-gray-50 dark:bg-neutral-800 rounded-lg p-4 space-y-3">
              {extension.homepageUrl && (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600 dark:text-neutral-400">
                    Homepage
                  </span>
                  <Button
                    size="small"
                    icon={<ExternalLink className="w-3 h-3" />}
                    onClick={() => window.open(extension.homepageUrl, '_blank')}
                  >
                    Visit
                  </Button>
                </div>
              )}

              {extension.repositoryUrl && (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600 dark:text-neutral-400">
                    Repository
                  </span>
                  <Button
                    size="small"
                    icon={<Github className="w-3 h-3" />}
                    onClick={() => window.open(extension.repositoryUrl, '_blank')}
                  >
                    View
                  </Button>
                </div>
              )}

              {extension.authorUrl && (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600 dark:text-neutral-400">
                    Author Website
                  </span>
                  <Button
                    size="small"
                    icon={<ExternalLink className="w-3 h-3" />}
                    onClick={() => window.open(extension.authorUrl, '_blank')}
                  >
                    Visit
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tags Section */}
        {extension.tags && extension.tags.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-neutral-100 mb-4">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {extension.tags.map((tag, index) => (
                <Tag key={index}>{tag}</Tag>
              ))}
            </div>
          </div>
        )}

        {/* AI Configuration Section */}
        {(extension.systemPrompt ||
          skillText ||
          skills.length > 0 ||
          extension.model ||
          extension.provider ||
          extension.systemRole ||
          extension.openingMessage) && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-neutral-100 mb-4 flex items-center gap-2">
              <Package className="w-5 h-5" />
              {t('aiConfiguration')}
            </h3>
            <div className="bg-gray-50 dark:bg-neutral-800 rounded-lg p-4 space-y-4">
              {extension.systemPrompt && (
                <div>
                  <h4 className="text-sm font-medium text-gray-600 dark:text-neutral-400 mb-2">
                    {t('systemPrompt')}
                  </h4>
                  <div className="bg-white dark:bg-neutral-900 rounded p-3 text-sm text-gray-700 dark:text-neutral-300 font-mono">
                    {extension.systemPrompt}
                  </div>
                </div>
              )}

              {skillText && (
                <div>
                  <h4 className="text-sm font-medium text-gray-600 dark:text-neutral-400 mb-2">
                    {t('skills')}
                  </h4>
                  <div className="bg-white dark:bg-neutral-900 rounded p-3 text-sm text-gray-700 dark:text-neutral-300">
                    {skillText}
                  </div>
                </div>
              )}

              {skills.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-600 dark:text-neutral-400 mb-2">
                    {t('skills')}
                  </h4>
                  <div className="bg-white dark:bg-neutral-900 rounded p-3">
                    <div className="flex flex-wrap gap-2">
                      {skills.map((item, index) => (
                        <Tag key={`${item}-${index}`}>{item}</Tag>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {extension.model && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-600 dark:text-neutral-400 mb-1">
                      {t('model')}
                    </h4>
                    <div className="bg-white dark:bg-neutral-900 rounded p-2 text-sm text-gray-700 dark:text-neutral-300">
                      {extension.model}
                    </div>
                  </div>
                )}

                {extension.provider && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-600 dark:text-neutral-400 mb-1">
                      {t('provider')}
                    </h4>
                    <div className="bg-white dark:bg-neutral-900 rounded p-2 text-sm text-gray-700 dark:text-neutral-300">
                      {extension.provider}
                    </div>
                  </div>
                )}
              </div>

              {extension.systemRole && (
                <div>
                  <h4 className="text-sm font-medium text-gray-600 dark:text-neutral-400 mb-2">
                    {t('systemRole')}
                  </h4>
                  <div className="bg-white dark:bg-neutral-900 rounded p-3 text-sm text-gray-700 dark:text-neutral-300">
                    {extension.systemRole}
                  </div>
                </div>
              )}

              {extension.openingMessage && (
                <div>
                  <h4 className="text-sm font-medium text-gray-600 dark:text-neutral-400 mb-2">
                    {t('openingMessage')}
                  </h4>
                  <div className="bg-white dark:bg-neutral-900 rounded p-3 text-sm text-gray-700 dark:text-neutral-300">
                    {extension.openingMessage}
                  </div>
                </div>
              )}

              {extension.openingQuestions && extension.openingQuestions.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-600 dark:text-neutral-400 mb-2">
                    {t('openingQuestions')}
                  </h4>
                  <div className="bg-white dark:bg-neutral-900 rounded p-3">
                    <ul className="list-disc list-inside space-y-1">
                      {extension.openingQuestions.map((question, index) => (
                        <li key={index} className="text-sm text-gray-700 dark:text-neutral-300">
                          {question}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ExtensionDetailModal;
