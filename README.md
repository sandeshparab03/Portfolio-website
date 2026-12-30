# Sandesh Parab | Software Developer Portfolio

A responsive, dark-themed personal portfolio with a working contact form. Messages from visitors are saved to a MySQL database through a small Node.js API.

**Live site:** https://sandeshparab03.github.io/Portfolio-website/

<p align="center">
  <img src="docs/screenshots/home.png" alt="Home section of the portfolio" width="100%">
</p>

## Screenshots

| About | Skills |
|---|---|
| <img src="docs/screenshots/about.png" alt="About section" width="100%"> | <img src="docs/screenshots/skills.png" alt="Skills section" width="100%"> |

| Experience | Education |
|---|---|
| <img src="docs/screenshots/experience.png" alt="Experience section" width="100%"> | <img src="docs/screenshots/education.png" alt="Education section" width="100%"> |

| Projects | Contact |
|---|---|
| <img src="docs/screenshots/projects.png" alt="Projects section" width="100%"> | <img src="docs/screenshots/contact.png" alt="Contact section" width="100%"> |


## Features

- **Single-page layout** with a fixed navbar and scroll-spy that highlights the section you are viewing
- **Sections:** Home, About, Skills, Experience, Education, Projects and Contact
- **Fully responsive** on phones, tablets and desktops
- **Contact form** that saves messages to a MySQL database
  - input validation on the browser and on the server
  - hidden honeypot field and rate limiting (5 messages per hour per visitor) against spam
- **Password-protected admin API** to read, mark as read and delete messages
- **Downloadable CV** and links to LinkedIn and email

## Tech stack

| Part | Technology |
|---|---|
| Frontend | HTML5, CSS3, Bootstrap 4, JavaScript, jQuery, Owl Carousel |
| Backend | Node.js, Express |
| Database | MySQL (`mysql2`), hosted on TiDB Cloud |
| Security | Helmet, CORS allow-list, express-rate-limit, signed admin tokens |
| Hosting | GitHub Pages (website), Render (API), TiDB Cloud (database) |

## How it works

```
Visitor's browser  ->  GitHub Pages (static site)
        |
        | contact form (POST /api/contact)
        v
   Render: Node.js + Express API  ->  MySQL database
```

## Project structure

```
.
├── index.html            # the page
├── css/                  # Bootstrap, theme styles, custom.css (my own styles)
├── js/                   # jQuery, plugins, main.js, contact.js (contact form)
├── fonts/                # icon fonts
├── static/images/        # photo and project images
├── docs/screenshots/     # images used in this README
├── backend/
│   ├── server.js         # Express app and /api/contact
│   ├── db.js             # MySQL connection and table creation
│   ├── models/Message.js # all SQL for the messages table
│   ├── routes/admin.js   # login, list, mark read, delete
│   └── .env.example      # settings you need to fill in
└── .github/workflows/    # publishes the site to GitHub Pages
```

## Run it locally

### 1. Website
Open the project folder in VS Code and start `index.html` with the **Live Server** extension. No build step is needed.

### 2. Backend
You need Node.js and a MySQL database (local MySQL, or a free online one such as TiDB Cloud).

```bash
cd backend
npm install
cp .env.example .env      # on Windows: copy .env.example .env
```

Fill in `.env`, then start the API:

```bash
npm start
```

The API runs on `http://localhost:5000`. Open `http://localhost:5000/api/health` and you should see `{"ok":true,"db":true}`. The `messages` table is created automatically the first time it starts.

In `js/contact.js`, set `API_URL` to `http://127.0.0.1:5000/api/contact` while testing locally, and to your deployed API address when you publish.

### Environment variables (`backend/.env`)

| Name | What it is |
|---|---|
| `PORT` | Port for the API (default `5000`) |
| `MYSQL_HOST`, `MYSQL_PORT` | Where the database is |
| `MYSQL_USER`, `MYSQL_PASSWORD` | Database login |
| `MYSQL_DATABASE` | Database name, for example `portfolio` |
| `MYSQL_SSL` | `true` for online databases that require an encrypted connection |
| `CORS_ORIGIN` | Websites allowed to call the API, comma-separated, no trailing slash |
| `ADMIN_PASSWORD` | Password for the admin API |
| `ADMIN_TOKEN_SECRET` | Random secret used to sign admin login tokens |

Never commit your `.env` file. It is already listed in `.gitignore`.

## API

| Method and path | What it does |
|---|---|
| `GET /api/health` | Checks the API and the database are working |
| `POST /api/contact` | Saves a message from the contact form |
| `POST /api/admin/login` | Gives an admin token when the password is correct |
| `GET /api/admin/messages` | Lists messages, newest first (needs the token) |
| `PATCH /api/admin/messages/:id` | Marks a message read or unread (needs the token) |
| `DELETE /api/admin/messages/:id` | Deletes a message (needs the token) |

## Deployment

- **Website:** GitHub Pages, published automatically by the workflow in `.github/workflows` whenever `main` is updated.
- **API:** Render web service with the root directory set to `backend`, build command `npm install` and start command `npm start`. The settings from `.env` are added as environment variables in Render.
- **Database:** TiDB Cloud (MySQL-compatible, free tier).

The free Render plan goes to sleep when idle, so the first message after a quiet period can take about a minute to send.

## Credits

Started from a free Bootstrap 4 portfolio template and then customised heavily: new Skills, Experience, Education and Projects sections, a working contact form with a backend, and many layout and style changes. Thanks to the original template's author.

## Contact

- Email: sandeshparab2026@gmail.com
- LinkedIn: https://www.linkedin.com/in/sandesh-parab-a0a49a261/
- GitHub: https://github.com/sandeshparab03
