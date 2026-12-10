FROM python:3.13-slim
WORKDIR /app
COPY apps/matcher-api/requirements.txt ./
# Security libraries intentionally follow the patched versions in the active Debian base repository.
# hadolint ignore=DL3008
RUN apt-get update \
    && apt-get upgrade --yes --no-install-recommends \
    && apt-get install --yes --no-install-recommends \
        libc-bin \
        libc6 \
        libssl3t64 \
        libzstd1 \
        openssl \
    && rm -rf /var/lib/apt/lists/* \
    && python -m pip install --no-cache-dir --only-binary=:all: --require-hashes -r requirements.txt \
    && python -m pip uninstall --yes msgpack setuptools urllib3 pip
COPY apps/matcher-api/*.py ./
COPY apps/matcher-api/taxonomy.json ./
ENV HOST=0.0.0.0 PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
RUN useradd --create-home --uid 10001 matcher
USER 10001
EXPOSE 8000
HEALTHCHECK --interval=10s --timeout=3s CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://localhost:8000/ready', timeout=2)"]
CMD ["python", "server.py"]
