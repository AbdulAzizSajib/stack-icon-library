import "dotenv/config";

// Loaded before every test file. It points the app at the test database and
// replaces real credentials, so tests cannot reach live data or services.
const url = process.env.TEST_DATABASE_URL;

if (!url) {
  throw new Error("TEST_DATABASE_URL is not set. See 'Running tests' in README.md.");
}

const { hostname, pathname } = new URL(url);

if (!["localhost", "127.0.0.1"].includes(hostname)) {
  throw new Error(`TEST_DATABASE_URL must point to localhost, not ${hostname}.`);
}

// Tests delete all rows, so do not accept an ordinary development database.
if (!pathname.includes("test")) {
  throw new Error("The TEST_DATABASE_URL database name must contain 'test'.");
}

Object.assign(process.env, {
  NODE_ENV: "test",
  DATABASE_URL: url,
  BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret",
  BETTER_AUTH_URL: "http://localhost:5000",
  FRONTEND_URL: "http://localhost:3000",
  ACCESS_TOKEN_SECRET: "test-access",
  REFRESH_TOKEN_SECRET: "test-refresh",
  ACCESS_TOKEN_EXPIRES_IN: "1d",
  REFRESH_TOKEN_EXPIRES_IN: "7d",
  EMAIL_SENDER_SMTP_USER: "test",
  EMAIL_SENDER_SMTP_PASS: "test",
  EMAIL_SENDER_SMTP_HOST: "127.0.0.1",
  EMAIL_SENDER_SMTP_PORT: "1",
  EMAIL_SENDER_SMTP_FROM: "test@example.com",
  CLOUDINARY_CLOUD_NAME: "test",
  CLOUDINARY_API_KEY: "test",
  CLOUDINARY_API_SECRET: "test",
});
