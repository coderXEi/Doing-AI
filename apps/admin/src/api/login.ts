import request from '@/utils/request'

// Authenticate user credentials
export function login(userName, password, code, uuid) {
  const data = {
    userName,
    password,
    code,
    uuid
  }
  return request({
    url: '/login',
    headers: {
      isToken: false
    },
    method: 'post',
    data: data
  })
}

// Register a new user account
export function register(data) {
  return request({
    url: '/register',
    headers: {
      isToken: false
    },
    method: 'post',
    data: data
  })
}

// Retrieve the logged-in user's profile
export function getInfo() {
  return request({
    url: '/getInfo',
    method: 'get'
  })
}

// Terminate the current session
export function logout() {
  return request({
    url: '/logout',
    method: 'post'
  })
}

// Fetch the login captcha image
export function getCodeImg() {
  return request({
    url: '/captchaImage',
    headers: {
      isToken: false
    },
    method: 'get',
    timeout: 20000
  })
}

// Check whether self-service registration is enabled
export function getRegisterUser() {
  return request({
    url: '/registerUser',
    headers: {
      isToken: false
    },
    method: 'get',
    timeout: 20000
  })
}