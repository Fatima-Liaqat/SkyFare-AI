"""One custom exception used everywhere; main.py turns it into a JSON response."""


class AppError(Exception):
    def __init__(self, status_code: int, message: str, headers: dict | None = None):
        self.status_code = status_code
        self.message = message
        self.headers = headers
