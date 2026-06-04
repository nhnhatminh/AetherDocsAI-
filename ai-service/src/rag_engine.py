import os
from dotenv import load_dotenv
from langchain_google_genai import GoogleGenerativeAIEmbeddings, ChatGoogleGenerativeAI
from langchain_groq import ChatGroq
from langchain_community.vectorstores import Chroma

load_dotenv()

VECTOR_DB_DIR = os.path.join(os.path.dirname(__file__), "../data/vector_db")


class RAGEngine:
    def __init__(self):
        self.embedding_model = GoogleGenerativeAIEmbeddings(
            model="models/gemini-embedding-001",
            google_api_key=os.getenv("GEMINI_API_KEY"),
        )

        self.vector_db = Chroma(
            persist_directory=VECTOR_DB_DIR, embedding_function=self.embedding_model
        )

        groq_key = os.getenv("GROQ_API_KEY")
        if groq_key:
            print("[INFO] Initializing ultra-fast Groq LLM Layer (Llama-3.3-70b)...")
            self.llm = ChatGroq(
                model="llama-3.3-70b-versatile", temperature=0.2, groq_api_key=groq_key
            )
        else:
            print("[WARNING] Groq Key not found. Falling back to Gemini 2.0 Flash...")
            self.llm = ChatGoogleGenerativeAI(
                model="gemini-2.0-flash",
                temperature=0.2,
                max_retries=0,
                google_api_key=os.getenv("GEMINI_API_KEY"),
                convert_system_message_to_human=True,
            )

    def generate_answer(self, user_query: str) -> dict:
        try:
            relevant_docs = self.vector_db.similarity_search(user_query, k=3)

            context_parts = []
            source_citations = []

            for doc in relevant_docs:
                context_parts.append(doc.page_content)
                citation = {
                    "source": doc.metadata.get("source", "unknown"),
                    "page": doc.metadata.get("page", "unknown"),
                }
                if citation not in source_citations:
                    source_citations.append(citation)

            combined_context = "\n---\n".join(context_parts)

            system_instruction = (
                "You are an expert technical support assistant for the KiotViet Public API platform.\n"
                "Your task is to answer the user's question accurately and professionally using ONLY the provided context below.\n"
                "If the context does not contain enough information to answer the question, politely state that the information is not available in the document.\n"
                "Always answer in Vietnamese. Keep the technical terms, endpoints, and code snippets in English as presented in the context.\n\n"
                f"CONTEXT:\n{combined_context}\n"
            )

            messages = [("system", system_instruction), ("human", user_query)]

            print("[INFO] Invoking LLM for generation...")
            ai_response = self.llm.invoke(messages)

            return {
                "status": "success",
                "answer": ai_response.content,
                "citations": source_citations,
            }

        except Exception as e:
            error_message = str(e)
            print(f"[ERROR] Engine execution failed: {error_message}")
            return {
                "status": "error",
                "reason": error_message,
                "answer": "Hệ thống đang gặp sự cố kết nối tầng tài nguyên Cloud. Vui lòng kiểm tra lại cấu hình tài khoản.",
                "citations": [],
            }


if __name__ == "__main__":
    engine = RAGEngine()
    test_query = "Lam the nao de lay access token dang nhap vao he thong?"

    print(f"\n[USER QUESTION]: {test_query}")
    result = engine.generate_answer(test_query)

    print("\n" + "=" * 80)
    print("[AI RESPONSE]:")
    print(result["answer"])
    print("=" * 80)
    if result["citations"]:
        print("[CITATIONS / SOURCES]:")
        for source in result["citations"]:
            print(f"- File: {source['source']} | Page: {source['page']}")
        print("=" * 80 + "\n")
