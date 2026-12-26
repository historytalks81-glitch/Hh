# Maharashtra gift reel (720x1280, 30 fps, 44 s)
GitHub: upload this whole folder (keep the hidden .github folder) to a new repo -> Actions -> Render video -> Run workflow -> download the "video" artifact.
Leave "seconds" empty for the full video.
Local: pip install -r requirements.txt && python prep_texture.py && python render.py
Edit captions, timing and labels in story.py.
