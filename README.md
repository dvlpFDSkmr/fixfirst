# FixFirst

<p>
  <img src="https://skillicons.dev/icons?i=react,nextjs,ts,nodejs,postgres,prisma,css,github,vscode" alt="Tech stack: React, Next.js, TypeScript, Node.js, PostgreSQL, Prisma, CSS, GitHub, VS Code" />
</p>

<p>
  <img src="https://img.shields.io/badge/Google_Gemini-4A6CF7?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Google Gemini" />
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JSON Web Tokens" />
</p>

A full-stack maintenance desk for a small factory. A worker reports a problem, an AI suggests the first safe checks, and the maintenance team decides the priority, replies and closes it.

I built FixFirst to learn how to control who can see and change what. Every request is checked on the server, because hiding a button in the browser protects nothing.

## Features

- **Report a problem:** a worker writes a title and what happened, and can edit or delete the report later
- **Ask AI for help:** 3 short and safe checks for the worker
- **AI reply for the admin:** a draft for the maintenance team, sent only when a person presses Send
- **Chat on every ticket** between the worker and the maintenance team
- **Admin list** of all reported problems, with a status filter
- **Admin decision:** type, priority and status, with a colour for each status
- **Private data:** each worker only sees their own tickets
- **Works without the AI:** if it doesn't answer, reports, chat and decisions still work

## Technologies used

- **Next.js** (Pages Router): pages and API routes
- **React**: components, state and forms
- **TypeScript**: types for the whole project
- **CSS Modules**: one small style file per page
- **PostgreSQL**: database
- **Prisma**: ORM, schema and migrations
- **Google Gemini**, through the `openai` package: AI help and draft replies
- **JSON Web Tokens (jsonwebtoken)** in an HTTP-only cookie: login sessions
- **bcryptjs**: password hashing

## How a ticket works

```mermaid
flowchart LR
    A[Worker reports a problem] --> B[(Saved in PostgreSQL)]
    B --> C[Worker asks AI for first checks]
    B --> D[Admin sees it in the list]
    D --> E[Admin sets type, priority, status]
    D --> F[Admin replies, with an AI draft if needed]
    E --> G[Worker sees the new status]
    F --> G
```

1. A worker reports a problem. It starts as `OPEN`.
2. The worker can ask the AI for first checks while waiting.
3. The admin opens the ticket, chooses the type, the priority and the status, and replies in the chat.
4. The worker sees the reply and the new status.

| Status | Meaning |
|---|---|
| `OPEN` | Nobody has started yet |
| `IN_PROGRESS` | The maintenance team is working on it |
| `SOLVED` | Done |

The AI never decides anything. It only writes text, and that text is not saved unless a person sends it.

## Who can do what

| Action | Worker | Admin |
|---|---|---|
| Report a problem | yes | no |
| See a ticket | only their own | all |
| Edit the title and description | only their own | no |
| Delete a ticket | only their own | all |
| Write in the chat | only on their own tickets | on all tickets |
| Set type, priority and status | no | yes |

## Security

- **Ownership checks:** every ticket route uses one function, `findTicket`. Someone else's ticket returns `404`, so its existence isn't revealed.
- **Admin routes:** a worker gets `403`, even when calling the API directly.
- **No self-made admins:** a `role` sent in the request body is ignored.
- **HTTP-only cookie:** page JavaScript can't read the login token.
- **Hashed passwords:** only the bcrypt hash is stored, and it is never sent to the browser.
- **Server-only API key:** the Gemini key never reaches the browser.

### Access control tests

I attacked my own app with these requests:

| Attack | Result |
|---|---|
| Open, edit or delete another worker's ticket | `404` |
| Get everyone's tickets from the list | only your own |
| Use the admin route as a worker | `403` |
| Send `"role": "ADMIN"` in the body | ignored |
| Ask the AI about another worker's ticket | `404` |

## Getting started

### Requirements

- Node.js 22.13 or newer
- PostgreSQL running locally
- A free Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### Setup

```bash
git clone https://github.com/<your-username>/fixfirst.git
cd fixfirst
npm install
```

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://postgres:<password>@localhost:5432/fixfirst?schema=public"
JWT_SECRET="<a long random string>"

AI_API_KEY="<your Gemini API key>"
AI_BASE_URL="https://generativelanguage.googleapis.com/v1beta/openai/"
AI_MODEL="gemini-3.5-flash-lite"
```

Create the database tables, generate the Prisma client and add the demo data:

```bash
npx prisma migrate dev
npx prisma generate
npx prisma db seed
```

Start the app:

```bash
npm run dev
```

Open http://localhost:3000 and create an account, or use a demo account:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@fixfirst.com` | `admin123` |
| Worker | `dev@fixfirst.com` | `dev12345` |
| Worker | `kabir@fixfirst.com` | `kabir123` |

These accounts are only for local testing. New accounts are always workers. The admin comes from the seed.

### If the AI doesn't answer

Free Gemini models are sometimes busy (`503`) or reach their limit (`429`). Wait a few minutes, or set `AI_MODEL` to another model and restart the app. Everything else keeps working.

## API

| Method | Route | Who can use it | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | anyone | Create a worker account |
| `POST` | `/api/auth/login` | anyone | Log in and receive the auth cookie |
| `POST` | `/api/auth/logout` | anyone | Clear the auth cookie |
| `GET` | `/api/auth/me` | logged in | Current user |
| `PATCH` | `/api/auth/me` | logged in | Change your name |
| `GET` | `/api/tickets` | logged in | Your tickets, or all for an admin. Filter: `?status=OPEN` |
| `POST` | `/api/tickets` | worker | Report a problem |
| `GET` | `/api/tickets/:id` | owner, admin | One ticket with its messages |
| `PATCH` | `/api/tickets/:id` | owner | Change the title and description |
| `DELETE` | `/api/tickets/:id` | owner, admin | Delete a ticket and its messages |
| `POST` | `/api/tickets/:id/messages` | owner, admin | Write in the chat |
| `POST` | `/api/tickets/:id/ai` | owner, admin | Ask the AI |
| `PATCH` | `/api/admin/tickets/:id` | admin | Set type, priority and status |

Errors use the same shape:

```json
{ "error": "Ticket not found" }
```

## Project structure

```
fixfirst/
├── components/        Header, Status, EditForm, AiHelp, Chat, AdminPanel
├── lib/
│   ├── auth.ts            login cookie and current user
│   ├── middleware.ts      withUser and withAdmin
│   ├── ticket.ts          findTicket and the allowed values
│   ├── askAi.ts           Gemini call
│   ├── send.ts            requests from the browser
│   └── prisma.ts          database client
├── pages/
│   ├── api/
│   │   ├── auth/          register, login, logout, me
│   │   ├── tickets/       index, [id], messages, ai
│   │   └── admin/         tickets/[id]
│   ├── tickets/[id].tsx   one ticket
│   ├── index.tsx          a worker's own tickets
│   ├── admin.tsx          all tickets
│   └── login.tsx, register.tsx
├── prisma/            schema.prisma, seed.ts, migrations
├── styles/            globals.css and CSS Modules
└── types/             shared types
```
