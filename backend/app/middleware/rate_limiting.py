from fastapi import Request, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
import time
from collections import defaultdict, deque
import logging

logger = logging.getLogger(__name__)

class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, calls: int = 100, period: int = 60):
        super().__init__(app)
        self.calls = calls  # Number of calls allowed
        self.period = period  # Time period in seconds
        self.clients = defaultdict(deque)
    
    async def dispatch(self, request: Request, call_next):
        # Get client IP
        client_ip = request.client.host
        
        # Check if this is an AI endpoint (more restrictive)
        is_ai_endpoint = "/ai/" in str(request.url.path)
        
        # Set limits based on endpoint type
        if is_ai_endpoint:
            max_calls = 10  # 10 AI calls per minute
            time_window = 60
        else:
            max_calls = self.calls
            time_window = self.period
        
        # Get current time
        now = time.time()
        
        # Clean old entries
        while self.clients[client_ip] and self.clients[client_ip][0] < now - time_window:
            self.clients[client_ip].popleft()
        
        # Check rate limit
        if len(self.clients[client_ip]) >= max_calls:
            logger.warning(f"Rate limit exceeded for {client_ip} on {request.url.path}")
            return JSONResponse(
                status_code=429,
                content={
                    "error": "Rate limit exceeded",
                    "message": f"Maximum {max_calls} requests per {time_window} seconds allowed",
                    "retry_after": int(time_window - (now - self.clients[client_ip][0]))
                }
            )
        
        # Add current request
        self.clients[client_ip].append(now)
        
        # Process request
        response = await call_next(request)
        return response
