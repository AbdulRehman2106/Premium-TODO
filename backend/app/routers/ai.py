"""AI chat and analysis endpoints."""
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List

from ..database import get_session
from ..models import (
    User, Task, TaskCreate, StatusEnum,
    AIChatRequest, AIAnalyzeRequest, ChatSession, ChatMessage,
    AIChatResponse, ChatSessionPublic
)
from ..auth import get_current_user as auth_get_current_user
from ..services import ai_service

router = APIRouter(tags=["ai"])


@router.get("/ai/sessions/", response_model=List[ChatSessionPublic])
def list_sessions(current_user: User = Depends(auth_get_current_user), session: Session = Depends(get_session)):
    return session.exec(
        select(ChatSession).where(ChatSession.user_id == current_user.id).order_by(ChatSession.created_at.desc())
    ).all()


@router.get("/ai/sessions/{session_id}", response_model=List[ChatMessage])
def get_session_messages(
    session_id: UUID,
    current_user: User = Depends(auth_get_current_user),
    session: Session = Depends(get_session)
):
    db_session = session.get(ChatSession, session_id)
    if not db_session or db_session.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Session not found")
    return db_session.messages


@router.delete("/ai/sessions/{session_id}")
def delete_session(
    session_id: UUID,
    current_user: User = Depends(auth_get_current_user),
    session: Session = Depends(get_session)
):
    try:
        db_session = session.get(ChatSession, session_id)
        if not db_session or db_session.user_id != current_user.id:
            raise HTTPException(status_code=404, detail="Session not found")
        messages = session.exec(select(ChatMessage).where(ChatMessage.session_id == session_id)).all()
        for msg in messages:
            session.delete(msg)
        session.delete(db_session)
        session.commit()
        return {"status": "success"}
    except Exception as e:
        from ..exceptions import logger
        logger.error(f"Failed to delete session: {e}")
        raise HTTPException(status_code=500, detail="Database error during deletion")


@router.post("/ai/chat", response_model=AIChatResponse)
async def ai_chat(
    request: AIChatRequest,
    current_user: User = Depends(auth_get_current_user),
    session: Session = Depends(get_session)
):
    from ..services import ai_service as ai_svc
    try:
        chat_session_id = request.session_id
        if chat_session_id:
            db_session = session.get(ChatSession, chat_session_id)
            if not db_session or db_session.user_id != current_user.id:
                raise HTTPException(status_code=404, detail="Session not found")
        else:
            title = request.message[:40] + ("..." if len(request.message) > 40 else "")
            db_session = ChatSession(user_id=current_user.id, title=title)
            session.add(db_session)
            session.commit()
            session.refresh(db_session)
            chat_session_id = db_session.id

        user_msg = ChatMessage(session_id=chat_session_id, role="user", content=request.message)
        session.add(user_msg)

        tasks_context = ""
        try:
            user_tasks = session.exec(select(Task).where(Task.user_id == current_user.id)).all()
            tasks_context = "\n".join([f"- {t.title} [{t.status}]" for t in user_tasks])
        except Exception:
            from ..exceptions import logger
            logger.warning("Failed to fetch tasks context for AI chat")
            pass

        def on_action(action_type, payload):
            try:
                if action_type == "add_task":
                    from datetime import date as dt_date
                    new_task = Task(
                        user_id=current_user.id,
                        title=payload.get("title"),
                        priority=payload.get("priority", "medium"),
                        date=payload.get("date") or dt_date.today().isoformat(),
                        time=payload.get("time") or "12:00",
                        description=payload.get("description", "AI Integrated Task")
                    )
                    session.add(new_task)
                    session.commit()
                    return f"Synchronization complete. Task '{new_task.title}' is now part of your neural grid."
                elif action_type == "update_task":
                    ident = payload.get("identifier")
                    new_status = payload.get("status")
                    db_task = session.exec(select(Task).where((Task.id == ident) | (Task.title == ident))).first()
                    if db_task and db_task.user_id == current_user.id:
                        db_task.status = new_status
                        session.add(db_task)
                        session.commit()
                        return f"Neural recalibration: '{db_task.title}' is now marked as {new_status}."
                    return "Task identification failure. Target not found."
                elif action_type == "delete_task":
                    ident = payload.get("identifier")
                    db_task = session.exec(select(Task).where((Task.id == ident) | (Task.title == ident))).first()
                    if db_task and db_task.user_id == current_user.id:
                        session.delete(db_task)
                        session.commit()
                        return f"Momentum purge: Task '{db_task.title}' has been removed."
                    return "Purge failed. Task not found."
                elif action_type == "get_analytics":
                    tasks = session.exec(select(Task).where(Task.user_id == current_user.id)).all()
                    completed = len([t for t in tasks if t.status == 'done'])
                    return f"Momentum Audit: {len(tasks)} total tasks synchronized. {completed} completed. Efficiency score: {(completed/len(tasks)*100 if tasks else 0):.1f}%."
            except Exception as e:
                return f"Neural processing error: {str(e)}"
            return "Command unmapped."

        enriched_prompt = f"Here are my tasks:\n{tasks_context}\n\n{request.message}" if tasks_context else request.message
        response = await ai_svc.get_chat_response(enriched_prompt, tasks_context=tasks_context, on_action=on_action)

        assistant_msg = ChatMessage(session_id=chat_session_id, role="assistant", content=response)
        session.add(assistant_msg)
        session.commit()
        return {"response": response, "session_id": chat_session_id}
    except Exception as db_err:
        from ..exceptions import logger
        logger.warning(f"Volatile Mode: Returning response without saving history. Error: {db_err}")
        response = await ai_svc.get_chat_response(request.message)
        return {"response": response, "session_id": UUID("00000000-0000-0000-0000-000000000000")}


@router.post("/ai/analyze")
async def ai_analyze(request: AIAnalyzeRequest, current_user: User = Depends(auth_get_current_user)):
    from ..services import ai_service as ai_svc
    tasks_summary = "\n".join([
        f"- {task.title} [Status: {task.status}, Priority: {task.priority}]"
        for task in request.tasks
    ])
    response = await ai_svc.analyze_tasks(tasks_summary)
    if "AI Service Error" in response:
        raise HTTPException(status_code=500, detail=response)
    return {"analysis": response}
