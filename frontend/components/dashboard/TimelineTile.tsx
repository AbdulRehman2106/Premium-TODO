import { Tile } from "./Tile";

export const TimelineTile = () => (
  <Tile className="col-span-2 row-span-1 bg-white/50 backdrop-blur-sm rounded-3xl p-6 border border-white/20 shadow-lg">
    <h3 className="text-lg font-bold mb-2">Timeline</h3>
    <div className="h-16 bg-black/5 rounded-xl animate-pulse" />
  </Tile>
);
