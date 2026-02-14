import React from 'react';
import { Github, Download, Star, Package, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ExtensionMarketplace } from '@/services/marketplace';

interface ExtensionCardProps {
  extension: ExtensionMarketplace;
  onDownload?: (extension: ExtensionMarketplace) => void;
  onInstall?: (extension: ExtensionMarketplace) => void;
  onUninstall?: (extension: ExtensionMarketplace) => void;
  onViewDetails?: (extension: ExtensionMarketplace) => void;
}

export const ExtensionCard: React.FC<ExtensionCardProps> = ({
  extension,
  onDownload,
  onInstall,
  onUninstall,
  onViewDetails,
}) => {
  const t = useTranslations('workspace.marketplace.extension');
  const handleCardClick = () => {
    onViewDetails?.(extension);
  };

  const handleDownloadClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDownload?.(extension);
  };

  const handleInstallClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onInstall?.(extension);
  };

  const handleUninstallClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUninstall?.(extension);
  };
  const ratingValue =
    typeof extension.rating === 'number' ? extension.rating : Number(extension.rating ?? 0);
  const ratingText = Number.isFinite(ratingValue) ? ratingValue.toFixed(1) : '0.0';
  const usageCount = extension.usageCount ?? 0;

  return (
    <div
      className="flex flex-col bg-background border rounded-2xl overflow-hidden hover:shadow-lg hover:shadow-border/20 transition-all duration-300 group cursor-pointer h-full"
      onClick={handleCardClick}
    >
      <div className="p-5 flex-1">
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-inner border border-border bg-muted">
            📦
          </div>
          <div className="flex items-center gap-2">
            {extension.repositoryUrl && (
              <Github
                className="w-5 h-5 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(extension.repositoryUrl, '_blank');
                }}
              />
            )}
            {onUninstall && (
              <button
                onClick={handleUninstallClick}
                className="p-2 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
                title="Uninstall"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            {!onUninstall && onInstall && (
              <button
                onClick={handleInstallClick}
                className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors"
                title="Add extension"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={handleDownloadClick}
              className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
              title="Download"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mb-2">
          <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors truncate">
            {extension.displayName || extension.name}
          </h3>
          <p className="text-xs text-muted-foreground font-medium">{extension.author}</p>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-6 min-h-10">
          {extension.description}
        </p>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2 py-1 bg-muted rounded-lg text-[11px] font-bold text-muted-foreground border">
            <Download className="w-3 h-3" />
            {usageCount}
          </div>
          <div className="flex items-center gap-1 px-2 py-1 bg-muted rounded-lg text-[11px] font-bold text-muted-foreground border">
            <Star className="w-3 h-3" />
            {ratingText}
          </div>
        </div>

        {/* Tags */}
        {extension.tags && extension.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {extension.tags.slice(0, 2).map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-primary/10 text-primary text-[10px] rounded-md"
              >
                {tag}
              </span>
            ))}
            {extension.tags.length > 2 && (
              <span className="px-2 py-1 bg-muted text-muted-foreground text-[10px] rounded-md">
                +{extension.tags.length - 2}
              </span>
            )}
          </div>
        )}

        {/* Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          {extension.featured && (
            <span className="px-2 py-1 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 text-[10px] font-medium rounded-md">
              {t('featured')}
            </span>
          )}
          {extension.official && (
            <span className="px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-[10px] font-medium rounded-md">
              {t('official')}
            </span>
          )}
          {extension.verified && (
            <span className="px-2 py-1 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-[10px] font-medium rounded-md">
              {t('verified')}
            </span>
          )}
          {/* AI Related Badges */}
          {extension.systemPrompt && (
            <span className="px-2 py-1 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 text-[10px] font-medium rounded-md">
              AI
            </span>
          )}
          {extension.model && (
            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-[10px] font-medium rounded-md">
              {extension.model}
            </span>
          )}
        </div>
      </div>

      <div className="px-5 py-4 border-t border-gray-50 dark:border-neutral-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-[11px] text-gray-400 dark:text-neutral-500">
            <Package className="w-3 h-3" />
            <span>{extension.category || t('category')}</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-gray-400 dark:text-neutral-500">
            <span>v{extension.version}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExtensionCard;
