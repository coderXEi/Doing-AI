import { createApp } from 'vue'

import Cookies from 'js-cookie'

import ElementPlus from 'element-plus'
import locale from 'element-plus/lib/locale/lang/zh-cn' // Chinese locale

import '@/assets/styles/index.scss' // Global CSS bundle

import App from './App'
import store from './store'
import router from './router'
import directive from './directive' // Register reusable directives


import draggable from "dd-form-draggable"
import VFormDesigner from '@/assets/draggable/designer.es'
import '@/assets/draggable/designer.style.css';

// Register application-wide plugins
import plugins from './plugins' // Plugin suite
import { download } from '@/utils/request'

// SVG icons
import 'virtual:svg-icons-register'
import SvgIcon from '@/components/SvgIcon'
import elementIcons from '@/components/SvgIcon/svgicon'

import './permission' // permission control

import submitNoEnter from '@/utils/submitNoEnter'; // Prevent form submission on Enter

import { useDict } from '@/utils/dict'
import { parseTime, resetForm, addDateRange, handleTree, selectDictLabel, selectDictLabels } from '@/utils/ruoyi'

// Pagination component
import Pagination from '@/components/Pagination'
// Custom table toolbar component
import RightToolbar from '@/components/RightToolbar'
// Rich text editor component
import Editor from "@/components/Editor"
// File upload component
import FileUpload from "@/components/FileUpload"
// Image upload component
import ImageUpload from "@/components/ImageUpload"
// Image preview component
import ImagePreview from "@/components/ImagePreview"
// Custom tree select component
import TreeSelect from '@/components/TreeSelect'
// Dictionary tag component
import DictTag from '@/components/DictTag'

const app = createApp(App)

// Expose utility methods globally
app.config.globalProperties.useDict = useDict
app.config.globalProperties.download = download
app.config.globalProperties.parseTime = parseTime
app.config.globalProperties.resetForm = resetForm
app.config.globalProperties.handleTree = handleTree
app.config.globalProperties.addDateRange = addDateRange
app.config.globalProperties.selectDictLabel = selectDictLabel
app.config.globalProperties.selectDictLabels = selectDictLabels

// Register reusable components globally
app.component('DictTag', DictTag)
app.component('Pagination', Pagination)
app.component('TreeSelect', TreeSelect)
app.component('FileUpload', FileUpload)
app.component('ImageUpload', ImageUpload)
app.component('ImagePreview', ImagePreview)
app.component('RightToolbar', RightToolbar)
app.component('Editor', Editor)
app.component('draggable', draggable)

app.use(router)
app.use(store)
app.use(plugins)
app.use(elementIcons)
app.use(VFormDesigner);
app.component('svg-icon', SvgIcon)
app.mixin(submitNoEnter);
directive(app)

// Configure Element Plus and default component size
app.use(ElementPlus, {
  locale: locale,
  // Supports large, default, small
  size: Cookies.get('size') || 'default'
})

app.mount('#app')
