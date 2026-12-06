FROM python:3.12-slim

WORKDIR /app
COPY server/auth_server.py ./server/auth_server.py
COPY scripts/create_admin.py ./scripts/create_admin.py

ENV AUTH_HOST=0.0.0.0
ENV AUTH_PORT=8787
EXPOSE 8787

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s CMD python -c "import os, urllib.request; p=os.environ.get('PORT', os.environ.get('AUTH_PORT','8787')); urllib.request.urlopen(f'http://127.0.0.1:{p}/api/auth/health')"

CMD ["python", "server/auth_server.py"]
