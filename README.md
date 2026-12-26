# TaskFlow – Personal Task Management System

TaskFlow is a full-stack web application designed to help users organize, manage, and track their daily tasks efficiently.

Users can create tasks, set priorities and deadlines, update task statuses, search and filter tasks, and monitor their progress through an interactive dashboard.

## Features

- Create, edit, and delete tasks.
- Set task priorities: High, Medium, and Low.
- Manage task statuses: Pending, In Progress, and Completed.
- Set deadlines and identify overdue tasks.
- Search tasks by name.
- Filter tasks by status and priority.
- Sort tasks by deadline and priority.
- Dashboard displaying task statistics.
- Form validation and error handling.
- Responsive user interface for desktop and mobile devices.
- MySQL database integration for persistent storage.

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Python
- FastAPI
- REST API

**Database**
- MySQL

**Tools**
- Visual Studio Code
- MySQL Workbench
- Swagger UI

## Project Structure

```text
TaskFlow/
├── backend/
│   ├── main.py
│   ├── database.py
│   └── .env
├── index.html
├── style.css
├── script.js
├── requirements.txt
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone <your-github-repository-url>
cd TaskFlow
```

### 2. Create a virtual environment

```bash
python -m venv backend/venv
```

### 3. Activate the virtual environment

Windows PowerShell:

```powershell
.\backend\venv\Scripts\Activate.ps1
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure MySQL

Create a MySQL database named `taskflow` and configure the required `tasks` table.

Create a `backend/.env` file with your local database credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=taskflow
```

### 6. Run the backend

```powershell
cd backend
uvicorn main:app --reload
```

Backend URL: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### 7. Run the frontend

Open `index.html` in your browser or use the VS Code Live Server extension.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks` | Retrieve all tasks |
| POST | `/tasks` | Create a task |
| PUT | `/tasks/{task_id}` | Update a task |
| DELETE | `/tasks/{task_id}` | Delete a task |

## Future Enhancements

- User authentication and login.
- Task reminders and notifications.
- Enhanced analytics and reporting.

## Author

**Hemanth G**  
B.E. Computer Science and Engineering (Data Science)