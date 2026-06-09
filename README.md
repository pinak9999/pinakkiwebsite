# Neelu Vora Fashion - Production Setup

This is the production-ready full-stack e-commerce project for Neelu Vora Fashion.

## Deployment Setup (Vercel)

1. Push this repository to GitHub.
2. Import the project in Vercel.
3. Configure the following Environment Variables in the Vercel dashboard:

### Environment Variables Checklist

```env
# Database
DATABASE_URL="postgres://user:pass@host/db"

# Authentication
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="https://your-domain.com"
GOOGLE_CLIENT_ID="from-google-cloud-console"
GOOGLE_CLIENT_SECRET="from-google-cloud-console"

# Payments
RAZORPAY_KEY_ID="rzp_live_xxx"
RAZORPAY_KEY_SECRET="rzp_secret_xxx"
STRIPE_SECRET_KEY="sk_live_xxx"
STRIPE_PUBLISHABLE_KEY="pk_live_xxx"

# Media & Image Optimization
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"

# APIs
OPENAI_API_KEY="sk-..."
EXCHANGE_RATE_API_KEY="your-api-key"

# WhatsApp Business / Twilio
TWILIO_ACCOUNT_SID="ACxxx"
TWILIO_AUTH_TOKEN="your-token"
TWILIO_WHATSAPP_FROM="whatsapp:+14155238886"
ADMIN_WHATSAPP="whatsapp:+918459425251"

# Email SMTP
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="orders@neeluvorafashion.com"
SMTP_PASS="your-app-password"

# URL
NEXT_PUBLIC_BASE_URL="https://neeluvorafashion.com"
```

## Running Locally

1. `npm install`
2. Configure `.env` mimicking the checklist above.
3. Apply database schemas: `npx prisma db push` (or `migrate dev`)
4. Seed mock data: `npx tsx prisma/seed.ts`
5. Run dev server: `npm run dev`

## Adding Admin User

The first admin user is seeded via `seed.ts` (admin@neeluvorafashion.com). You can use Prisma Studio (`npx prisma studio`) to modify roles manually or change passwords.

## WhatsApp Business API Setup

1. Create a Meta Developer account and app.
2. Setup WhatsApp Product Catalog in Commerce Manager.
3. Link the Twilio sender number or Meta official Cloud API.
4. Set the Webhook for inbound messages to point to `your-domain.com/api/whatsapp/webhook`.
