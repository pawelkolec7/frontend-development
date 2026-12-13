from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel

SQLALCHEMY_DATABASE_URL = "sqlite:///./todos.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class DBTask(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    completed = Column(Boolean, default=False)

Base.metadata.create_all(bind=engine)

class TaskInput(BaseModel):
    title: str | None = None
    completed: bool | None = None

class TaskOutput(BaseModel):
    id: int
    title: str | None
    completed: bool

    class Config:
        from_attributes = True

app = FastAPI(title="Multi-Framework ToDo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/tasks/", response_model=list[TaskOutput])
def get_all_tasks(db: Session = Depends(get_db)):
    """Pobierz wszystkie zadania."""
    return db.query(DBTask).all() #SELECT * FROM tasks;

@app.post("/tasks/", response_model=TaskOutput)
def create_task(task: TaskInput, db: Session = Depends(get_db)):
    """Utwórz nowe zadanie."""
    if not task.title:
        raise HTTPException(status_code=400, detail="Tytuł jest wymagany")
        
    db_task = DBTask(title=task.title, completed=task.completed or False)
    db.add(db_task) #INSERT INTO tasks (title, completed) VALUES (?, ?);
    db.commit()
    db.refresh(db_task)
    return db_task

@app.patch("/tasks/{task_id}", response_model=TaskOutput)
def update_task_status(task_id: int, task: TaskInput, db: Session = Depends(get_db)):
    """Zaktualizuj zadanie."""
    db_task = db.query(DBTask).filter(DBTask.id == task_id).first() #SELECT * FROM tasks WHERE id = ?;
    if db_task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    
    if task.title is not None:
        db_task.title = task.title
    if task.completed is not None:
        db_task.completed = task.completed
        
    db.commit() #UPDATE tasks SET title = ?, completed = ? WHERE id = ?;
    db.refresh(db_task)
    return db_task

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    """Usuń zadanie."""
    db_task = db.query(DBTask).filter(DBTask.id == task_id).first() #SELECT * FROM tasks WHERE id = ?;
    if db_task is None:
        raise HTTPException(status_code=404, detail="Task not found")

    db.delete(db_task)
    db.commit() #DELETE FROM tasks WHERE id = ?;
    return {"detail": "Task successfully deleted"}