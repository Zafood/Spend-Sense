# Spend Sense

Plan savings goals, track income and expenses, and get reminders about budget deadlines.

## Team members

- Alex Walker
- Marshall McDougall
- Teegan Buttigieg

## Run locally

Use Node.js 22 LTS or newer and a PostgreSQL database. From the `frontend` directory, create a private `.env` with the following values:

```dotenv
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/spend_sense?schema=public"
AUTH_SECRET="replace-with-a-long-random-secret"
AUTH_TRUST_HOST="true"
```

Replace the example values with your database credentials and a randomly generated secret. Next.js and the Prisma CLI both load `.env`. If you use `.env.local` instead, export `DATABASE_URL` in your shell before running Prisma or the admin script.

```bash
npm ci
npm run db:generate
npm run db:deploy
npm run dev
```

Open http://localhost:3000 and create an account. Run both database commands when upgrading an existing Spend Sense database. The new migration adds an admin flag and a reminder preference while preserving existing savings goals and transactions.

## Budgets and reminders

- **Overview** shows total savings, active goals, and reminders that need attention.
- **Create budget** sets a savings target, starting balance, and target date.
- **Track budgets** shows progress, remaining amounts, and monthly savings estimates. Choose **Edit budget** to update a goal in place or **Delete** to remove it.
- **Reminders** lists scheduled and due reminders for unfinished goals. Use the create or edit form to schedule one on the target date or 1–30 days before. A due reminder stays visible in Spend Sense until the goal is complete or the reminder is turned off. Reminders appear when you open the app.

Budget progress uses the amount saved on the goal. Recording a separate transaction does not change that balance automatically.

## Admin access

Register a dedicated account through the app, then grant its role from the `frontend` directory using a shell with access to the app database:

```bash
npm run admin -- grant admin@example.com
npm run admin -- revoke admin@example.com
```

The **Admin** page gives administrators read-only access to customer names, emails, budgets, and the 50 most recent transactions for each customer. Access is checked against the current database role for each admin page request. Public registration always creates a regular account.

## Checks

```bash
npm test
npm run lint
npm run build
```

See [account linking setup](frontend/ACCOUNT-LINKING-SETUP.md) for optional Google and GitHub sign-in.
