
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, field_validator
from datetime import date
from typing import Literal
from database import get_db_connection
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="TaskFlow API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)


class Task(BaseModel):
    task_name: str = Field(min_length=1, max_length=255)
    priority: Literal["high", "medium", "low"]
    deadline: date
    status: Literal["pending", "in-progress", "completed"] = "pending"

    @field_validator("task_name")
    @classmethod
    def validate_task_name(cls, value):
        if not value.strip():
            raise ValueError("Task name cannot be empty")
        return value.strip()


@app.get("/")
def home():
    return {"message": "Welcome to TaskFlow API"}


@app.get("/tasks")
def get_tasks():
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute("SELECT * FROM tasks")
        return cursor.fetchall()
    finally:
        cursor.close()
        connection.close()


@app.post("/tasks")
def create_task(task: Task):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        query = """
        INSERT INTO tasks (task_name, priority, deadline, status)
        VALUES (%s, %s, %s, %s)
        """

        values = (
            task.task_name,
            task.priority,
            task.deadline,
            task.status
        )

        cursor.execute(query, values)
        connection.commit()

        return {
            "message": "Task created successfully!",
            "task_id": cursor.lastrowid
        }
    finally:
        cursor.close()
        connection.close()


@app.put("/tasks/{task_id}")
def update_task(task_id: int, task: Task):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        query = """
        UPDATE tasks
        SET task_name = %s,
            priority = %s,
            deadline = %s,
            status = %s
        WHERE id = %s
        """

        values = (
            task.task_name,
            task.priority,
            task.deadline,
            task.status,
            task_id
        )

        cursor.execute(query, values)

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Task not found"
            )

        connection.commit()

        return {"message": "Task updated successfully!"}
    finally:
        cursor.close()
        connection.close()


@app.delete("/tasks/{task_id}")
def delete_task(task_id: int):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        query = "DELETE FROM tasks WHERE id = %s"

        cursor.execute(query, (task_id,))

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Task not found"
            )

        connection.commit()

        return {"message": "Task deleted successfully!"}
    finally:
        cursor.close()
        connection.close()
