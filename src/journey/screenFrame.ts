// The page element that shows the live component on top of the 3D arcade screen.
// The scene moves it every frame, so it bypasses React state.
export const screenFrame: { element: HTMLElement | null } = { element: null };
