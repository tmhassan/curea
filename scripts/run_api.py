#!/usr/bin/env python3
"""
Script to run the Traditional Medicine API server.
"""

import sys
import os
import uvicorn
from pathlib import Path

# Add backend to path
sys.path.append(str(Path(__file__).parent.parent / 'backend'))

def main():
    """Run the API server."""
    print("=== Starting Traditional Medicine API ===")
    
    # Ensure logs directory exists
    os.makedirs("logs", exist_ok=True)
    
    # Load environment variables
    from dotenv import load_dotenv
    load_dotenv()
    
    # Get configuration from
