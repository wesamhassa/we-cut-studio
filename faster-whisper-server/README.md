# WE CUT Faster Whisper server

Deploy the three files in this directory (app.py, requirements.txt, Dockerfile) at the root of a Hugging Face Docker Space. The Space README must contain YAML front matter with sdk: docker and app_port: 7860.

Set TRANSCRIBE_TOKEN as a Space secret to a strong random value. Do not commit it. Default CPU/int8 uses large-v3; allow sufficient RAM and time for the initial model download. Free hardware availability and performance are not guaranteed.

Open /health on the deployed HTTPS hostname. It reports configuration, not model readiness. Test an authorized short WAV request to /transcribe?language=ar before using the editor. In WE CUT Studio select Faster Whisper, enter the Space HTTPS origin and your private token, and select a 15-second range. Audio is sent to that host only after confirmation.

The browser accepts only HTTPS. The server permits CORS from the official Studio origins. Cancellation stops the browser request but may not stop inference already running on the server. Cloud recovery is not implemented. Do not expose the access token publicly.
