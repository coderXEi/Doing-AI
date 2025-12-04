import { ElMessage, ElMessageBox, ElNotification, ElLoading } from 'element-plus'

let loadingInstance;

export default {
  // Informational toast message
  msg(content) {
    ElMessage.info(content)
  },
  // Error toast message
  msgError(content) {
    ElMessage.error(content)
  },
  // Success toast message
  msgSuccess(content) {
    ElMessage.success(content)
  },
  // Warning toast message
  msgWarning(content) {
    ElMessage.warning(content)
  },
  // Basic alert dialog
  alert(content) {
    ElMessageBox.alert(content, "系统提示")
  },
  // Alert dialog with error state
  alertError(content) {
    ElMessageBox.alert(content, "系统提示", { type: 'error' })
  },
  // Alert dialog with success state
  alertSuccess(content) {
    ElMessageBox.alert(content, "系统提示", { type: 'success' })
  },
  // Alert dialog with warning state
  alertWarning(content) {
    ElMessageBox.alert(content, "系统提示", { type: 'warning' })
  },
  // Informational notification panel
  notify(content) {
    ElNotification.info(content)
  },
  // Error notification panel
  notifyError(content) {
    ElNotification.error(content);
  },
  // Success notification panel
  notifySuccess(content) {
    ElNotification.success(content)
  },
  // Warning notification panel
  notifyWarning(content) {
    ElNotification.warning(content)
  },
  // Confirmation dialog
  confirm(content) {
    return ElMessageBox.confirm(content, "系统提示", {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: "warning",
    })
  },
  // Prompt dialog for text input
  prompt(content) {
    return ElMessageBox.prompt(content, "系统提示", {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: "warning",
    })
  },
  // Open a global loading overlay
  loading(content) {
    loadingInstance = ElLoading.service({
      lock: true,
      text: content,
      background: "rgba(0, 0, 0, 0.7)",
    })
  },
  // Close the loading overlay
  closeLoading() {
    loadingInstance.close();
  }
}
