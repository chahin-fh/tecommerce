import path from 'path'
import { loadEnv, defineConfig } from '@medusajs/framework/utils'

// Load environment variables from the current directory and, when running the
// built production server from `.medusa/server`, from the project root too.
loadEnv(process.env.NODE_ENV || 'development', process.cwd())
loadEnv(process.env.NODE_ENV || 'development', path.join(process.cwd(), '..'))

const isProduction = process.env.NODE_ENV === 'production'
const redisUrl = process.env.REDIS_URL
const backendUrl = (process.env.MEDUSA_BACKEND_URL || 'http://localhost:9000').replace(/\/$/, '')

// Development falls back to a known secret. Production must set its own.
const secret = (name: 'JWT_SECRET' | 'COOKIE_SECRET') =>
  process.env[name] || (isProduction ? undefined : 'supersecret')

// Redis keeps events, workflows and sessions across restarts. Development uses
// the in-memory versions.
const redisModules =
  isProduction && redisUrl
    ? [
        {
          resolve: '@medusajs/medusa/event-bus-redis',
          options: { redisUrl },
        },
        {
          resolve: '@medusajs/medusa/workflow-engine-redis',
          options: { redis: { redisUrl } },
        },
        {
          resolve: '@medusajs/medusa/locking',
          options: {
            providers: [
              {
                resolve: '@medusajs/medusa/locking-redis',
                id: 'locking-redis',
                is_default: true,
                options: { redisUrl },
              },
            ],
          },
        },
      ]
    : []

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    ...(isProduction && redisUrl ? { redisUrl } : {}),
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: secret('JWT_SECRET'),
      cookieSecret: secret('COOKIE_SECRET'),
    }
  },
  admin: { backendUrl: process.env.MEDUSA_ADMIN_BACKEND_URL || '/' },
  modules: [
    // Product photos uploaded in the admin are stored on disk, in `static/`.
    {
      resolve: '@medusajs/medusa/file',
      options: {
        providers: [
          {
            resolve: '@medusajs/medusa/file-local',
            id: 'local',
            options: { backend_url: `${backendUrl}/static` },
          },
        ],
      },
    },
    ...redisModules,
  ],
})
