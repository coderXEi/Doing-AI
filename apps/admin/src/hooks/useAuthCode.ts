import Cookies from 'js-cookie'
import { encrypt, decrypt } from '@/utils/jsencrypt'
import { reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { getCodeImg } from '@/api/login'

// Reactive state for captcha details
const authCodeInfo = reactive({
  captchaEnabled: true, // Captcha toggle
  loading: false, // Loading state
  imgUrl: '', // Captcha image URL
  uuid: '' // Captcha UUID
})

/**
 * Fetch a captcha image when requested
 * @param form Login form data
 * @param isClick Indicates whether the user triggered the request manually
 */
const getValidateCode = async (form, isClick) => {
  try {
    if ((form.userName === '' || form.userName === undefined) && isClick) {
      ElMessage.error('请输入用户账号')
      return
    }

    if ((form.password === '' || form.password === undefined) && isClick) {
      ElMessage.error('请输入用户密码')
      return
    }

    if (authCodeInfo.loading) {
      ElMessage.warning('正在请求验证码，请稍等')
      return
    }

    const { data } = await getCodeImg()
    authCodeInfo.loading = true
    authCodeInfo.captchaEnabled = data.captchaEnabled === undefined ? true : data.captchaEnabled
    authCodeInfo.uuid = data.uuid
    if (authCodeInfo.captchaEnabled) {
      authCodeInfo.imgUrl = data.img
      authCodeInfo.loading = false
    }
  } catch (err) {
    console.log('验证码获取错误:', err) // Captcha fetch error
  }
}

// Read remembered login info from cookies
const getUserCookie = (data) => {
  const userName = Cookies.get('userName')
  const password = Cookies.get('password')
  const rememberMe = Cookies.get('rememberMe')
  const form = {
    userName: userName === undefined ? data.userName : userName,
    password: password === undefined ? data.password : decrypt(password),
    rememberMe: rememberMe === undefined ? false : Boolean(rememberMe)
  }
  return form
}

// Persist login info in cookies when "remember me" is enabled; otherwise remove it
const setUserCookie = (data) => {
  if (data.rememberMe) {
    Cookies.set('userName', data.userName, { expires: 30 })
    Cookies.set('password', encrypt(data.password), { expires: 30 })
    Cookies.set('rememberMe', data.rememberMe, { expires: 30 })
  } else {
    Cookies.remove('userName')
    Cookies.remove('password')
    Cookies.remove('rememberMe')
  }
}

export default { getValidateCode, getUserCookie, setUserCookie, authCodeInfo }
