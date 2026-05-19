export default () => ({
  app: {
    port: parseInt(process.env['APP_PORT'] ?? '3001', 10),
    env: process.env['NODE_ENV'] ?? 'development',
    frontendUrl: process.env['FRONTEND_URL'] ?? 'http://localhost:3000',
  },
  database: {
    url: process.env['DATABASE_URL']!,
  },
  mongodb: {
    uri: process.env['MONGODB_URI']!,
  },
  redis: {
    url: process.env['REDIS_URL'] ?? 'redis://localhost:6379',
  },
  jwt: {
    secret: process.env['JWT_SECRET']!,
    expiresIn: process.env['JWT_EXPIRES_IN'] ?? '15m',
    refreshSecret: process.env['JWT_REFRESH_SECRET']!,
    refreshExpiresIn: process.env['JWT_REFRESH_EXPIRES_IN'] ?? '7d',
  },
  minio: {
    endpoint: process.env['MINIO_ENDPOINT'] ?? 'localhost',
    port: parseInt(process.env['MINIO_PORT'] ?? '9000', 10),
    accessKey: process.env['MINIO_ACCESS_KEY']!,
    secretKey: process.env['MINIO_SECRET_KEY']!,
    bucket: process.env['MINIO_BUCKET'] ?? 'libertin',
    useSsl: process.env['MINIO_USE_SSL'] === 'true',
    publicUrl: process.env['MINIO_PUBLIC_URL'] ?? 'http://localhost:9000',
  },
  mail: {
    host: process.env['SMTP_HOST'] ?? 'localhost',
    port: parseInt(process.env['SMTP_PORT'] ?? '1025', 10),
    user: process.env['SMTP_USER'],
    pass: process.env['SMTP_PASS'],
    from: process.env['MAIL_FROM'] ?? 'noreply@libertin.cz',
  },
})
