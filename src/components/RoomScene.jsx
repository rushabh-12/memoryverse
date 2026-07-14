import ObjectSprite from "./ObjectSprite.jsx";
import SciFiRoom from "./rooms/SciFiRoom.jsx";
import NinetiesRoom from "./rooms/NinetiesRoom.jsx";

const ROOMS = { scifi: SciFiRoom, nineties: NinetiesRoom };

export default function RoomScene({ round, highlight }) {
  const Room = ROOMS[round.themeId] || NinetiesRoom;
  return (
    <Room>
      {round.objects.map((o, i) => (
        <ObjectSprite key={o.id} object={o} index={i} highlight={highlight?.[o.id]} />
      ))}
    </Room>
  );
}
