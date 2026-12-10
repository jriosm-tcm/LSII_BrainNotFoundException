# Optional engagement and language improvements

- Rating: one 1–5-star rating per signed-in account and video; public average/count, private own rating, database uniqueness and video lock.
- Subscriptions: explicit subscribe/unsubscribe, stable database account IDs, no self-subscription, private feed from current subscribed creator handles. No notifications.
- Playback history: private account history (most recent 100 records returned); explicit resume or start-over choice on revisiting, progress saved at most every ten seconds plus pause/completion. Completion resets seconds to zero. Network failures or abrupt browser exit may lose the last interval. No anonymous tracking. History is not synchronized in real time across tabs.
- Language: English default; Spanish/Catalan UI selector with browser-local preference, translated main navigation, catalog/auth/watch/public creator surfaces and new engagement controls. Legacy editor/studio/comment forms, backend errors, metadata and some dynamic labels are still English; incremental localization, not a complete translation audit.
- Added eight REST operations with cookie authentication and CSRF on mutations; existing Swagger operation count increases from 28 to 36. With Google OAuth from merged PR #8, the combined specification contains 37 operations. Existing Hibernate update creates new tables; no manual destructive reset.
- Separate feature branch and PR; existing release is unchanged. Theme and Google OAuth changes are integrated into this candidate; full combined CI is required.
