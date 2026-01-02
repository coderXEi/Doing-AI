export const DeepSeekProvider: any = {
  chatModels: [],
  checkModel: 'deepseek-chat',
  description:
    'DeepSeek 是一家专注于人工智能技术研究和应用的公司，其最新模型 DeepSeek-V3 多项评测成绩超越 Qwen2.5-72B 和 Llama-3.1-405B 等开源模型，性能对齐领军闭源模型 GPT-4o 与 Claude-3.5-Sonnet。',
  id: 'deepseek',
  modelList: { showModelFetcher: true, fetchUrl: 'https://api.deepseek.com/models' },
  modelsUrl: 'https://platform.deepseek.com/api-docs/zh-cn/quick_start/pricing',
  name: 'DeepSeek',
  settings: {
    proxyUrl: {
      placeholder: 'https://api.deepseek.com',
    },
    showModelFetcher: true,
  },
  url: 'https://deepseek.com',
};

const deeps = {
  provider: 'deepseek',
  userId: 1,
  name: 'DeepSeek',
  sort: 1,
  enabled: true,
  checkModel: 'deepseek-chat',
  logo: 'https://deepseek.com/logo.png',
  description: 'DeepSeek AI 模型服务。',
  // source: PROVIDER_SOURCE.CUSTOM,
  core_settings: [
    {
      key: 'proxyUrl',
      desc: '接口基础地址',
      required: false,
      default: 'https://api.deepseek.com',
    },
    {
      key: 'apiKey',
      required: true,
      desc: '模型调用所需的密钥',
    },
  ],
  prefs_config: [
    {
      key: 'temperature',
      desc: '输出随机性参数',
    },
    {
      key: 'top_p',
      desc: '核采样范围',
    },
    {
      key: 'max_tokens',
      desc: '最大输出 Token 数',
    },
    {
      key: 'modelAlias',
      desc: '模型的用户自定义别名',
    },
  ],
  accessed_at: null,
};
