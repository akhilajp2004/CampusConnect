# CampusConnect – Smart Campus Lost & Found Portal

A full-stack web application that helps students and staff report, discover, and recover lost belongings within a college campus.

<p align="center">
  <strong>Reuniting campus belongings, faster and simpler.</strong>
</p>

## 🌐 Live Demo

**Visit CampusConnect:** https://campusconnect-x41p.netlify.app

## 📌 Project Overview

CampusConnect is a smart campus Lost and Found Portal designed to simplify the process of reporting and recovering misplaced belongings in educational institutions.

In a college environment, students and staff frequently lose personal belongings such as ID cards, books, calculators, water bottles, watches, and other essential items. Traditional lost-and-found processes often depend on manual communication, notice boards, or contacting different departments.

CampusConnect provides a centralized digital platform where users can report lost or found items, browse reported belongings, and submit claims to recover their possessions.

The application uses Supabase as its backend database to store and retrieve reports, while Netlify hosts the deployed frontend.

## 🎯 Problem Statement

In educational institutions, there is no convenient centralized platform for managing lost and found belongings. Manual reporting methods make it difficult to communicate information, track reported items, and connect owners with people who find their belongings.

CampusConnect addresses this problem by providing an accessible, centralized, and user-friendly web application for managing campus lost-and-found reports.

## ✨ Key Features

- **Report Lost Items:** Submit details about misplaced belongings, including item name, category, last-seen location, and description.
- **Report Found Items:** Report belongings discovered around the campus to help locate their owners.
- **Browse Items:** View reported lost and found items in one place.
- **Search and Filtering:** Find items using available search and filtering options.
- **Claim Items:** Submit a claim for an item and view its claimed status.
- **Dashboard:** Display report statistics, including total reports, lost items, found items, and claimed items.
- **Delete Reports:** Remove reports when necessary.
- **Database Persistence:** Store item reports in Supabase PostgreSQL so that data remains available after refreshing the website.
- **Real-time Synchronization:** Use Supabase capabilities to keep application data synchronized.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Building the user interface |
| JavaScript | Application logic |
| HTML5 | Web page structure |
| CSS3 | Styling and responsive design |
| Vite | Frontend development and build tool |
| Supabase | Backend services and database integration |
| PostgreSQL | Relational database |
| Supabase JavaScript Client | Communication with Supabase |
| Netlify | Application hosting and deployment |
| Git & GitHub | Version control and source code management |

## 🏗️ System Architecture

CampusConnect follows a client-server architecture.

```text
              USER
                |
                v
       React.js Frontend
                |
                v
       Supabase JavaScript
             Client
                |
                v
        Supabase Backend
                |
                v
        PostgreSQL Database
                |
                v
       Store and Retrieve
          Item Reports
```

### Architecture Components

1. **Frontend:** React.js provides the interface for reporting, browsing, searching, and managing lost and found items.
2. **Backend:** Supabase provides backend services and handles communication between the application and database.
3. **Database:** PostgreSQL stores item information, descriptions, categories, locations, statuses, and claim details.
4. **Hosting:** Netlify hosts the production application.
5. **Version Control:** GitHub stores the source code and tracks project changes.

## 📂 Project Structure

```text
CampusConnect/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── ClaimModal.jsx
│   │   ├── ConfirmModal.jsx
│   │   ├── Dashboard.jsx
│   │   ├── ItemBrowser.jsx
│   │   ├── ItemForm.jsx
│   │   └── Toast.jsx
│   │
│   ├── lib/
│   │   └── supabase.js
│   │
│   ├── services/
│   │   └── itemsService.js
│   │
│   ├── App.jsx
│   └── styles.css
│
├── supabase/
│   ├── schema.sql
│   ├── seed.sql
│   └── migrate_existing_items.sql
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## ⚙️ Installation and Setup

Follow these steps to run CampusConnect locally.

### Prerequisites

Make sure the following are installed:

- Node.js (v20 recommended)
- npm
- Git
- A Supabase account

### 1. Clone the Repository

```bash
git clone https://github.com/akhilajp2004/CampusConnect.git
```

### 2. Navigate to the Project Directory

```bash
cd CampusConnect
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root directory.

Add the following variables:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_or_publishable_key
```

Replace the placeholder values with the corresponding credentials from your Supabase project.

**Important:** Never upload `.env.local` or private service-role/secret keys to GitHub.

### 5. Configure Supabase Database

1. Create a Supabase project.
2. Open the SQL Editor.
3. Run the database setup script from `supabase/schema.sql`.
4. Configure the required Row Level Security (RLS) policies.
5. Run the migration script if you are upgrading an existing database.

### 6. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

### 7. Create a Production Build

```bash
npm run build
```

The production-ready files will be generated inside the `dist` directory.

## 🗄️ Database

CampusConnect uses Supabase PostgreSQL to manage application data.

The `items` table stores information such as:

- Item ID
- Item name and title
- Description
- Category
- Location
- Item status
- Contact information
- Image URL
- Report creation date
- Claim details

The application uses database operations to create, retrieve, update, and delete item reports.

## 🚀 Deployment

The application is deployed using Netlify.

Deployment workflow:

1. Source code is maintained in GitHub.
2. The production frontend is built using Vite.
3. Netlify hosts the production build.
4. Supabase environment variables are configured in Netlify.
5. The deployed application communicates with the Supabase PostgreSQL database.

**Live Application:** https://campusconnect-x41p.netlify.app

## 🔒 Security Considerations

- Supabase credentials are configured using environment variables.
- The `.env.local` file is excluded from Git tracking.
- Database access should be controlled through appropriate Row Level Security policies.
- The frontend should use only the Supabase publishable/anon key, never a service-role or secret key.

## 🔮 Future Enhancements

- User authentication and role-based access.
- Image uploads for lost and found items.
- Email or notification alerts when matching items are reported.
- Advanced item matching based on category and location.
- Admin dashboard for managing reports.
- Improved claim verification and approval workflow.

## 👩‍💻 Developer

**Developed as a Smart Campus Lost and Found Portal project.**

GitHub: https://github.com/akhilajp2004/CampusConnect

---

<p align="center">
  <strong>CampusConnect – Making campus life easier by helping lost belongings find their way home.</strong>
</p>
