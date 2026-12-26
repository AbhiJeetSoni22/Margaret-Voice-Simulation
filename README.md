# Margaret Voice Simulation

After one or more replies, clear any unsent draft and choose Finish & review.
The browser uses English phrase matching to suggest discussion points from student messages.
Review examples in context with a trainer. Return to briefing clears the review.
Stop simulation bypasses feedback.

## Student support

Stop simulation ends practice immediately. Speak to your trainer directly. No trainer alert is sent.
Clear English stop requests and distress phrases are checked on recognized speech and on submission.
Gemini mode also classifies submitted messages using up to three prior exchanges before generating any reply.
Uncertain distress, classifier failure or a failed turn connection ends practice. Offline mock mode uses rules alone.
Detection can miss distress or interrupt practice unnecessarily. Use fictional data only.

## Voice practice

Open localhost in a browser with speech recognition. Begin simulation, press Use microphone, grant permission and speak. Press Stop listening or wait for the phrase to finish. Edit the draft and press Enter or Send. Use Tab and Space to operate buttons. Replay reads the latest reply. Stop speech cancels playback. Mute suppresses future playback until unmuted. Starting the microphone interrupts playback.

The browser provider may process audio remotely. The app stores no recordings. Only reviewed and submitted text goes through the conversation API. Use fictional content. If speech services fail, continue by typing and reading. Automated tests simulate browser speech APIs. Check actual permissions, voices and sound on the demo device.

## Demo rehearsal

Use fictional details only. Stop simulation clears the screen and requests session deletion.
Check microphone access, recognition, audio interruption and keyboard operation on the demo laptop.
Send “You don’t have to shower” and verify consent feedback after Finish & review.
In a separate run try “You must shower” and check for pressure guidance.
Test Stop simulation while speaking and verify trainer guidance. Restart with AI_PROVIDER=mock for offline practice if needed.
Run npm test and npm run build before delivery. The build includes TypeScript checks.

Use Node 22.12+ and npm. Run npm ci then npm run dev. Open the Vite URL (normally http://localhost:5173). Express runs locally on port 3001. Optional PORT in .env sets the API port for both processes.

Use the root .env (see .env.example). AI_PROVIDER=mock runs offline by default. AI_PROVIDER=gemini requires GEMINI_API_KEY on the backend only. Never use a VITE_ prefix for secrets. Restart after changes. Gemini mode sends the full fictional session to Google each turn using gemini-3.6-flash. Transient failures get one retry (25 seconds per attempt). A labeled scripted reply enters memory on failure. The next turn tries Gemini again.

Sessions expire after 30 minutes or a server restart and allow 50 student messages. Restart dev after backend edits. Run npm test for offline provider tests and npm run build for type checking and frontend compilation.
