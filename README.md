# DevCentral

[![CI](https://github.com/Aspect022/DevCentral/actions/workflows/ci.yml/badge.svg)](https://github.com/Aspect022/DevCentral/actions/workflows/ci.yml)

Keep your tasks, snippets, ideas and pull request notes in one place, with one search across all of them.

[![Watch the demo](docs/cover.webp)](https://github.com/Aspect022/DevCentral/releases/tag/demo-video)

![The DevCentral board](docs/images/board.png)

- **Board**: tasks by project. Drag them between columns, set priorities and due dates.
- **Snippets**: highlighted, tagged code. Search looks inside the code too.
- **Ideas**: write one line, and turn it into a task when it's ready.
- **Reviews**: open any public pull request, note what you think of each file and copy it all as one comment.

It works without an account: your workspace is saved in your browser, and you can download it as a backup file and open it on another computer. If you run the backend and sign in with GitHub, it's saved to your account instead, and you can bring in what you already had.

## Run it

Everything, with Docker:

```bash
git clone https://github.com/Aspect022/DevCentral.git
cd DevCentral
docker compose up --build
```

Open http://localhost:3000. To turn on sign-in, copy `.env.example` to `.env` and follow the comments in it.

Only the site, saving in the browser:

```bash
cd frontend
npm install
npm run dev
```

## Host it

Import the repo into Vercel and set the root directory to `frontend`. That's enough for the version that saves in the browser.

To add accounts, host `backend` anywhere that runs a container, with a MongoDB database and the settings in `.env.example`. Then set `BACKEND_URL` in Vercel to its address and redeploy. The site forwards `/api` to it, so the session cookie stays on one domain.

## How it's built

| Part | Built with |
|---|---|
| `frontend` | Next.js 16, React 19, plain CSS |
| `backend` | FastAPI, PyMongo's async client, MongoDB |

- The browser picks each item's ID and saves whole items with `PUT`, so repeating a save is harmless and moving a browser workspace into an account is the same request.
- Every query includes the owner, and the session lives in a signed, HTTP-only cookie.
- Sign-in asks GitHub for no permissions beyond the public profile, and GitHub's token is thrown away after reading it.

## Tests

```bash
cd backend && pip install -r requirements-dev.txt && pytest    # needs MongoDB on port 27017
cd frontend && npm run build && npm start                      # then, in another terminal:
cd frontend && npm run test:e2e
```

CI also starts the whole stack with Docker Compose and tests moving a browser workspace into an account.

## License

[MIT](LICENSE)
