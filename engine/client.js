/**
 * Vibeko client bootstrap.
 * This is real JavaScript source used by the platform's game runtime shell.
 */
export const VIBEKO_ENGINE_VERSION = "0.1.0";

export function createGameSession({ gameId, playerName }) {
  if (!gameId || !playerName) throw new Error("gameId and playerName are required");
  return {
    gameId: String(gameId),
    playerName: String(playerName),
    startedAt: Date.now(),
    state: "loading"
  };
}

export function startGameSession(session) {
  if (!session || session.state !== "loading") {
    throw new Error("Only a loading session can be started");
  }
  return { ...session, state: "running", startedAt: Date.now() };
}
