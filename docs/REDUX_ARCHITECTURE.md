# ProTube frontend state architecture — Redux

The course kickoff (Week 1, technology stack) specifies **React + Redux**. ProTube implements shared client state with **Redux 5** and **React-Redux 9**.

## Redux-owned state

- `query`: the current catalog search query, initially read from `?q=...` when the app mounts.
- `selectedVideo`: the selected video when navigating to a watch page; deep links still work because the watch page can load the video from the backend catalog.

See `frontend/src/state/videoStore.ts` for the typed reducer, action creators and store. `VideoStateProvider.tsx` creates one store per mounted app and provides it to React. `VideoStateContext.ts` exposes the existing `useVideoState` interface while delegating shared state to `useSelector` and `useDispatch`.

## Why some state remains in React

- MP4 and WebP `File` objects in the upload draft are browser objects, not serializable Redux data. They remain in React state in `VideoStateProvider` to preserve unfinished uploads during navigation.
- Authentication is managed by Spring Security through an HttpOnly cookie; `AuthProvider` checks the current server session and does not store passwords or session secrets in Redux.
- Per-page loading status and form inputs remain local to the corresponding components, as they do not need a global store.

This deliberate split gives Redux meaningful ownership of state shared across routes while avoiding nonserializable values and unnecessary rewrites.

## Tests

`frontend/src/__tests__/videoStore.test.tsx` verifies reducer actions, initial URL query, rerender state and the upload draft. Existing Jest/Playwright tests cover UI navigation and real backend flows.

Run from `frontend/`:

```bash
npm ci
npm run build
npm run lint
npm test -- --ci --runInBand
```

All new changes must also pass the latest GitHub Actions `unit-and-coverage` and Docker `e2e` jobs on `Alexis` before proposing a PR.
