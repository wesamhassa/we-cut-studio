FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
ENV CAMELTOOLS_DATA=/opt/camel_data
RUN pip install --no-cache-dir -r requirements.txt && camel_data -i morphology-db-msa-r13
COPY app.py .
USER 1000
EXPOSE 7860
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "7860"]
