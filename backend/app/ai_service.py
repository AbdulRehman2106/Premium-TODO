import os
from typing import Optional, List, Any
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class AIService:
    """
    AIService handles integration with the Google Gemini API using modern Agent patterns.
    Supports multi-turn interactions, tool-calling, and automatic model fallback.
    """

    def __init__(self):
        self.api_key: Optional[str] = os.getenv("GEMINI_API_KEY")
        self._client = None  # lazy — only build when a key exists
        # List of cutting-edge models for fallback (Post-2.0 versions)
        self.available_models = [
            "gemini-2.0-flash",      # Fast, good for simple chat
            "gemini-2.5-flash-lite", # Lighter = more free quota available
            "gemini-3.1-flash-lite", # Latest lite
            "gemini-2.5-flash",      # Smarter but may be loaded
            "gemini-3-flash-preview",
            "gemini-2.5-pro",
        ]
        # Tiny in-memory cache: identical prompts within TTL skip the API entirely.
        self._cache: dict[str, tuple[float, str]] = {}
        self._cache_ttl = float(os.getenv("AI_CACHE_TTL", "60"))
        self._offline_fallback = (
            "I'm operating in offline mode right now — the AI service is "
            "unavailable (quota or connectivity). Your tasks are unaffected; "
            "please try again shortly."
        )
        self.base_instruction = (
            "You are the 'Neural Assistant' for TaskForge. "
            "You have access to tools to interact with the user's tasks. "
            "Always use the available tools when asked about tasks or productivity status. "
            "If the user asks to add or create a task, use the 'add_task' tool with the provided details. "
            f"CURRENT DATE: {__import__('datetime').date.today().isoformat()}. "
            "Use this date when the user says 'today' or 'tomorrow' or any relative date. "
            "Be professional and futuristic."
        )

    def _get_tools(self, tasks_summary: str = "", on_action: Any = None) -> List[Any]:
        """Defines a comprehensive toolset for the Neural Assistant."""
        
        def get_current_task_status():
            """Returns the current status of all user tasks for analysis."""
            return tasks_summary if tasks_summary else "No tasks found in current synchronization."

        def add_task(title: str, priority: str = "medium", date: str = "", time: str = "", description: str = ""):
            """
            Adds a new task. Priority: low, medium, high, urgent. Date: YYYY-MM-DD. Time: HH:MM.
            """
            if on_action:
                return on_action("add_task", {"title": title, "priority": priority, "date": date, "time": time, "description": description})
            return "Task executor offline."

        def update_task_status(task_id_or_title: str, new_status: str):
            """
            Updates the status of a task. new_status must be: todo, in-progress, done.
            Provide the task UUID as identifier — title-based matching is not supported.
            """
            if on_action:
                return on_action("update_task", {"identifier": task_id_or_title, "status": new_status})
            return "Update executor offline."

        def delete_task(task_id_or_title: str):
            """Deletes a specific task. Provide the task UUID — title-based matching is not supported."""
            if on_action:
                return on_action("delete_task", {"identifier": task_id_or_title})
            return "Deletion executor offline."

        def get_productivity_insights():
            """Analyzes momentum based on task completion and expiry."""
            if on_action:
                return on_action("get_analytics", {})
            return "Analytics engine offline."

        return [get_current_task_status, add_task, update_task_status, delete_task, get_productivity_insights]

    def _get_client(self):
        if self._client is None and self.api_key:
            from google import genai
            self._client = genai.Client(api_key=self.api_key)
        return self._client

    def _cached_or_none(self, prompt: str) -> Optional[str]:
        import time
        entry = self._cache.get(prompt)
        if not entry:
            return None
        ts, text = entry
        if time.time() - ts < self._cache_ttl:
            return text
        del self._cache[prompt]
        return None

    def _cache_set(self, prompt: str, text: str):
        import time
        self._cache[prompt] = (time.time(), text)
        # Bound memory: drop oldest if the map grows too large
        if len(self._cache) > 500:
            try:
                oldest = min(self._cache, key=lambda k: self._cache[k][0])
                del self._cache[oldest]
            except ValueError:
                pass

    async def get_chat_response(self, prompt: str, tasks_context: str = "", on_action: Any = None) -> str:
        """
        Executes a chat interaction with automatic tool handling and model fallback.
        Degrades gracefully when the API key is missing or all models are saturated.
        """
        from google.genai import types

        if not self.api_key:
            return self._offline_fallback

        cached = self._cached_or_none(prompt)
        if cached is not None:
            return cached

        client = self._get_client()
        if client is None:
            return self._offline_fallback

        last_error = ""
        for model_name in self.available_models:
            try:
                print(f"Neural Link: Attempting synchronization with {model_name}...")
                async with client.aio as aclient:
                    response = await aclient.models.generate_content(
                        model=model_name,
                        contents=prompt,
                        config=types.GenerateContentConfig(
                            system_instruction=self.base_instruction,
                            tools=self._get_tools(tasks_context, on_action),
                            automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=False),
                            temperature=0.7,
                        )
                    )

                    if response and response.text:
                        text = response.text.strip()
                        self._cache_set(prompt, text)
                        return text
                    continue  # Try next model if response is empty

            except Exception as e:
                err_msg = str(e)
                print(f"Neural Link: Node {model_name} disruption. Error: {err_msg}")
                last_error = err_msg
                # Transient (429, 503, RESOURCE_EXHAUSTED, UNAVAILABLE) — switch nodes
                if any(code in err_msg for code in ["429", "503", "RESOURCE_EXHAUSTED", "UNAVAILABLE"]):
                    print(f"Neural Link: Node {model_name} busy ({err_msg[:60]}). Switching nodes...")
                    continue
                else:
                    return f"Neural link fatal disruption: {err_msg}"

        # All nodes exhausted — friendly degradation instead of raw error dump.
        print(f"Neural Link: all nodes saturated. Last error: {last_error}")
        return self._offline_fallback

    async def analyze_tasks(self, tasks_summary: str) -> str:
        """
        Provides a brief productivity insight using the Agent's analytical capabilities.
        """
        analysis_prompt = (
            "Analyze these tasks and provide a brief (2-3 sentences) neural optimization strategy:\n\n"
            f"{tasks_summary}"
        )
        
        return await self.get_chat_response(analysis_prompt)
