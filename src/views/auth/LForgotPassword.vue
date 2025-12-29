/*** @component: LForgotPassword
* @created-date: 29-12-2024
* @leysco-version: 1.0.0
* @description: Password reset request form component
*/
<template>
  <div class="forgot-password-container">
    <div class="forgot-password-card">
      <div class="card-header">
        <h1>Reset Password</h1>
        <p>Enter your username and email to request a password reset</p>
      </div>

      <form @submit.prevent="handleSubmit" class="reset-form">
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
          <label for="email">Email Address</label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            placeholder="Enter email address"
            :class="{ 'error': v$.email.$error }"
          />
          <span v-if="v$.email.$error" class="error-message">
            Valid email is required
          </span>
        </div>

        <div v-if="success" class="success-alert">
          <i class="fas fa-check-circle"></i>
          Password reset link has been sent to your email address.
        </div>

        <div v-if="error" class="error-alert">
          {{ error }}
        </div>

        <button
          type="submit"
          class="submit-button"
          :disabled="v$.$invalid || loading"
        >
          <span v-if="loading" class="spinner"></span>
          <span v-else>Send Reset Link</span>
        </button>
      </form>

      <div class="card-footer">
        <router-link to="/login" class="back-link">
          <i class="fas fa-arrow-left"></i> Back to Login
        </router-link>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import { useVuelidate } from '@vuelidate/core'
import { required, email } from '@vuelidate/validators'

export default {
  name: 'LForgotPassword',
  setup() {
    const form = reactive({
      username: '',
      email: ''
    })

    const loading = ref(false)
    const success = ref(false)
    const error = ref('')

    const rules = {
      username: { required },
      email: { required, email }
    }

    const v$ = useVuelidate(rules, form, { $autoDirty: true })

    const handleSubmit = async () => {
      const isFormValid = await v$.value.$validate()
      if (!isFormValid) return

      loading.value = true
      error.value = ''

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))

      success.value = true
      loading.value = false

      // Reset form after 3 seconds
      setTimeout(() => {
        form.username = ''
        form.email = ''
        success.value = false
      }, 3000)
    }

    return {
      form,
      v$,
      loading,
      success,
      error,
      handleSubmit
    }
  }
}
</script>

<style scoped>
.forgot-password-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.forgot-password-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 420px;
}

.card-header {
  text-align: center;
  margin-bottom: 30px;
}

.card-header h1 {
  color: #333;
  font-size: 28px;
  margin-bottom: 8px;
}

.card-header p {
  color: #666;
  font-size: 14px;
}

.reset-form {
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

.error-message {
  display: block;
  color: #e74c3c;
  font-size: 12px;
  margin-top: 4px;
}

.success-alert {
  background: #d4edda;
  color: #155724;
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 20px;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.error-alert {
  background: #fee;
  color: #e74c3c;
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 20px;
  font-size: 14px;
}

.submit-button {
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

.submit-button:hover:not(:disabled) {
  background: #5568d3;
}

.submit-button:disabled {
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

.card-footer {
  text-align: center;
  margin-top: 20px;
}

.back-link {
  color: #667eea;
  text-decoration: none;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.back-link:hover {
  text-decoration: underline;
}
</style>

