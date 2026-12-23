# FriendHub AI setup

This branch adds the private AI Friend page and the Community AI mention hook.

## Required Firebase App Check setup

Firebase AI Logic requires valid App Check tokens. The AI SDK initializes App Check using a reCAPTCHA v3 provider.

1. Open Firebase Console > App Check > Apps and select the FriendHub Web app.
2. Register/select reCAPTCHA v3 as the provider and copy the **site key** (not the secret key).
3. In `friendhub-ai.js`, replace `REPLACE_WITH_YOUR_RECAPTCHA_V3_SITE_KEY` with that site key.
4. Keep Firebase AI Logic enforced in App Check > APIs.
5. For local development only, the helper enables the App Check debug token on localhost. Register the token shown in the browser console in App Check > Apps > Manage debug tokens. Never ship a debug token.

## AI model

The client uses Firebase AI Logic with the Gemini Developer API and `gemini-3.5-flash-lite`. No Gemini API key is embedded in the website.

## Private memory

The AI Friend conversation is stored in the visitor's browser under `friendhub.aiFriend.history.v1`. It is not uploaded to Firestore and is not passed to Community AI. Clearing site data removes it.

## Community mention

In a room, a user can mention `@FriendHub AI`. The browser that sent that message requests a reply and posts the reply into the room with the visible name `FriendHub AI · BOT`. The bot reuses the requesting user's authenticated UID so it remains compatible with rules that only allow a user to write their own messages. Other visitors see it through the existing Firestore message listener. The AI does not read private AI Friend memory.

## Important production checks

- Verify Firestore rules permit authenticated users (including anonymous users) to create messages in `communityRooms/{topic}/messages`, and that the sender UID must match the signed-in UID. AI replies are written by the requesting user's session, with `isAI: true` metadata.
- Set Firebase App Check to enforce Firebase AI Logic and configure a production reCAPTCHA v3 provider.
- Set Gemini usage quotas/budget alerts in Google Cloud. Browser-side limits are not a substitute for server-enforced per-user quotas.
