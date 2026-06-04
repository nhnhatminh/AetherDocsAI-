import os
from dotenv import load_dotenv
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import Chroma

load_dotenv()

VECTOR_DB_DIR = os.path.join(os.path.dirname(__file__), "../data/vector_db")


def run_retrieval_test():
    print("[INFO] Initializing Gemini Embedding Model for retrieval...")
    embedding_model = GoogleGenerativeAIEmbeddings(
        model="models/gemini-embedding-001", google_api_key=os.getenv("GEMINI_API_KEY")
    )

    print(f"[INFO] Loading existing Vector DB from: {VECTOR_DB_DIR}")
    vector_db = Chroma(
        persist_directory=VECTOR_DB_DIR, embedding_function=embedding_model
    )

    query = "Lai thong tin Access Token de dang nhap"
    print(f"\n[USER QUERY] '{query}'")
    print("[INFO] Querying Vector DB for top 3 most relevant text chunks...\n")

    results = vector_db.similarity_search_with_score(query, k=3)

    if not results:
        print("[WARNING] No relevant documents found in the Vector DB.")
        return

    for index, (doc, score) in enumerate(results, start=1):
        print("=" * 70)
        print(f"RANK #{index} | Similarity Distance Score: {score:.4f}")
        print(f"Source Document: {doc.metadata.get('source', 'unknown')}")
        print(f"Page Number: {doc.metadata.get('page', 'unknown')}")
        print("-" * 70)
        print(f"Content Chunk:\n{doc.page_content}")
        print("=" * 70 + "\n")


if __name__ == "__main__":
    run_retrieval_test()
