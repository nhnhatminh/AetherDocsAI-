import os
import time
from dotenv import load_dotenv
from langchain_community.document_loaders import PyPDFDirectoryLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import Chroma
from utils.text_processor import clean_and_normalize_text

load_dotenv()

INPUT_DIR = os.path.join(os.path.dirname(__file__), "../data/input")
VECTOR_DB_DIR = os.path.join(os.path.dirname(__file__), "../data/vector_db")


def run_pipeline():
    print("[INFO] Starting Data Ingestion Pipeline with Gemini...")

    os.makedirs(INPUT_DIR, exist_ok=True)
    os.makedirs(VECTOR_DB_DIR, exist_ok=True)

    if len(os.listdir(INPUT_DIR)) == 0:
        print(
            f"[ERROR] Please add PDF files into {INPUT_DIR} directory before running."
        )
        return

    print(f"[INFO] Loading documents from: {INPUT_DIR}")
    loader = PyPDFDirectoryLoader(INPUT_DIR)
    raw_documents = loader.load()
    print(f"[INFO] Successfully loaded {len(raw_documents)} pages from PDFs.")

    print("[INFO] Cleaning and normalizing text content...")
    for doc in raw_documents:
        doc.page_content = clean_and_normalize_text(doc.page_content)
        file_name = os.path.basename(doc.metadata.get("source", "unknown"))
        doc.metadata["source"] = file_name

    print("[INFO] Chunking documents into smaller segments...")
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=600,
        chunk_overlap=120,
        length_function=len,
        separators=["\n\n", "\n", ".", " ", ""],
    )
    final_chunks = text_splitter.split_documents(raw_documents)
    print(f"[INFO] Generated {len(final_chunks)} semantic text chunks.")

    print("[INFO] Initializing Gemini Embedding Model...")
    embedding_model = GoogleGenerativeAIEmbeddings(
        model="models/gemini-embedding-001", google_api_key=os.getenv("GEMINI_API_KEY")
    )

    print(f"[INFO] Storing vectors locally inside: {VECTOR_DB_DIR}")

    BATCH_SIZE = 90
    total_chunks = len(final_chunks)
    total_batches = (total_chunks - 1) // BATCH_SIZE + 1

    print(f"[INFO] Processing batch 1/{total_batches} ({BATCH_SIZE} chunks)...")
    first_batch = final_chunks[:BATCH_SIZE]
    vector_db = Chroma.from_documents(
        documents=first_batch,
        embedding=embedding_model,
        persist_directory=VECTOR_DB_DIR,
    )
    vector_db.persist()

    batch_count = 2
    for i in range(BATCH_SIZE, total_chunks, BATCH_SIZE):
        print(
            f"[WARNING] Rate limit defense: Waiting 60 seconds to reset Gemini API quota safely..."
        )
        time.sleep(60)

        current_batch = final_chunks[i : i + BATCH_SIZE]
        print(
            f"[INFO] Processing batch {batch_count}/{total_batches} ({len(current_batch)} chunks)..."
        )

        vector_db.add_documents(documents=current_batch)
        vector_db.persist()
        batch_count += 1

    print(
        "[SUCCESS] Data Ingestion Pipeline completed successfully. Vector DB is ready (Free Tier)!"
    )


if __name__ == "__main__":
    run_pipeline()
