import { Tile } from "./Tile";

export const ActiveTaskTile = () => (
  <Tile className="col-span-2 row-span-2 bg-white/50 backdrop-blur-sm rounded-3xl p-6 border border-white/20 shadow-lg">
    <h3 className="text-xl font-bold mb-4">Active Tasks</h3>
    <div className="h-full bg-black/5 rounded-xl animate-pulse" />
  </Tile>
);
