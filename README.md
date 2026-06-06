# HireSphere – Development and Enhancement of a Job Portal System

## Overview

HireSphere is a modern web-based Job Portal System designed to connect job seekers with recruiters through an efficient and user-friendly recruitment platform. The system provides job posting, application management, candidate tracking, company profiling, and administrative oversight functionalities.

This project was developed as a Bachelor of Engineering (B.Eng) Final Year Project under the title:

**Development and Enhancement of a Job Portal System (HireSphere)**

---

## Features

### Job Seeker Features

* User Registration and Login
* Profile Management
* Resume Management
* Job Search and Filtering
* Job Application Submission
* Saved Jobs
* Application Tracking
* Notifications
* Password Management

### Recruiter Features

* Recruiter Registration and Login
* Company Profile Management
* Job Posting
* Job Editing and Deletion
* Applicant Management
* Application Status Updates
* Recruiter Dashboard and Analytics

### Administrator Features

* User Management
* Recruiter Management
* Job Management
* Platform Monitoring
* Analytics Dashboard
* Role-Based Access Control

---

## Technology Stack

### Frontend

* React 19
* Vite
* TypeScript
* Tailwind CSS
* Wouter
* React Query

### Backend

* Node.js
* Express.js
* TypeScript

### Database

* PostgreSQL
* Drizzle ORM

### Authentication

* JWT (JSON Web Tokens)

### API Development

* OpenAPI Specification
* Orval API Client Generation

---

## System Architecture

Frontend (React + Vite)

↓

Backend API (Express.js)

↓

Drizzle ORM

↓

PostgreSQL Database

---

## User Roles

### Job Seeker

* Search Jobs
* Apply for Jobs
* Manage Profile
* Track Applications

### Recruiter

* Create Jobs
* Manage Jobs
* Review Applicants
* Manage Company Profile

### Administrator

* Manage Users
* Manage Jobs
* View Analytics
* Monitor Platform Activities

---

## Project Structure

```text
artifacts/
├── api-server/
└── hiresphere/

lib/
├── db/
├── api-spec/
└── api-client-react/
```

## Installation

### Clone Repository

```bash
git clone https://github.com/GreatnessNkoko/HireSphere.git
cd HireSphere
```

### Install Dependencies

```bash
pnpm install
```

### Configure Environment Variables

Create a `.env` file:

```env
DATABASE_URL=your_database_url
SESSION_SECRET=your_secret_key
PORT=8080
```

### Run Development Servers

```bash
pnpm dev
```

---

## Database Schema

Core entities include:

* Users
* Jobs
* Applications
* Companies
* Saved Jobs
* Notifications
* Password Resets

---

## Current Status

✅ Frontend Completed

✅ Backend Completed

✅ Database Integrated

✅ Authentication Implemented

✅ Role-Based Access Control Implemented

✅ Recruiter Workflow Implemented

✅ Job Seeker Workflow Implemented

✅ Administrator Dashboard Implemented

✅ GitHub Repository Created

---

## Future Enhancements

* PDF Resume Upload and Storage
* Email Notification Integration
* Real-Time Notifications
* Advanced Search and Filtering
* Mobile Application Version
* AI-Assisted Job Matching

---

## Author

Nkoko Joel

Bachelor of Engineering (B.Eng) Final Year Project

HireSphere – Your Gateway to Smarter Hiring

---

## License

This project is developed for academic and educational purposes.
