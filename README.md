# Iron Man Snap — GitHub Actions Video Renderer

Pure-code 2.5D animated 9:16 Short built with **Remotion + HTML5 Canvas**, synced to your uploaded 17.79s voiceover (`public/voiceover.mp3`) and pre-rendered cinematic tension bed + SFX (`public/bgm_sfx.wav`).

## Render on GitHub Actions (Zero Local GPU Needed)

1. Unzip this archive and push **all files** (including the hidden `.github/workflows/render.yml` file) to a GitHub repository.
2. Open your repository on GitHub and click the **Actions** tab.
3. Select **Render Iron Man Snap Video** in the left sidebar.
4. Click **Run workflow**, choose:
   - **Resolution:** `1080p` (`1080x1920`) or `4k` (`2160x3840`)
   - **FPS:** `60` or `30`
   - **Include Music + SFX:** `true` or `false`
5. Wait ~1–2 minutes for the workflow to finish, then download your ready-to-upload `.mp4` under **Artifacts** at the bottom of the workflow summary page.

## Local Preview (Optional)

```bash
npm install
npm run dev
```

Or open `preview/ironman_snap_preview.html` directly in any browser.
