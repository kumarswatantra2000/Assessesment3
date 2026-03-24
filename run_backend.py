
import uvicorn
import sys
import os

if __name__ == "__main__":
    # Ensure backend package is in path
    sys.path.append(os.path.join(os.getcwd(), 'backend'))
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True, app_dir="backend")
