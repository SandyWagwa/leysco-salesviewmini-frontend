/*** @component: LLogin
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Login component with form validation and authentication
*/
<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1>L-SalesView Mini</h1>
        <p>Sales Automation Dashboard</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="username">Username</label>
          <input
            id="username"
            v-model="form.username"
            type="text"
            placeholder="Enter username"
            :class="{ 'error': v$.username.$error }"
          />
          <span v-if="v$.username.$error" class="error-message">
            Username is required
          </span>
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <div class="password-input-wrapper">
            <input
              id="password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Enter password"
              :class="{ 'error': v$.password.$error }"
            />
            <button
              type="button"
              class="password-toggle"
              @click="showPassword = !showPassword"
            >
              <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
            </button>
          </div>
          <span v-if="v$.password.$error" class="error-message">
            <span v-if="v$.password.required.$invalid">Password is required</span>
            <span v-else-if="v$.password.minLength.$invalid">Password must be at least 8 characters</span>
            <span v-else-if="v$.password.uppercase.$invalid">Password must contain at least 1 uppercase letter</span>
            <span v-else-if="v$.password.number.$invalid">Password must contain at least 1 number</span>
            <span v-else-if="v$.password.special.$invalid">Password must contain at least 1 special character</span>
          </span>
        </div>

        <div class="form-options">
          <label class="checkbox-label">
            <input
              v-model="form.rememberMe"
              type="checkbox"
            />
            <span>Remember me</span>
          </label>
          <router-link to="/forgot-password" class="forgot-link">
            Forgot Password?
          </router-link>
        </div>

        <div v-if="loginError" class="error-alert">
          {{ loginError }}
        </div>

        <button
          type="submit"
          class="login-button"
          :disabled="v$.$invalid || loading"
        >
          <span v-if="loading" class="spinner"></span>
          <span v-else>Login</span>
        </button>
      </form>

      <div class="login-footer">
        <p>© 2025 Leysco Limited. All rights reserved.</p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'
import { useVuelidate } from '@vuelidate/core'
import { required, minLength } from '@vuelidate/validators'
import { helpers } from '@vuelidate/validators'

export default {
  name: 'LLogin',
  setup() {
    const router = useRouter()
    const authStore = useAuthStore()
    const notificationsStore = useNotificationsStore()
    const showPassword = ref(false)
    const loading = ref(false)
    const loginError = ref('')
    const failedAttempts = ref(0)

    const form = reactive({
      username: '',
      password: '',
      rememberMe: false
    })

    const uppercase = helpers.regex(/[A-Z]/)
    const number = helpers.regex(/[0-9]/)
    const special = helpers.regex(/[!@#$%^&*(),.?":{}|<>]/)

    const rules = {
      username: { required },
      password: {
        required,
        minLength: minLength(8),
        uppercase,
        number,
        special
      }
    }

    const v$ = useVuelidate(rules, form, { $autoDirty: true })

    const handleLogin = async () => {
      const isFormValid = await v$.value.$validate()
      if (!isFormValid) return

      loading.value = true
      loginError.value = ''

      // Check for throttling
      if (failedAttempts.value >= 3) {
        loginError.value = 'Too many failed attempts. Please try again later.'
        loading.value = false
        return
      }

      const result = await authStore.login(
        form.username,
        form.password,
        form.rememberMe
      )

      if (result.success) {
        notificationsStore.addNotification({
          type: 'success',
          title: 'Login Successful',
          message: `Welcome back, ${authStore.userFullName}!`
        })
        router.push({ name: 'Dashboard' })
      } else {
        failedAttempts.value++
        loginError.value = result.error || 'Invalid credentials'
        notificationsStore.addNotification({
          type: 'error',
          title: 'Login Failed',
          message: result.error || 'Invalid credentials'
        })
      }

      loading.value = false
    }

    // Initialize auth on mount
    authStore.initializeAuth()

    return {
      form,
      v$,
      showPassword,
      loading,
      loginError,
      handleLogin
    }
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.login-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 420px;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h1 {
  color: #333;
  font-size: 28px;
  margin-bottom: 8px;
}

.login-header p {
  color: #666;
  font-size: 14px;
}

.login-form {
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #333;
  font-weight: 500;
  font-size: 14px;
}

.form-group input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
}

.form-group input.error {
  border-color: #e74c3c;
}

.password-input-wrapper {
  position: relative;
}

.password-toggle {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  padding: 4px;
}

.error-message {
  display: block;
  color: #e74c3c;
  font-size: 12px;
  margin-top: 4px;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  font-size: 14px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.checkbox-label input {
  cursor: pointer;
}

.forgot-link {
  color: #667eea;
  text-decoration: none;
  font-size: 14px;
}

.forgot-link:hover {
  text-decoration: underline;
}

.error-alert {
  background: #fee;
  color: #e74c3c;
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 20px;
  font-size: 14px;
}

.login-button {
  width: 100%;
  padding: 12px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s;
}

.login-button:hover:not(:disabled) {
  background: #5568d3;
}

.login-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid #fff;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.login-footer {
  text-align: center;
  color: #999;
  font-size: 12px;
  margin-top: 20px;
}
</style>

