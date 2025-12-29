import { defineStore } from 'pinia'
import { authenticateUser } from '@/utils/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: null,
    isAuthenticated: false,
    rememberMe: false,
    loading: false,
    error: null
  }),

  getters: {
    userFullName: (state) => {
      if (!state.user) return ''
      return `${state.user.first_name} ${state.user.last_name}`
    },
    userRole: (state) => state.user?.role || '',
    userPermissions: (state) => state.user?.permissions || []
  },

  actions: {
    async login(username, password, rememberMe = false) {
      this.loading = true
      this.error = null

      try {
        const result = await authenticateUser(username, password)
        
        if (result.success) {
          this.user = result.user
          this.isAuthenticated = true
          this.token = `token_${Date.now()}`
          this.rememberMe = rememberMe

          // Store in appropriate storage
          const storage = rememberMe ? localStorage : sessionStorage
          storage.setItem('auth_token', this.token)
          storage.setItem('user', JSON.stringify(result.user))

          // Update last login
          this.user.last_login = new Date().toISOString()

          return { success: true }
        } else {
          this.error = result.error
          return { success: false, error: result.error }
        }
      } catch (error) {
        this.error = 'An error occurred during login'
        return { success: false, error: 'An error occurred during login' }
      } finally {
        this.loading = false
      }
    },

    logout() {
      this.user = null
      this.token = null
      this.isAuthenticated = false
      localStorage.removeItem('auth_token')
      localStorage.removeItem('user')
      sessionStorage.removeItem('auth_token')
      sessionStorage.removeItem('user')
    },

    initializeAuth() {
      // Check for stored auth
      const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token')
      const userStr = localStorage.getItem('user') || sessionStorage.getItem('user')

      if (token && userStr) {
        try {
          this.token = token
          this.user = JSON.parse(userStr)
          this.isAuthenticated = true
          this.rememberMe = !!localStorage.getItem('auth_token')
        } catch (error) {
          this.logout()
        }
      }
    },

    hasPermission(permission) {
      return this.userPermissions.includes(permission)
    }
  }
})


