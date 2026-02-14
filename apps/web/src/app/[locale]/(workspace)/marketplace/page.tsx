'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Package, Star, Shield, CheckCircle, LayoutGrid, Search, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { Select, Button } from 'antd';
import { ExtensionMarketplaceService, ExtensionTypeMap } from '@/services/marketplace';
import type { ExtensionMarketplace, ExtensionQueryParams } from '@/services/marketplace';
import ExtensionCard from './_components/extension-card';
import ExtensionDetailModal from './_components/extension-detail-modal';
import CreateExtensionModal from './_components/create-extension-modal';

// --- Main Component ---
const ExtensionMarketplacePage: React.FC = () => {
  const t = useTranslations('workspace.marketplace');
  // 状态管理
  const [activeTab, setActiveTab] = useState('allExtensions');
  const [extensions, setExtensions] = useState<ExtensionMarketplace[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedExtension, setSelectedExtension] = useState<ExtensionMarketplace | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [total, setTotal] = useState(0);
  const [queryParams, setQueryParams] = useState<ExtensionQueryParams>({
    page: 1,
    limit: 12,
  });
  const latestQueryRef = useRef<ExtensionQueryParams>(queryParams);
  const requestIdRef = useRef(0);
  const tabs = [
    {
      key: 'allExtensions',
      name: t('tabs.allExtensions'),
      icon: <Package className="w-4 h-4" />,
    },
    { key: 'featured', name: t('tabs.featured'), icon: <Star className="w-4 h-4" /> },
    { key: 'official', name: t('tabs.official'), icon: <Shield className="w-4 h-4" /> },
    { key: 'installed', name: t('tabs.installed'), icon: <CheckCircle className="w-4 h-4" /> },
    { key: 'categories', name: t('tabs.categories'), icon: <LayoutGrid className="w-4 h-4" /> },
  ];
  const sectionTitleMap: Record<string, string> = {
    allExtensions: t('sections.allExtensions'),
    featured: t('sections.featuredExtensions'),
    official: t('sections.officialExtensions'),
    installed: t('sections.installedExtensions'),
    categories: t('sections.browseCategories'),
  };

  // 获取扩展列表
  const fetchExtensions = useCallback(
    async (params: ExtensionQueryParams, mode: 'marketplace' | 'installed') => {
      const requestId = ++requestIdRef.current;
      setLoading(true);

      try {
        const response =
          mode === 'installed'
            ? await ExtensionMarketplaceService.getInstalledExtensions(params)
            : await ExtensionMarketplaceService.getExtensions(params);
        if (requestId !== requestIdRef.current) {
          return;
        }

        const data = response?.data;
        const items = data?.items ?? [];
        const totalCount = data?.total ?? 0;

        setExtensions(items);
        setTotal(totalCount);
      } catch (error) {
        if (requestId === requestIdRef.current) {
          console.error('Failed to fetch extensions:', error);
          toast.error(t('errors.fetchFailed'));
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [],
  );

  // 获取分类列表
  const fetchCategories = async () => {
    try {
      const response = await ExtensionMarketplaceService.getCategories();
      setCategories(response.data || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      toast.error(t('errors.fetchCategoriesFailed'));
    }
  };
  useEffect(() => {
    latestQueryRef.current = queryParams;
  }, [queryParams]);

  // 初始化数据
  useEffect(() => {
    fetchCategories();
  }, []);

  // 查询参数变化时拉取列表
  useEffect(() => {
    const listMode = activeTab === 'installed' ? 'installed' : 'marketplace';
    fetchExtensions(queryParams, listMode);
  }, [fetchExtensions, activeTab, queryParams]);

  // 处理搜索
  const handleSearch = () => {
    const normalizedSearch = searchTerm.trim();
    setQueryParams((prev) => ({
      ...prev,
      page: 1,
      search: normalizedSearch || undefined,
    }));
  };

  // 处理分页
  const handlePageChange = (page: number) => {
    setQueryParams((prev) => ({ ...prev, page }));
  };

  const handleTabChange = (tabKey: string) => {
    setActiveTab(tabKey);
    setQueryParams((prev) => {
      const nextParams: ExtensionQueryParams = { ...prev, page: 1 };

      if (tabKey === 'installed') {
        delete nextParams.featured;
        delete nextParams.official;
        delete nextParams.category;
        return nextParams;
      }

      if (tabKey === 'featured') {
        nextParams.featured = true;
      } else {
        delete nextParams.featured;
      }

      if (tabKey === 'official') {
        nextParams.official = true;
      } else {
        delete nextParams.official;
      }

      if (tabKey !== 'categories') {
        delete nextParams.category;
      } else if (selectedCategory !== 'all') {
        nextParams.category = selectedCategory;
      } else {
        delete nextParams.category;
      }

      return nextParams;
    });
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    if (activeTab !== 'categories') {
      return;
    }

    setQueryParams((prev) => ({
      ...prev,
      page: 1,
      category: value === 'all' ? undefined : value,
    }));
  };

  // 处理下载
  // 注意：当前实现仅记录下载次数，未实现实际的文件下载功能
  // 用户点击下载按钮后，会调用后端API增加扩展的下载计数
  const handleDownload = async (extension: ExtensionMarketplace) => {
    try {
      // Wait for backend confirmation before refreshing to avoid optimistic mismatch.
      await ExtensionMarketplaceService.recordDownload(extension.id);
      toast.success(t('success.download', { name: extension.name }));

      // 刷新扩展列表以更新下载次数
      const listMode = activeTab === 'installed' ? 'installed' : 'marketplace';
      fetchExtensions(latestQueryRef.current, listMode);
    } catch (error) {
      console.error('Failed to download extension:', error);
      toast.error(t('errors.downloadFailed', { name: extension.name }));
    }
  };

  const handleInstall = async (extension: ExtensionMarketplace) => {
    try {
      await ExtensionMarketplaceService.installExtension(extension.id);
      toast.success(t('success.install', { name: extension.name }));
      if (activeTab === 'installed') {
        fetchExtensions(latestQueryRef.current, 'installed');
      }
    } catch (error) {
      console.error('Failed to install extension:', error);
      toast.error(t('errors.installFailed', { name: extension.name }));
    }
  };

  const handleUninstall = async (extension: ExtensionMarketplace) => {
    try {
      await ExtensionMarketplaceService.uninstallExtension(extension.id);
      toast.success(t('success.uninstall', { name: extension.name }));
      if (activeTab === 'installed') {
        fetchExtensions(latestQueryRef.current, 'installed');
      }
    } catch (error) {
      console.error('Failed to uninstall extension:', error);
      toast.error(t('errors.uninstallFailed', { name: extension.name }));
    }
  };

  // 处理查看详情
  const handleViewDetails = (extension: ExtensionMarketplace) => {
    setSelectedExtension(extension);
    setShowDetailDialog(true);
  };

  // 处理创建扩展
  const handleCreateExtension = async (data: Partial<ExtensionMarketplace>) => {
    try {
      const normalizedSkills = Array.isArray(data.skills)
        ? data.skills.filter(Boolean)
        : (data.skill || '')
            .split(/[,\n，]/)
            .map((item) => item.trim())
            .filter(Boolean);
      const mergedConfig = data.config ?? data.extensionConfig;

      // 确保必需字段存在
      const createData = {
        name: data.name || '',
        displayName: data.displayName || undefined,
        description: data.description || undefined,
        category: data.category || undefined,
        type: ExtensionTypeMap.extension,
        author: data.author || '',
        version: data.version || '1.0.0',
        repositoryUrl: data.repositoryUrl || '',
        homepageUrl: data.homepageUrl || '',
        authorUrl: data.authorUrl || '',
        license: data.license || '',
        tags: data.tags || [],
        featured: data.featured || false,
        official: data.official || false,
        verified: data.verified || false,
        // AI 相关字段
        systemPrompt: data.systemPrompt || undefined,
        skill: normalizedSkills.join(', ') || data.skill || undefined,
        skills: normalizedSkills.length > 0 ? normalizedSkills : undefined,
        model: data.model || undefined,
        provider: data.provider || undefined,
        systemRole: data.systemRole || undefined,
        openingMessage: data.openingMessage || undefined,
        openingQuestions: data.openingQuestions || undefined,
        source: data.source || undefined,
        config: mergedConfig || undefined,
        pluginConfig: mergedConfig || undefined,
        extensionConfig: mergedConfig || undefined,
        fewShots: data.fewShots || undefined,
        params: data.params || undefined,
      };

      const response = await ExtensionMarketplaceService.createExtension(createData);

      // 验证响应是否成功
      if (response.code === 200 && response.data) {
        toast.success(t('success.create'));

        // 刷新扩展列表
        const listMode = activeTab === 'installed' ? 'installed' : 'marketplace';
        fetchExtensions(latestQueryRef.current, listMode);
      } else {
        throw new Error(response.msg || '创建扩展失败');
      }
    } catch (error) {
      console.error('Failed to create extension:', error);
      toast.error(t('errors.createFailed'));
      throw error;
    }
  };

  const visibleExtensions = extensions;
  const sectionTitle = sectionTitleMap[activeTab] || t('sections.allExtensions');
  const summaryText = useMemo(() => {
    return total > 0 ? `${total} ${t('summary.extensions')}` : t('summary.noExtensions');
  }, [total]);

  return (
    <div className="flex-1 flex flex-col min-w-0 min-h-0 font-sans text-foreground bg-background border-border">
      <header className="px-8 h-16 border-b flex items-center justify-between sticky top-0 bg-background/95 backdrop-blur-md z-20">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">{t('title')}</h1>
          <span className="text-gray-300 font-light">/</span>
          <span className="text-xl font-normal text-muted-foreground">{t('subtitle')}</span>
        </div>

        <div className="flex-1 max-w-2xl px-8">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-foreground transition-colors" />
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  handleSearch();
                }
              }}
              className="w-full h-10 border rounded-2xl pl-11 pr-20 text-sm text-foreground focus:ring-1 focus:ring-border placeholder-muted-foreground transition-all bg-background"
            />
            <button
              type="button"
              onClick={handleSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-background border px-2 py-1 rounded-lg text-[10px] text-muted-foreground font-bold shadow-sm hover:text-foreground transition-colors"
            >
              ⌘ K
            </button>
          </div>
        </div>

        <button
          className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-xl text-sm font-bold hover:bg-foreground/90 transition-all active:scale-95 shadow-lg"
          onClick={() => setShowCreateDialog(true)}
        >
          <Plus className="w-4 h-4" />
          {t('newExtension')}
        </button>
      </header>

      <div className="px-8 border-b flex items-center gap-8 h-14 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.name}
            onClick={() => handleTabChange(tab.key)}
            className={`flex items-center gap-2 h-full text-[14px] font-bold transition-all relative whitespace-nowrap px-1 ${
              activeTab === tab.key
                ? 'text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.icon}
            {tab.name}
            {activeTab === tab.key && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-foreground rounded-full" />
            )}
          </button>
        ))}
      </div>

      <main className="flex-1 overflow-y-auto px-8 py-10">
        <div className="max-w-350 mx-auto min-h-full flex flex-col gap-10">
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">{sectionTitle}</h2>
                <p className="text-sm text-muted-foreground font-medium">{summaryText}</p>
              </div>

              {activeTab === 'categories' && (
                <Select
                  value={selectedCategory}
                  onChange={handleCategoryChange}
                  placeholder={t('category.select')}
                  className="min-w-50 bg-background border text-foreground"
                >
                  <Select.Option value="all">{t('category.allCategories')}</Select.Option>
                  {categories.map((category) => (
                    <Select.Option key={category} value={category}>
                      {category}
                    </Select.Option>
                  ))}
                </Select>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 flex-1 min-h-80">
              {loading ? (
                Array.from({ length: 8 }).map((_, index) => (
                  <div key={index} className="animate-pulse">
                    <div className="bg-gray-200 dark:bg-neutral-800 rounded-2xl h-64"></div>
                  </div>
                ))
              ) : visibleExtensions.length > 0 ? (
                visibleExtensions.map((extension) => (
                  <ExtensionCard
                    key={extension.id}
                    extension={extension}
                    onDownload={handleDownload}
                    onInstall={activeTab === 'installed' ? undefined : handleInstall}
                    onUninstall={activeTab === 'installed' ? handleUninstall : undefined}
                    onViewDetails={handleViewDetails}
                  />
                ))
              ) : (
                <div className="col-span-full flex flex-col items-center justify-center text-center min-h-80">
                  <Package className="w-16 h-16 text-gray-300 dark:text-neutral-600 mx-auto mb-4" />
                  <p className="text-muted-foreground">{t('summary.noExtensionsFound')}</p>
                </div>
              )}
            </div>

            {total > (queryParams.limit || 12) && (
              <div className="flex justify-center mt-8">
                <div className="flex items-center gap-2">
                  <Button
                    disabled={(queryParams.page || 1) === 1}
                    onClick={() => handlePageChange((queryParams.page || 1) - 1)}
                  >
                    {t('pagination.previous')}
                  </Button>
                  <span className="px-4 py-2 text-muted-foreground">
                    {t('pagination.pageInfo', {
                      current: queryParams.page || 1,
                      total: Math.ceil(total / (queryParams.limit || 12)),
                    })}
                  </span>
                  <Button
                    disabled={
                      (queryParams.page || 1) >= Math.ceil(total / (queryParams.limit || 12))
                    }
                    onClick={() => handlePageChange((queryParams.page || 1) + 1)}
                  >
                    {t('pagination.next')}
                  </Button>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Extension Detail Modal */}
      <ExtensionDetailModal
        extension={selectedExtension}
        visible={showDetailDialog}
        onClose={() => setShowDetailDialog(false)}
        onInstall={handleInstall}
      />

      {/* Create Extension Modal */}
      <CreateExtensionModal
        visible={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onCreate={handleCreateExtension}
      />
    </div>
  );
};

export default ExtensionMarketplacePage;
