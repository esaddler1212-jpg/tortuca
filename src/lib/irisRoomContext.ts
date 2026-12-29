/** Opt-in nearby-speech context sent with /api/ask (device-local only). */

export const IRIS_ROOM_CONTEXT_ENABLED_KEY = "iris-room-context-enabled";
export const IRIS_ROOM_BUFFER_KEY = "iris-room-buffer";

export function isRoomContextEnabled(): boolean {
  try {
    return localStorage.getItem(IRIS_ROOM_CONTEXT_ENABLED_KEY) === "1";
  } catch {
    return false;
  }
}