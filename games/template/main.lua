-- Vibeko Lua game script template
-- Runs as a game-script example; a sandboxed Lua runtime still needs to be integrated.

local Game = {
    name = "My Vibeko Game",
    version = "0.1.0",
    players = {}
}

function Game:on_start()
    print("[Vibeko] " .. self.name .. " started")
end

function Game:on_player_join(player)
    if not player or not player.name then
        return false, "Invalid player"
    end

    self.players[player.id] = {
        id = player.id,
        name = player.name,
        joined_at = os.time()
    }

    print("[Vibeko] " .. player.name .. " joined")
    return true
end

function Game:on_player_leave(player_id)
    self.players[player_id] = nil
end

function Game:get_player_count()
    local count = 0
    for _ in pairs(self.players) do
        count = count + 1
    end
    return count
end

return Game
