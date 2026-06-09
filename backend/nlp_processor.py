import re
import string
import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer

# Ensure required resources are downloaded at least once
try:
    stopwords.words("english")
except LookupError:
    nltk.download("stopwords")
    nltk.download("wordnet")

_stop_words = set(stopwords.words("english"))
_lemmatizer = WordNetLemmatizer()
_punct_table = str.maketrans("", "", string.punctuation)


def preprocess_text(text: str) -> str:
    """
    Basic NLP preprocessing:
    - Lowercasing
    - Remove punctuation
    - Tokenization
    - Stop-word removal
    - Lemmatization
    """
    if not text:
        return ""

    # Lowercase
    text = text.lower()

    # Remove punctuation
    text = text.translate(_punct_table)

    # Remove extra spaces and non-alphabetic chars
    text = re.sub(r"[^a-z\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()

    tokens = re.findall(r"\b[a-z]+\b", text)

    filtered_tokens = []
    for tok in tokens:
        if tok in _stop_words:
            continue
        lemma = _lemmatizer.lemmatize(tok)
        filtered_tokens.append(lemma)

    return " ".join(filtered_tokens)
