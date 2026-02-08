# ID Finder - Lost & Found ID Board

A community-driven platform connecting people with their lost IDs. Search for your missing ID or help others by posting one you've found.

## Features

- **Browse Found IDs**: Search through posted IDs without an account
- **Post Found IDs**: Create an account to post IDs you've found
- **Image Upload**: Attach photos of found IDs (with sensitive info blurred)
- **Contact Finders**: Email finders directly to arrange pickup
- **Manage Listings**: Edit, delete, or mark IDs as claimed

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: SQLite (local) / Turso (production)
- **Image Storage**: Local (dev) / Vercel Blob (production)
- **Authentication**: NextAuth.js
- **Styling**: Tailwind CSS
- **Validation**: Zod

## Getting Started (Local Development)

### Prerequisites

- Node.js 20.9+
- npm

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd id-board
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Set up the database:
```bash
npx prisma migrate dev
```

5. Start the development server:
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the app.

## Deploy to Vercel

### 1. Set Up Turso Database

```bash
# Install Turso CLI
brew install tursodatabase/tap/turso

# Login and create database
turso auth login
turso db create id-finder

# Get your credentials
turso db show id-finder --url
turso db tokens create id-finder
```

### 2. Configure Environment Variables

In your Vercel dashboard, add these environment variables:

| Variable | Description |
|----------|-------------|
| `TURSO_DATABASE_URL` | `libsql://your-db.turso.io` |
| `TURSO_AUTH_TOKEN` | Token from `turso db tokens create` |
| `NEXTAUTH_SECRET` | Generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `https://your-app.vercel.app` |
| `BLOB_READ_WRITE_TOKEN` | Added automatically when Blob storage is connected |

### 3. Add Vercel Blob Storage

1. Go to your Vercel project dashboard
2. Navigate to Storage → Create Database → Blob
3. Connect it to your project

### 4. Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### 5. Run Database Migration

```bash
# Push schema to Turso
npx prisma db push
```

## Project Structure

```
id-board/
├── prisma/
│   └── schema.prisma       # Database schema
├── src/
│   ├── app/                # Next.js App Router pages
│   │   ├── api/            # API routes
│   │   ├── auth/           # Auth pages
│   │   ├── id/             # ID detail page
│   │   ├── my-listings/    # User's listings
│   │   ├── post/           # Post new ID
│   │   └── search/         # Search page
│   ├── components/         # React components
│   ├── lib/                # Utilities (Prisma, auth)
│   └── types/              # TypeScript types
└── public/                 # Static assets
```

## API Routes

| Route | Method | Auth | Description |
|-------|--------|------|-------------|
| `/api/ids` | GET | No | List all IDs with filters |
| `/api/ids` | POST | Yes | Create a new found ID |
| `/api/ids/[id]` | GET | No | Get ID details |
| `/api/ids/[id]` | PATCH | Yes | Update an ID |
| `/api/ids/[id]` | DELETE | Yes | Delete an ID |
| `/api/ids/my-listings` | GET | Yes | Get user's listings |
| `/api/upload` | POST | Yes | Upload an image |
| `/api/auth/signup` | POST | No | Create account |

## Security Considerations

- Passwords are hashed with bcrypt
- Protected routes check session server-side
- API routes validate user ownership before edit/delete
- Uploaded images should have sensitive info blurred by users

## License

MIT
