<template>
  <div class="app-container ai-provider-page">
    <el-tabs v-model="activeTab" @tab-click="handleTabClick">
      <el-tab-pane label="Provider 配置" name="providers">
        <el-form
          v-show="showSearch"
          ref="queryRef"
          :model="queryParams"
          :inline="true"
          label-width="72px"
        >
          <el-form-item label="名称" prop="name">
            <el-input
              v-model="queryParams.name"
              placeholder="请输入 Provider 名称"
              clearable
              style="width: 180px"
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          <el-form-item label="启用状态" prop="enabled">
            <el-select
              v-model="queryParams.enabled"
              placeholder="全部"
              clearable
              style="width: 130px"
            >
              <el-option label="启用" value="true" />
              <el-option label="停用" value="false" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>

        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd">新增 Provider</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="MagicStick" @click="handleBootstrap">
              初始化 DeepSeek
            </el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button plain icon="Refresh" @click="getList">刷新</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
        </el-row>

        <el-table v-loading="loading" :data="providerList" border>
          <el-table-column label="标识" prop="provider" width="150" />
          <el-table-column label="名称" prop="name" min-width="150" show-overflow-tooltip />
          <el-table-column label="适配器" prop="adapter" width="150" align="center">
            <template #default="scope">
              <el-tag size="small" :type="scope.row.adapter === 'deepseek' ? 'success' : 'info'">
                {{ scope.row.adapter }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="Base URL" prop="baseUrl" min-width="220" show-overflow-tooltip>
            <template #default="scope">
              <span>{{ scope.row.baseUrl || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="API Key" width="100" align="center">
            <template #default="scope">
              <el-tag size="small" :type="scope.row.hasApiKey ? 'success' : 'warning'">
                {{ scope.row.hasApiKey ? '已配置' : '未配置' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="排序" prop="sort" width="80" align="center" />
          <el-table-column label="启用" width="90" align="center">
            <template #default="scope">
              <el-switch
                :model-value="scope.row.enabled"
                @change="(value) => handleToggle(scope.row, value)"
              />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="280" align="center" fixed="right">
            <template #default="scope">
              <el-button link type="primary" @click="handleUpdate(scope.row)">编辑</el-button>
              <el-button link type="primary" @click="handleModels(scope.row)">模型</el-button>
              <el-button link type="primary" @click="handleSync(scope.row)">同步模型</el-button>
              <el-button
                link
                type="danger"
                :disabled="scope.row.source === 'builtin'"
                @click="handleDelete(scope.row)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <pagination
          v-show="total > 0"
          :total="total"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </el-tab-pane>

      <el-tab-pane label="调用记录" name="usage">
        <el-row :gutter="12" class="usage-summary">
          <el-col :xs="12" :sm="8" :md="4">
            <el-card shadow="never">
              <div class="summary-label">调用次数</div>
              <div class="summary-value">{{ usageSummary.calls }}</div>
            </el-card>
          </el-col>
          <el-col :xs="12" :sm="8" :md="4">
            <el-card shadow="never">
              <div class="summary-label">输入 Token</div>
              <div class="summary-value">{{ usageSummary.promptTokens }}</div>
            </el-card>
          </el-col>
          <el-col :xs="12" :sm="8" :md="4">
            <el-card shadow="never">
              <div class="summary-label">输出 Token</div>
              <div class="summary-value">{{ usageSummary.completionTokens }}</div>
            </el-card>
          </el-col>
          <el-col :xs="12" :sm="8" :md="4">
            <el-card shadow="never">
              <div class="summary-label">总 Token</div>
              <div class="summary-value">{{ usageSummary.totalTokens }}</div>
            </el-card>
          </el-col>
          <el-col :xs="12" :sm="8" :md="4">
            <el-card shadow="never">
              <div class="summary-label">累计费用</div>
              <div class="summary-value">{{ usageSummary.cost.toFixed(6) }}</div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Refresh" @click="loadUsage">刷新</el-button>
          </el-col>
        </el-row>

        <el-table v-loading="usageLoading" :data="usageList" border>
          <el-table-column label="时间" width="180" align="center">
            <template #default="scope">
              <span>{{ parseTime(scope.row.createdAt) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="用户 ID" prop="userId" width="140" show-overflow-tooltip />
          <el-table-column label="Provider" prop="provider" width="120" />
          <el-table-column label="模型" prop="model" min-width="150" show-overflow-tooltip />
          <el-table-column label="状态" width="90" align="center">
            <template #default="scope">
              <el-tag size="small" :type="scope.row.status === 'success' ? 'success' : 'danger'">
                {{ scope.row.status === 'success' ? '成功' : '失败' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="输入 Token" prop="promptTokens" width="110" align="center" />
          <el-table-column label="输出 Token" prop="completionTokens" width="110" align="center" />
          <el-table-column label="总 Token" prop="totalTokens" width="110" align="center" />
          <el-table-column label="费用" width="140" align="center">
            <template #default="scope">
              <span>{{ Number(scope.row.cost || 0).toFixed(6) }} {{ scope.row.currency }}</span>
            </template>
          </el-table-column>
          <el-table-column label="耗时(ms)" prop="latencyMs" width="100" align="center" />
        </el-table>

        <pagination
          v-show="usageTotal > 0"
          :total="usageTotal"
          v-model:page="usageQuery.page"
          v-model:limit="usageQuery.pageSize"
          @pagination="loadUsage"
        />
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="dialogOpen" :title="dialogTitle" width="680px" append-to-body>
      <el-form ref="providerFormRef" :model="providerForm" :rules="providerRules" label-width="110px">
        <el-form-item label="Provider 标识" prop="provider">
          <el-input
            v-model.trim="providerForm.provider"
            :disabled="editingProvider"
            placeholder="如 deepseek、openai-compatible"
          />
        </el-form-item>
        <el-form-item label="名称" prop="name">
          <el-input v-model.trim="providerForm.name" placeholder="请输入名称" />
        </el-form-item>
        <el-form-item label="适配器" prop="adapter">
          <el-select v-model="providerForm.adapter" style="width: 100%">
            <el-option label="DeepSeek" value="deepseek" />
            <el-option label="OpenAI 兼容" value="openai-compatible" />
          </el-select>
        </el-form-item>
        <el-form-item label="Base URL" prop="baseUrl">
          <el-input v-model.trim="providerForm.baseUrl" placeholder="如 https://api.deepseek.com" />
        </el-form-item>
        <el-form-item label="模型列表地址" prop="modelListUrl">
          <el-input
            v-model.trim="providerForm.modelListUrl"
            placeholder="可选，默认根据 Base URL 拼接 /models"
          />
        </el-form-item>
        <el-form-item label="API Key" prop="apiKey">
          <el-input
            v-model.trim="providerForm.apiKey"
            type="password"
            show-password
            :placeholder="apiKeyPlaceholder"
          />
        </el-form-item>
        <el-form-item v-if="editingProvider && providerForm.hasApiKey" label=" ">
          <el-checkbox v-model="providerForm.clearApiKey">清除已保存的 API Key</el-checkbox>
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="排序" prop="sort">
              <el-input-number v-model="providerForm.sort" :min="0" :max="9999" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="检查模型" prop="checkModel">
              <el-input v-model.trim="providerForm.checkModel" placeholder="可选" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="Logo" prop="logo">
          <el-input v-model.trim="providerForm.logo" placeholder="可选" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="providerForm.description" type="textarea" :rows="2" placeholder="可选" />
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="启用">
              <el-switch v-model="providerForm.enabled" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="前端获取密钥">
              <el-switch v-model="providerForm.fetchOnClient" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button type="primary" :loading="savingProvider" @click="submitProvider">保存</el-button>
        <el-button @click="dialogOpen = false">取消</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="modelsDialogOpen" :title="`模型管理 - ${currentProvider?.name || ''}`" width="860px" append-to-body>
      <el-row :gutter="10" class="mb8">
        <el-col :span="1.5">
          <el-button type="primary" plain @click="handleAddModel">新增模型</el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button type="success" plain :loading="syncingModels" @click="handleSync(currentProvider)">
            同步模型
          </el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button plain @click="loadModels(currentProvider)">刷新</el-button>
        </el-col>
      </el-row>
      <el-table v-loading="modelsLoading" :data="providerModels" border>
        <el-table-column label="模型 ID" prop="modelId" min-width="190" show-overflow-tooltip />
        <el-table-column label="显示名称" prop="displayName" min-width="160" show-overflow-tooltip />
        <el-table-column label="上下文" prop="contextWindowTokens" width="100" align="center" />
        <el-table-column label="输入/输出(每百万)" width="180" align="center">
          <template #default="scope">
            <span>
              {{ scope.row.pricing?.inputPer1M ?? 0 }} / {{ scope.row.pricing?.outputPer1M ?? 0 }}
              {{ scope.row.pricing?.currency || 'USD' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="启用" width="80" align="center">
          <template #default="scope">
            <el-tag size="small" :type="scope.row.enabled ? 'success' : 'info'">
              {{ scope.row.enabled ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="140" align="center">
          <template #default="scope">
            <el-button link type="primary" @click="handleEditModel(scope.row)">编辑</el-button>
            <el-button link type="danger" @click="handleDeleteModel(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog v-model="modelFormOpen" :title="modelFormTitle" width="600px" append-to-body>
      <el-form ref="modelFormRef" :model="modelForm" :rules="modelRules" label-width="120px">
        <el-form-item label="模型 ID" prop="modelId">
          <el-input
            v-model.trim="modelForm.modelId"
            :disabled="editingModel"
            placeholder="如 deepseek-chat"
          />
        </el-form-item>
        <el-form-item label="显示名称" prop="displayName">
          <el-input v-model.trim="modelForm.displayName" placeholder="可选" />
        </el-form-item>
        <el-form-item label="上下文窗口" prop="contextWindowTokens">
          <el-input-number
            v-model="modelForm.contextWindowTokens"
            :min="0"
            :max="10000000"
            style="width: 100%"
          />
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="8">
            <el-form-item label="输入价格" prop="inputPer1M">
              <el-input-number v-model="modelForm.inputPer1M" :min="0" :precision="6" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="输出价格" prop="outputPer1M">
              <el-input-number v-model="modelForm.outputPer1M" :min="0" :precision="6" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="币种" prop="currency">
              <el-input v-model.trim="modelForm.currency" placeholder="USD" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="modelForm.sort" :min="0" :max="9999" style="width: 100%" />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="modelForm.enabled" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="modelForm.description" type="textarea" :rows="2" placeholder="可选" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" :loading="savingModel" @click="submitModel">保存</el-button>
        <el-button @click="modelFormOpen = false">取消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="AiProvider">
import { getCurrentInstance, reactive, ref } from 'vue'
import {
  addProvider,
  addProviderModel,
  bootstrapBuiltinProviders,
  delProvider,
  delProviderModel,
  getProvider,
  listProviders,
  listProviderModels,
  listUsage,
  syncProviderModels,
  toggleProvider,
  updateProvider
} from '@/api/ai/provider'

const { proxy } = getCurrentInstance()

const activeTab = ref('providers')
const loading = ref(false)
const showSearch = ref(true)
const providerList = ref([])
const total = ref(0)
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  name: '',
  enabled: undefined
})

const dialogOpen = ref(false)
const dialogTitle = ref('')
const editingProvider = ref(false)
const savingProvider = ref(false)
const providerFormRef = ref()
const providerForm = reactive({
  provider: '',
  name: '',
  adapter: 'openai-compatible',
  baseUrl: '',
  modelListUrl: '',
  apiKey: '',
  hasApiKey: false,
  clearApiKey: false,
  sort: 0,
  checkModel: '',
  logo: '',
  description: '',
  enabled: true,
  fetchOnClient: false
})
const providerRules = {
  provider: [{ required: true, message: 'Provider 标识不能为空', trigger: 'blur' }],
  name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
  adapter: [{ required: true, message: '请选择适配器', trigger: 'change' }]
}

const modelsDialogOpen = ref(false)
const currentProvider = ref(null)
const providerModels = ref([])
const modelsLoading = ref(false)
const syncingModels = ref(false)

const modelFormOpen = ref(false)
const modelFormTitle = ref('')
const editingModel = ref(false)
const savingModel = ref(false)
const modelFormRef = ref()
const modelForm = reactive({
  modelId: '',
  displayName: '',
  description: '',
  contextWindowTokens: 0,
  inputPer1M: 0,
  outputPer1M: 0,
  currency: 'USD',
  sort: 0,
  enabled: true
})
const modelRules = {
  modelId: [{ required: true, message: '模型 ID 不能为空', trigger: 'blur' }]
}

const usageLoading = ref(false)
const usageList = ref([])
const usageTotal = ref(0)
const usageQuery = reactive({
  page: 1,
  pageSize: 10
})
const usageSummary = reactive({
  calls: 0,
  promptTokens: 0,
  completionTokens: 0,
  totalTokens: 0,
  cost: 0
})

const apiKeyPlaceholder = ref('请输入 API Key')

function getList() {
  loading.value = true
  listProviders({
    page: queryParams.pageNum,
    pageSize: queryParams.pageSize,
    name: queryParams.name || undefined,
    enabled: queryParams.enabled
  })
    .then((response) => {
      providerList.value = response.data?.items || []
      total.value = response.data?.total || 0
    })
    .catch(() => {})
    .finally(() => {
      loading.value = false
    })
}

function handleQuery() {
  queryParams.pageNum = 1
  getList()
}

function resetQuery() {
  queryParams.name = ''
  queryParams.enabled = undefined
  handleQuery()
}

function resetProviderForm() {
  Object.assign(providerForm, {
    provider: '',
    name: '',
    adapter: 'openai-compatible',
    baseUrl: '',
    modelListUrl: '',
    apiKey: '',
    hasApiKey: false,
    clearApiKey: false,
    sort: 0,
    checkModel: '',
    logo: '',
    description: '',
    enabled: true,
    fetchOnClient: false
  })
  apiKeyPlaceholder.value = '请输入 API Key'
  providerFormRef.value?.resetFields?.()
}

function handleAdd() {
  resetProviderForm()
  editingProvider.value = false
  dialogTitle.value = '新增 Provider'
  dialogOpen.value = true
}

function handleUpdate(row) {
  resetProviderForm()
  editingProvider.value = true
  dialogTitle.value = '编辑 Provider'
  getProvider(row.provider).then((response) => {
    const data = response.data || {}
    Object.assign(providerForm, {
      provider: data.provider || row.provider,
      name: data.name || '',
      adapter: data.adapter || 'openai-compatible',
      baseUrl: data.baseUrl || '',
      modelListUrl: data.modelListUrl || '',
      apiKey: '',
      hasApiKey: !!data.hasApiKey,
      clearApiKey: false,
      sort: data.sort ?? 0,
      checkModel: data.checkModel || '',
      logo: data.logo || '',
      description: data.description || '',
      enabled: data.enabled !== false,
      fetchOnClient: !!data.fetchOnClient
    })
    apiKeyPlaceholder.value = data.hasApiKey ? '已配置，留空保持不变' : '请输入 API Key'
    dialogOpen.value = true
  }).catch(() => {})
}

function submitProvider() {
  providerFormRef.value.validate((valid) => {
    if (!valid) return
    savingProvider.value = true
    const payload = {
      provider: providerForm.provider,
      name: providerForm.name,
      adapter: providerForm.adapter,
      baseUrl: providerForm.baseUrl || undefined,
      modelListUrl: providerForm.modelListUrl || undefined,
      apiKey: providerForm.apiKey || undefined,
      clearApiKey: providerForm.clearApiKey || undefined,
      sort: Number(providerForm.sort || 0),
      checkModel: providerForm.checkModel || undefined,
      logo: providerForm.logo || undefined,
      description: providerForm.description || undefined,
      enabled: !!providerForm.enabled,
      fetchOnClient: !!providerForm.fetchOnClient
    }
    const requestAction = editingProvider.value
      ? updateProvider(providerForm.provider, payload)
      : addProvider(payload)
    requestAction
      .then(() => {
        proxy.$modal.msgSuccess(editingProvider.value ? '修改成功' : '新增成功')
        dialogOpen.value = false
        getList()
      })
      .catch(() => {})
      .finally(() => {
        savingProvider.value = false
      })
  })
}

function handleToggle(row, value) {
  toggleProvider(row.provider, value)
    .then(() => {
      row.enabled = value
      proxy.$modal.msgSuccess(value ? '已启用' : '已停用')
    })
    .catch(() => {
      getList()
    })
}

function handleDelete(row) {
  proxy.$modal
    .confirm(`是否确认删除 Provider「${row.name}」？`)
    .then(() => delProvider(row.provider))
    .then(() => {
      proxy.$modal.msgSuccess('删除成功')
      getList()
    })
    .catch(() => {})
}

function handleBootstrap() {
  bootstrapBuiltinProviders()
    .then((response) => {
      const data = response.data || {}
      proxy.$modal.msgSuccess(
        `初始化完成：新增 ${data.createdProviders || 0} 个 Provider、${data.createdModels || 0} 个模型`
      )
      getList()
    })
    .catch(() => {})
}

function loadModels(providerRow) {
  if (!providerRow) return
  modelsLoading.value = true
  listProviderModels(providerRow.provider)
    .then((response) => {
      providerModels.value = response.data?.items || []
    })
    .catch(() => {})
    .finally(() => {
      modelsLoading.value = false
    })
}

function handleModels(row) {
  currentProvider.value = row
  providerModels.value = []
  modelsDialogOpen.value = true
  loadModels(row)
}

function resetModelForm() {
  Object.assign(modelForm, {
    modelId: '',
    displayName: '',
    description: '',
    contextWindowTokens: 0,
    inputPer1M: 0,
    outputPer1M: 0,
    currency: 'USD',
    sort: 0,
    enabled: true
  })
  modelFormRef.value?.resetFields?.()
}

function handleAddModel() {
  resetModelForm()
  editingModel.value = false
  modelFormTitle.value = '新增模型'
  modelFormOpen.value = true
}

function handleEditModel(row) {
  resetModelForm()
  editingModel.value = true
  modelFormTitle.value = '编辑模型'
  Object.assign(modelForm, {
    modelId: row.modelId,
    displayName: row.displayName || '',
    description: row.description || '',
    contextWindowTokens: row.contextWindowTokens || 0,
    inputPer1M: Number(row.pricing?.inputPer1M || 0),
    outputPer1M: Number(row.pricing?.outputPer1M || 0),
    currency: row.pricing?.currency || 'USD',
    sort: row.sort || 0,
    enabled: row.enabled !== false
  })
  modelFormOpen.value = true
}

function submitModel() {
  modelFormRef.value.validate((valid) => {
    if (!valid) return
    savingModel.value = true
    const pricing =
      modelForm.inputPer1M || modelForm.outputPer1M || modelForm.currency
        ? {
            inputPer1M: Number(modelForm.inputPer1M || 0),
            outputPer1M: Number(modelForm.outputPer1M || 0),
            currency: (modelForm.currency || 'USD').toUpperCase()
          }
        : undefined
    addProviderModel(currentProvider.value.provider, {
      modelId: modelForm.modelId,
      displayName: modelForm.displayName || modelForm.modelId,
      description: modelForm.description || undefined,
      contextWindowTokens: Number(modelForm.contextWindowTokens || 0),
      pricing,
      sort: Number(modelForm.sort || 0),
      enabled: !!modelForm.enabled
    })
      .then(() => {
        proxy.$modal.msgSuccess('保存成功')
        modelFormOpen.value = false
        loadModels(currentProvider.value)
      })
      .catch(() => {})
      .finally(() => {
        savingModel.value = false
      })
  })
}

function handleDeleteModel(row) {
  proxy.$modal
    .confirm(`是否确认删除模型「${row.modelId}」？`)
    .then(() => delProviderModel(currentProvider.value.provider, row.modelId))
    .then(() => {
      proxy.$modal.msgSuccess('删除成功')
      loadModels(currentProvider.value)
    })
    .catch(() => {})
}

function handleSync(row) {
  if (!row) return
  syncingModels.value = true
  syncProviderModels(row.provider)
    .then((response) => {
      const data = response.data || {}
      proxy.$modal.msgSuccess(`同步完成，新增 ${data.imported ?? 0} 个模型`)
      if (modelsDialogOpen.value) loadModels(row)
      getList()
    })
    .catch(() => {})
    .finally(() => {
      syncingModels.value = false
    })
}

function loadUsage() {
  usageLoading.value = true
  listUsage({
    page: usageQuery.page,
    pageSize: usageQuery.pageSize,
    all: true
  })
    .then((response) => {
      const data = response.data || {}
      usageList.value = data.items || []
      usageTotal.value = data.total || 0
      const summary = data.summary || {}
      Object.assign(usageSummary, {
        calls: Number(summary.calls || 0),
        promptTokens: Number(summary.promptTokens || 0),
        completionTokens: Number(summary.completionTokens || 0),
        totalTokens: Number(summary.totalTokens || 0),
        cost: Number(summary.cost || 0)
      })
    })
    .catch(() => {})
    .finally(() => {
      usageLoading.value = false
    })
}

function handleTabClick(tab) {
  if (tab.paneName === 'usage') {
    loadUsage()
  }
}

getList()
</script>

<style scoped lang="scss">
.ai-provider-page {
  .mb8 {
    margin-bottom: 8px;
  }

  .usage-summary {
    margin-bottom: 14px;
  }

  .summary-label {
    color: #909399;
    font-size: 12px;
    margin-bottom: 6px;
  }

  .summary-value {
    color: #303133;
    font-size: 20px;
    font-weight: 600;
  }
}
</style>
