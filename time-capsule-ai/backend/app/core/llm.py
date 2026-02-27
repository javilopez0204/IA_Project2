class LLMClient:
    def __init__(self, api_key: str | None = None, provider: str | None = None):
        self.api_key = api_key
        self.provider = provider

    def embed(self, text: str) -> list[float]:
        # Placeholder: call real provider to get embeddings
        return [0.0]

llm = LLMClient()
