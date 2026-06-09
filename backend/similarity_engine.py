# backend/similarity_engine.py
from typing import List, Tuple, Optional
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from nlp_processor import preprocess_text


class FAQSimilarityEngine:
    def __init__(self, faq_csv_path: str, threshold: float = 0.4):
        self.faq_csv_path = faq_csv_path
        self.threshold = threshold
        self.df: Optional[pd.DataFrame] = None
        self.vectorizer: Optional[TfidfVectorizer] = None
        self.faq_matrix = None
        self._load_and_prepare()

    def _load_and_prepare(self) -> None:
        df = pd.read_csv(self.faq_csv_path)
        # Ensure standardized columns
        df.columns = [c.strip().lower() for c in df.columns]
        if "question" not in df.columns or "answer" not in df.columns:
            raise ValueError("CSV must contain 'question' and 'answer' columns")

        df["processed_question"] = df["question"].astype(str).apply(preprocess_text)

        self.vectorizer = TfidfVectorizer()
        self.faq_matrix = self.vectorizer.fit_transform(df["processed_question"])
        self.df = df

    def reload(self) -> None:
        """Reload FAQ data and rebuild vectorizer (for FAQ management page)."""
        self._load_and_prepare()

    def find_best_match(self, user_message: str) -> Tuple[str, float, Optional[dict]]:
        """
        Returns:
          (answer, similarity_score, matched_faq_row_dict)
        If below threshold, returns default fallback answer.
        """
        if self.vectorizer is None or self.faq_matrix is None or self.df is None:
            raise RuntimeError("Engine not initialized properly")

        processed = preprocess_text(user_message)
        user_vec = self.vectorizer.transform([processed])
        sims = cosine_similarity(user_vec, self.faq_matrix)[0]

        best_idx = sims.argmax()
        best_score = float(sims[best_idx])

        if best_score < self.threshold:
            return (
                "Sorry, I couldn't find a relevant answer. Please contact support.",
                best_score,
                None,
            )

        row = self.df.iloc[best_idx]
        answer = row["answer"]
        matched = {
            "question": row["question"],
            "answer": row["answer"],
            "similarity": best_score,
        }
        return answer, best_score, matched

    def get_all_faqs(self) -> List[dict]:
        if self.df is None:
            return []
        return self.df[["question", "answer"]].to_dict(orient="records")

    def add_faq(self, question: str, answer: str) -> None:
        df = self.df.copy()
        df = df._append({"question": question, "answer": answer}, ignore_index=True)
        df.to_csv(self.faq_csv_path, index=False)
        self._load_and_prepare()

    def delete_faq(self, index: int) -> None:
        df = self.df.copy()
        if 0 <= index < len(df):
            df = df.drop(index).reset_index(drop=True)
            df.to_csv(self.faq_csv_path, index=False)
            self._load_and_prepare()