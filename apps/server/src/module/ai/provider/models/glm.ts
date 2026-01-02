const glm = {
  provider: 'glm',
  userId: 1,
  name: '智谱AI (GLM)',
  sort: 2,
  enabled: true,
  checkModel: 'glm-4',
  logo: 'https://open.bigmodel.cn/static/images/logo.png',
  description: '智谱AI GLM 模型服务。',
  // source: PROVIDER_SOURCE.CUSTOM,
  core_settings: [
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
  ],
  accessed_at: null,
};
