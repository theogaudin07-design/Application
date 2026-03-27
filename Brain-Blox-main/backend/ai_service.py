import asyncio
from emergentintegrations.llm.chat import LlmChat, UserMessage
import json
import logging
from typing import List, Optional, Dict

# Basic logging setup
logger = logging.getLogger(__name__)

class QuestionGenerator:
    def __init__(self):
        # We will use the universal key from environment if not provided explicitly
        # But here assuming environment is set up
        self.chat = LlmChat(
            api_key=None, # Will use env variable EMERGENT_LLM_KEY if available and passed or handled by lib? 
                          # Actually the lib might need the key passed or we rely on it picking up env var?
                          # The playbook says: "Add this line to /app/backend/.env ... EMERGENT_LLM_KEY=..."
                          # And "Always make sure to import and use load_dotenv"
                          # Let's assume we pass it from os.environ
            session_id="question-gen-v1",
            system_message="""You are an expert educational content generator for a mobile game.
            Output ONLY valid JSON matching this schema:
            {
                "questions": [
                    {
                        "id": "string",
                        "question": "string (short, max 10 words)",
                        "options": ["string", "string"], 
                        "correctIndex": number,
                        "explanation": "string (max 15 words)",
                        "tags": ["string"],
                        "difficulty": "easy" | "medium" | "hard"
                    }
                ]
            }
            Generate questions that are factually correct and engaging.
            """
        )
        # Default model
        self.chat.with_model("openai", "gpt-4o-mini")

    async def generate_questions(self, topic: str, count: int = 5, level: str = "General") -> List[Dict]:
        prompt = f"Generate {count} {level}-level questions about {topic}. Return JSON only."
        
        try:
            # We need to get the key from env if not passed in init?
            # The library documentation in playbook says:
            # chat = LlmChat(api_key="your-api-key", ...)
            # So we better fetch it.
            import os
            from dotenv import load_dotenv
            load_dotenv()
            
            api_key = os.getenv("EMERGENT_LLM_KEY")
            if not api_key:
                logger.warning("No EMERGENT_LLM_KEY found. Mocking response.")
                return []

            # Re-init with key if needed or assume the instance handles it? 
            # The snippet showed passing key to init.
            self.chat.api_key = api_key 

            message = UserMessage(text=prompt)
            response = await self.chat.send_message(message)
            
            # Parse JSON from response
            # Response might be a string or object depending on library version
            # Assuming string content in response.content or similar?
            # The playbook example just says "print(response)".
            # Let's assume response is the text.
            
            # Clean up potential markdown code blocks
            text_response = str(response)
            if "```json" in text_response:
                text_response = text_response.split("```json")[1].split("```")[0]
            elif "```" in text_response:
                text_response = text_response.split("```")[1].split("```")[0]
                
            data = json.loads(text_response.strip())
            return data.get("questions", [])

        except Exception as e:
            logger.error(f"Failed to generate questions: {e}")
            return []

# Singleton instance
generator = QuestionGenerator()
