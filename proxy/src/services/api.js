export const authAPI = {
  // ... your existing login, getMe methods ...

  checkSetup: () =>
    api.get('/auth/check-setup'),

  setup: (data) =>
    api.post('/auth/setup', data),
};