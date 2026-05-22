import { getGroup, type GroupCode } from "@data/worldcup/groups";
import { getTeam } from "@data/worldcup/teams";
import { usePredictionStore } from "@stores/predictionStore";

interface Props {
  groupCode: GroupCode;
}

export default function GroupWinnersPicker({ groupCode }: Props) {
  const group = getGroup(groupCode);
  const gp = usePredictionStore((s) => s.groupPredictions[groupCode]);
  const setGroupPrediction = usePredictionStore((s) => s.setGroupPrediction);
  const locked = usePredictionStore((s) => s.isLocked);

  function update(field: "firstPlaceTeamId" | "secondPlaceTeamId", value: string) {
    if (locked) return;
    setGroupPrediction({
      groupCode,
      firstPlaceTeamId: field === "firstPlaceTeamId" ? value : (gp?.firstPlaceTeamId ?? null),
      secondPlaceTeamId: field === "secondPlaceTeamId" ? value : (gp?.secondPlaceTeamId ?? null),
    });
  }

  const teams = group.teamIds.map((id) => getTeam(id)!).filter(Boolean);
  const firstTeam = gp?.firstPlaceTeamId ? getTeam(gp.firstPlaceTeamId) : null;
  const secondTeam = gp?.secondPlaceTeamId ? getTeam(gp.secondPlaceTeamId) : null;

  return (
    <div className="group-winners">
      <div className="group-winners__field">
        <span className="group-winners__label">1° del grupo {groupCode}</span>
        <div className="group-winners__select-wrap" data-filled={Boolean(firstTeam)}>
          {firstTeam && (
            <img
              src={`/flags/${firstTeam.id}.png`}
              alt=""
              className="group-winners__flag"
              aria-hidden="true"
            />
          )}
          <select
            className="group-winners__select"
            value={gp?.firstPlaceTeamId ?? ""}
            onChange={(e) => update("firstPlaceTeamId", e.target.value)}
            disabled={locked}
            aria-label={`1° del grupo ${groupCode}`}
          >
            <option value="">Elige equipo</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>{t.name.toUpperCase()}</option>
            ))}
          </select>
          <span className="group-winners__chevron" aria-hidden="true">▾</span>
        </div>
      </div>
      <div className="group-winners__field">
        <span className="group-winners__label">2° del grupo {groupCode}</span>
        <div className="group-winners__select-wrap" data-filled={Boolean(secondTeam)}>
          {secondTeam && (
            <img
              src={`/flags/${secondTeam.id}.png`}
              alt=""
              className="group-winners__flag"
              aria-hidden="true"
            />
          )}
          <select
            className="group-winners__select"
            value={gp?.secondPlaceTeamId ?? ""}
            onChange={(e) => update("secondPlaceTeamId", e.target.value)}
            disabled={locked}
            aria-label={`2° del grupo ${groupCode}`}
          >
            <option value="">Elige equipo</option>
            {teams.filter((t) => t.id !== gp?.firstPlaceTeamId).map((t) => (
              <option key={t.id} value={t.id}>{t.name.toUpperCase()}</option>
            ))}
          </select>
          <span className="group-winners__chevron" aria-hidden="true">▾</span>
        </div>
      </div>
    </div>
  );
}
