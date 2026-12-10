export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'CUDA Solutions API',
    version: '1.0.0',
    description: 'CUDA Solutions public, client portal, and operations API. Account passwords require at least 8 characters; passphrases are supported and multi-factor authentication (MFA) is recommended for staff accounts.',
  },
  servers: [{ url: 'http://127.0.0.1:5000' }],
  paths: {
    '/api/health': {
      get: { summary: 'Health check with safe release metadata', responses: { 200: { description: 'OK' } } },
    },
    '/api/auth/register': {
      post: { summary: 'Register customer account (minimum 8-character password)', responses: { 201: { description: 'Registered' } } },
    },
    '/api/auth/login': {
      post: { summary: 'Login', responses: { 200: { description: 'Logged in' } } },
    },
    '/api/auth/verify-email/request': {
      post: { summary: 'Request or resend email verification link (60s cooldown)', responses: { 200: { description: 'Sent' } } },
    },
    '/api/auth/verify-email/confirm': {
      post: { summary: 'Confirm single-use email verification token for signed-in user', responses: { 200: { description: 'Verified' } } },
    },
    '/api/admin/dashboard/stats': {
      get: { summary: 'Dashboard stats', responses: { 200: { description: 'Stats' } } },
    },
    '/api/projects': {
      get: { summary: 'Public projects', responses: { 200: { description: 'List' } } },
    },
    '/api/talks': {
      get: { summary: 'Public talks', responses: { 200: { description: 'List' } } },
    },
  },
};
