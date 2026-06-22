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
            # Check if database has collection and has documents
            try:
                if self.vector_db._collection.count() == 0:
                    print("[INFO] Guardrail Layer 0 Triggered: Vector DB is empty.")
                    return {
                        "status": "success",
                        "answer": "Tôi không tìm thấy thông tin này trong tài liệu hiện tại",
                        "citations": []
                    }
            except Exception:
                pass

            # Guardrail Layer 1: Vector similarity threshold check
            relevant_docs_with_scores = self.vector_db.similarity_search_with_score(user_query, k=3)
            
            if not relevant_docs_with_scores:
                print("[INFO] Guardrail Layer 1 Triggered: No relevant documents returned.")
                return {
                    "status": "success",
                    "answer": "Tôi không tìm thấy thông tin này trong tài liệu hiện tại",
                    "citations": []
                }

            # Filter relevant documents by a distance threshold (e.g. L2 distance <= 1.35)
            THRESHOLD = 1.35
            filtered_docs = []
            source_citations = []
            
            for doc, score in relevant_docs_with_scores:
                print(f"[INFO] Retrieve chunk from '{doc.metadata.get('source')}' (page {doc.metadata.get('page')}) with distance score={score:.4f}")
                if score <= THRESHOLD:
                    filtered_docs.append(doc)
                    citation = {
                        "source": doc.metadata.get("source", "unknown"),
                        "page": doc.metadata.get("page", "unknown"),
                    }
                    if citation not in source_citations:
                        source_citations.append(citation)

            # If no documents pass the similarity threshold, reject immediately to prevent hallucination
            if not filtered_docs:
                print(f"[INFO] Guardrail Layer 1 Triggered: No chunks match the threshold of {THRESHOLD}.")
                return {
                    "status": "success",
                    "answer": "Tôi không tìm thấy thông tin này trong tài liệu hiện tại",
                    "citations": []
                }

            context_parts = [doc.page_content for doc in filtered_docs]
            combined_context = "\n---\n".join(context_parts)

            # Guardrail Layer 2: Strict system prompt instruction
            system_instruction = (
                "You are an expert technical support assistant for the KiotViet Public API platform.\n"
                "Your task is to answer the user's question accurately and professionally using ONLY the provided context below.\n"
                "Strict Rule 1: If the context does not contain enough information to answer the question, or if the question is unrelated to the context, you MUST answer exactly: 'Tôi không tìm thấy thông tin này trong tài liệu hiện tại'. Do not add any explanation, prefix, suffix or other characters.\n"
                "Strict Rule 2: Do not make up any information or hallucinate. Every claim must be directly supported by the context.\n"
                "Always answer in Vietnamese. Keep the technical terms, endpoints, and code snippets in English as presented in the context.\n\n"
                f"CONTEXT:\n{combined_context}\n"
            )

            messages = [("system", system_instruction), ("human", user_query)]

            print("[INFO] Invoking LLM for generation...")
            ai_response = self.llm.invoke(messages)
            answer = ai_response.content.strip()

            # Guardrail Layer 3: Post-processing check
            refusal_keywords = [
                "tôi không tìm thấy", 
                "không tìm thấy thông tin", 
                "không có thông tin", 
                "không nằm trong tài liệu", 
                "không được đề cập",
                "not found in the document",
                "does not contain information",
                "unable to find"
            ]
            
            lower_answer = answer.lower()
            # If output is too short or matches refusal keywords, normalize it to the target string
            if any(keyword in lower_answer for keyword in refusal_keywords) or len(answer) < 5:
                print("[INFO] Guardrail Layer 3 Triggered: Normalizing refusal response.")
                return {
                    "status": "success",
                    "answer": "Tôi không tìm thấy thông tin này trong tài liệu hiện tại",
                    "citations": []
                }

            return {
                "status": "success",
                "answer": answer,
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
